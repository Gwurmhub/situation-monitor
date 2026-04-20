import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_TRUSTED_DOMAINS } from "@/lib/sources";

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
  const country = req.nextUrl.searchParams.get("country") || "iran";
  const domains = parseDomains(req.nextUrl.searchParams.get("domains"));

  try {
    const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(
      country,
    )}&mode=ArtList&maxrecords=50&format=json&sort=DateDesc`;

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
    }> = [];

    for (const a of raw) {
      if (!a.url) continue;
      const host = articleHostname(a.url);
      if (!host || !hostnameMatches(host, domains)) continue;
      if (seen.has(a.url)) continue;
      seen.add(a.url);
      articles.push({
        id: a.url,
        title: a.title,
        url: a.url,
        source: a.source || a.domain || host,
        publishedAt: a.seendate,
        image: a.socialimage,
      });
      if (articles.length >= MAX_ARTICLES) break;
    }

    return NextResponse.json({ articles, source: "gdelt", domainsUsed: domains.length });
  } catch {
    return NextResponse.json({ articles: [], source: "gdelt", error: "Failed to fetch news" });
  }
}
