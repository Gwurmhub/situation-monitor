import {
  getCountryAliases,
  getAllOtherAliases,
} from "@/lib/countryAliases";

export const TITLE_HIT_BONUS = 50;
export const SUMMARY_LEAD_HIT_BONUS = 20;
export const BODY_HIT_BONUS = 2;
export const BODY_HIT_CAP = 10;
export const COMPETITOR_IN_TITLE_PENALTY = 40;
export const ROUNDUP_PENALTY = 25;
export const PRIMARY_THRESHOLD = 40;

const TAG_STRIP_RE = /<[^>]+>/g;
const ENTITY_RE = /&(nbsp|amp|quot|#39|lt|gt|#\d+);/gi;

function sanitize(text: string): string {
  return text
    .replace(TAG_STRIP_RE, " ")
    .replace(ENTITY_RE, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildAliasRegex(aliases: string[]): RegExp {
  const parts = aliases
    .map((a) => escapeRegex(a))
    .sort((a, b) => b.length - a.length);
  return new RegExp(`\\b(?:${parts.join("|")})\\b`, "gi");
}

function countMatches(re: RegExp, haystack: string): number {
  re.lastIndex = 0;
  let n = 0;
  while (re.exec(haystack) !== null) n++;
  return n;
}

function firstTwoSentences(text: string): string {
  const sentences = text.split(/(?<=[.!?])\s+/).slice(0, 2);
  return sentences.join(" ");
}

export interface ScoredArticle {
  score: number;
  primary: boolean;
  titleHits: number;
  summaryHits: number;
  topCompetitor?: string;
}

export function scoreArticleForCountry(
  input: { title?: string; summary?: string },
  country: string,
): ScoredArticle {
  const entry = getCountryAliases(country);
  if (!entry) {
    return { score: 0, primary: false, titleHits: 0, summaryHits: 0 };
  }

  const title = sanitize(input.title || "");
  const summary = sanitize(input.summary || "");
  const lead = firstTwoSentences(summary);
  const full = `${title} ${summary}`;

  const targetRe = buildAliasRegex(entry.aliases);

  const titleHits = countMatches(targetRe, title);
  const leadHits = countMatches(targetRe, lead);
  const fullHits = countMatches(targetRe, full);
  const bodyOnlyHits = Math.max(0, fullHits - titleHits - leadHits);

  let score = 0;
  let topCompetitor: string | undefined;

  if (titleHits > 0) score += TITLE_HIT_BONUS;
  if (leadHits > 0) score += SUMMARY_LEAD_HIT_BONUS;
  score += Math.min(bodyOnlyHits, BODY_HIT_CAP) * BODY_HIT_BONUS;

  let bestCompetitorTitleHits = 0;
  for (const other of getAllOtherAliases(country)) {
    const re = buildAliasRegex(other.aliases);
    const hits = countMatches(re, title);
    if (hits > bestCompetitorTitleHits) {
      bestCompetitorTitleHits = hits;
      topCompetitor = other.country;
    }
  }

  if (bestCompetitorTitleHits > titleHits) {
    score -= COMPETITOR_IN_TITLE_PENALTY;
  }

  const titleLower = title.toLowerCase();
  const prefixes = entry.disqualifyingTitlePrefixes ?? [];
  if (prefixes.some((p) => titleLower.startsWith(p))) {
    score -= ROUNDUP_PENALTY;
  }

  return {
    score,
    primary: score >= PRIMARY_THRESHOLD,
    titleHits,
    summaryHits: leadHits + bodyOnlyHits,
    topCompetitor: bestCompetitorTitleHits > 0 ? topCompetitor : undefined,
  };
}
