import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_TRUSTED_DOMAINS, buildArchiveUrl, isPaywalled } from "@/lib/sources";
import { scoreArticleForCountry } from "@/lib/articleSalience";

const MAX_ARTICLES = 10;

function parseDomains(param: string | null): string[] {
  if (!param?.trim()) return [...DEFAULT_TRUSTED_DOMAINS];
  return param
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

function hostnameMatches(host: string, domains: string[]): boolean {
  const h = host.toLowerCase();
  return domains.some((d) => h === d || h.endsWith(`.${d}`));
}

function articleHostname(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const freeformQ = req.nextUrl.searchParams.get("q")?.trim() ?? null;
  const countryRaw = req.nextUrl.searchParams.get("country") || "iran";
  const country = countryRaw.charAt(0).toUpperCase() + countryRaw.slice(1);
  const domains = parseDomains(req.nextUrl.searchParams.get("domains"));
  const primaryOnly = req.nextUrl.searchParams.get("primaryOnly") === "1";

  try {
    // When the caller supplies `q`, we build a freeform GDELT query (used for naval
    // assets that live in a region rather than a single country). Otherwise fall back
    // to the country-centric query.
    const gdeltQuery = freeformQ
      ? `${freeformQ} sourcelang:eng`
      : `${country} sourcelang:eng`;
    const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(
      gdeltQuery,
    )}&mode=ArtList&maxrecords=75&format=json&sort=DateDesc`;

    const response = await fetch(gdeltUrl, { next: { revalidate: 300 } });

    if (!response.ok) {
      return NextResponse.json({ articles: [], source: "gdelt", error: "GDELT API unavailable" });
    }

    const data = await response.json();
    const raw = (data.articles || []) as Array<{
      title: string;
      url: string;
      source: string;
      seendate: string;
      socialimage: string;
      domain: string;
    }>;

    const seen = new Set<string>();
    const articles: Array<{
      id: string;
      title: string;
      url: string;
      source: string;
      publishedAt: string;
      image?: string;
      score: number;
      primary: boolean;
      paywalled: boolean;
      archiveUrl: string | null;
    }> = [];

    for (const a of raw) {
      if (!a.url) continue;
      const host = articleHostname(a.url);
      if (!host || !hostnameMatches(host, domains)) continue;
      if (seen.has(a.url)) continue;
      seen.add(a.url);

      // Only apply country-salience scoring when the caller asked for a country.
      // Freeform queries (e.g. "Strait of Hormuz OR Red Sea") skip scoring because
      // article aliases aren't relevant to region-based searches.
      let score = 0;
      let primary = true;
      if (!freeformQ) {
        const scored = scoreArticleForCountry({ title: a.title }, country);
        score = scored.score;
        primary = scored.primary;
        if (primaryOnly && !primary) continue;
      }

      const paywalled = isPaywalled(a.url);
      articles.push({
        id: a.url,
        title: a.title,
        url: a.url,
        source: a.source || a.domain || host,
        publishedAt: a.seendate,
        image: a.socialimage,
        score,
        primary,
        paywalled,
        archiveUrl: paywalled ? buildArchiveUrl(a.url) : null,
      });
      if (articles.length >= MAX_ARTICLES) break;
    }

    if (!freeformQ) {
      articles.sort((x, y) => y.score - x.score);
    }

    return NextResponse.json({
      articles,
      source: "gdelt",
      domainsUsed: domains.length,
      country: freeformQ ? null : country,
      query: freeformQ,
      primaryOnly,
    });
  } catch {
    return NextResponse.json({ articles: [], source: "gdelt", error: "Failed to fetch news" });
  }
}
