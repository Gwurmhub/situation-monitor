import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  briefCacheKey,
  countrySlug,
  getCachedBrief,
  setCachedBrief,
} from "@/lib/briefCache";
import { COUNTRY_INDICATORS } from "@/data/regions/middle-east/indicators";
import { COUNTRY_PROFILES } from "@/data/regions/middle-east/profiles";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const MODEL = "gpt-4o-mini";

type Section = "summary" | "recent_developments";

interface Citation {
  index: number;
  label: string;
  url: string;
}

interface DevelopmentItem {
  headline: string;
  date: string;
  sourceName: string;
  sourceUrl: string;
  analystGloss: string;
  paywalled?: boolean;
}

interface BriefResponse {
  section: Section;
  country: string;
  draft: string | DevelopmentItem[];
  citations: Citation[];
  generatedAt: string;
  model: string;
  source: "llm" | "file-override" | "cache" | "fallback";
}

const SUMMARY_PROMPT = `You are a geopolitical intelligence analyst writing for a briefing reader who is educated but not a specialist. Given:
- Country
- Analyst-curated indicator notes (mobilization, rhetoric, exercises, naval/air, cyber)
- Anchor profile facts
- Up to 14 days of recent primary-source news headlines with source labels

Write ONE sentence (max 35 words) that captures the current situation. Plain English, no jargon, no hedging boilerplate. Embed inline bracketed citations like [1], [2] keyed to the numbered source list provided. Return strict JSON: { "summary": "…sentence with [1] citations…", "citationsUsed": [1,2] }`;

const DEVELOPMENTS_PROMPT = `You are a geopolitical intelligence analyst. Given a country and a numbered list of recent primary-source headlines, produce a timeline of the 5–8 most consequential items.

For each item return: headline (the original headline), sourceIndex (1-based into the input list), analystGloss (ONE short sentence, max 25 words, that explains WHY this matters, not what it says). Choose items that move the strategic story — mobilization, rhetoric shifts, exercises, kinetic events, diplomatic moves. Skip duplicative coverage of the same event.

Return strict JSON: { "items": [{ "sourceIndex": 1, "analystGloss": "…" }, …] }`;

interface RawArticle {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  paywalled?: boolean;
}

async function fetchRecentArticles(country: string): Promise<RawArticle[]> {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const qs = new URLSearchParams({ country, primaryOnly: "1" });
    const r = await fetch(`${base}/api/news?${qs}`, { next: { revalidate: 300 } });
    if (!r.ok) return [];
    const data = (await r.json()) as { articles?: RawArticle[] };
    return Array.isArray(data.articles) ? data.articles.slice(0, 14) : [];
  } catch {
    return [];
  }
}

function hostname(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}

/**
 * Normalize a publishedAt string to a YYYY-MM-DD slice without ever throwing.
 *
 * GDELT's `seendate` is the compact ISO basic format `YYYYMMDDTHHMMSSZ`, which
 * V8 rejects: `new Date("20240315T120000Z").toISOString()` throws RangeError.
 * Since this string is the upstream source of every article that flows into
 * the country-brief route, an unguarded `.toISOString()` call would 500 the
 * entire endpoint and silently kill the LLM brief pipeline. Handle the basic
 * format explicitly, fall back to standard ISO parsing, and degrade to an
 * empty string if neither works.
 */
function safeDateSlice(input: string | null | undefined): string {
  if (!input) return "";
  const compact = input.match(/^(\d{4})(\d{2})(\d{2})/);
  if (compact) {
    const [, y, m, d] = compact;
    return `${y}-${m}-${d}`;
  }
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function articlesToCitations(articles: RawArticle[]): Citation[] {
  return articles.map((a, i) => {
    const date = safeDateSlice(a.publishedAt);
    return {
      index: i + 1,
      label: date ? `${hostname(a.url)} · ${date}` : hostname(a.url),
      url: a.url,
    };
  });
}

function articlesToPromptList(articles: RawArticle[]): string {
  return articles
    .map((a, i) => {
      const date = safeDateSlice(a.publishedAt);
      return date
        ? `[${i + 1}] ${a.title} — ${hostname(a.url)} (${date})`
        : `[${i + 1}] ${a.title} — ${hostname(a.url)}`;
    })
    .join("\n");
}

function buildContextBlock(country: string): string {
  const row = COUNTRY_INDICATORS.find(
    (c) => c.country.toLowerCase() === country.toLowerCase(),
  );
  const profile = COUNTRY_PROFILES.find(
    (p) => p.country.toLowerCase() === country.toLowerCase(),
  );
  const parts: string[] = [`Country: ${country}`];
  if (profile) {
    parts.push(
      `Profile: capital ${profile.capital}; head of state ${profile.headOfState.name} (${profile.headOfState.title}); population ${profile.populationMillions}M; GDP $${profile.gdpUsdBillions}B; defense spend $${profile.defenseSpendUsdBillions}B; alliances ${profile.alliances.join(", ")}.`,
    );
  }
  if (row) {
    parts.push(`Overall status: ${row.overall.toUpperCase()}.`);
    parts.push(`Analyst summary: ${row.summary}`);
    parts.push("Indicator notes:");
    for (const ind of row.indicators) {
      parts.push(`  - ${ind.label} [${ind.status.toUpperCase()}]: ${ind.note}`);
    }
  }
  return parts.join("\n");
}

async function readFileOverride(country: string): Promise<string | null> {
  try {
    const file = path.join(
      process.cwd(),
      "src",
      "data",
      "regions",
      "middle-east",
      "briefs",
      `${countrySlug(country)}.md`,
    );
    const text = await fs.readFile(file, "utf8");
    return text.trim() || null;
  } catch {
    return null;
  }
}

async function callOpenAI(systemPrompt: string, userContent: string): Promise<unknown> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      temperature: 0.2,
      response_format: { type: "json_object" },
    }),
  });
  if (!response.ok) throw new Error(`OpenAI ${response.status}`);
  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

export async function POST(req: NextRequest) {
  let body: { country?: unknown; section?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const country = typeof body.country === "string" ? body.country.trim() : "";
  const section = body.section as Section | undefined;
  if (!country) {
    return NextResponse.json({ error: "`country` required" }, { status: 400 });
  }
  if (section !== "summary" && section !== "recent_developments") {
    return NextResponse.json(
      { error: "`section` must be 'summary' or 'recent_developments'" },
      { status: 400 },
    );
  }

  const cacheKey = briefCacheKey(country, section);
  const cached = getCachedBrief<BriefResponse>(cacheKey);
  if (cached) {
    return NextResponse.json({ ...cached, source: "cache" });
  }

  // File override path — only applies to the `summary` section, where a human
  // analyst has authored a replacement paragraph.
  if (section === "summary") {
    const override = await readFileOverride(country);
    if (override) {
      const payload: BriefResponse = {
        section,
        country,
        draft: override,
        citations: [],
        generatedAt: new Date().toISOString(),
        model: "file-override",
        source: "file-override",
      };
      setCachedBrief(cacheKey, payload);
      return NextResponse.json(payload);
    }
  }

  const articles = await fetchRecentArticles(country);
  const citations = articlesToCitations(articles);

  // Graceful degradation: if the LLM isn't configured, return an empty draft
  // with useful citations so the UI can fall back to its raw-data view
  // without showing a broken state.
  if (!OPENAI_API_KEY) {
    const payload: BriefResponse = {
      section,
      country,
      draft: section === "summary" ? "" : [],
      citations,
      generatedAt: new Date().toISOString(),
      model: "none",
      source: "fallback",
    };
    return NextResponse.json(payload);
  }

  const context = buildContextBlock(country);
  const articleList = articlesToPromptList(articles);

  try {
    if (section === "summary") {
      const raw = await callOpenAI(
        SUMMARY_PROMPT,
        `${context}\n\nRecent primary-source reporting:\n${articleList || "(none)"}`,
      );
      const parsed = raw as { summary?: string };
      const draft = typeof parsed.summary === "string" ? parsed.summary : "";
      const payload: BriefResponse = {
        section,
        country,
        draft,
        citations,
        generatedAt: new Date().toISOString(),
        model: MODEL,
        source: "llm",
      };
      setCachedBrief(cacheKey, payload);
      return NextResponse.json(payload);
    }

    const raw = await callOpenAI(
      DEVELOPMENTS_PROMPT,
      `${context}\n\nNumbered headlines:\n${articleList || "(none)"}`,
    );
    const parsed = raw as { items?: Array<{ sourceIndex: number; analystGloss: string }> };
    const items: DevelopmentItem[] = [];
    for (const it of parsed.items ?? []) {
      const src = articles[it.sourceIndex - 1];
      if (!src) continue;
      items.push({
        headline: src.title,
        date: src.publishedAt,
        sourceName: hostname(src.url),
        sourceUrl: src.url,
        analystGloss: it.analystGloss,
        paywalled: src.paywalled,
      });
      if (items.length >= 8) break;
    }

    const payload: BriefResponse = {
      section,
      country,
      draft: items,
      citations,
      generatedAt: new Date().toISOString(),
      model: MODEL,
      source: "llm",
    };
    setCachedBrief(cacheKey, payload);
    return NextResponse.json(payload);
  } catch {
    // LLM call failed for any reason — degrade to fallback state.
    const payload: BriefResponse = {
      section,
      country,
      draft: section === "summary" ? "" : [],
      citations,
      generatedAt: new Date().toISOString(),
      model: MODEL,
      source: "fallback",
    };
    return NextResponse.json(payload);
  }
}
