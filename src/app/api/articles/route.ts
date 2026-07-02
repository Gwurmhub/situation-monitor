import { NextRequest, NextResponse } from "next/server";
import { scoreArticleForCountry } from "@/lib/articleSalience";
import { buildArchiveUrl, isPaywalled } from "@/lib/sources";

/**
 * Free-RSS subset of the 10 default trusted outlets. FT, AP, Stratfor, Economist either
 * paywall their feeds or reject unauthenticated hits — they're still in the GDELT
 * whitelist (see DEFAULT_TRUSTED_DOMAINS), we just don't fallback-scrape them directly.
 */
const RSS_FEEDS = [
  { name: "Reuters", url: "https://www.rss.app/feeds/tsMbVJnlxJQ5Cv1e.xml" },
  { name: "BBC World", url: "http://feeds.bbci.co.uk/news/world/rss.xml" },
  { name: "The Guardian", url: "https://www.theguardian.com/world/rss" },
  { name: "The New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml" },
  { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { name: "The Economist", url: "https://www.economist.com/international/rss.xml" },
  { name: "Bellingcat", url: "https://www.bellingcat.com/feed/" },
];

const MAX_ITEMS_PER_FEED = 10;

interface RssArticle {
  title: string;
  link: string;
  source: string;
  pubDate: string;
  summary?: string;
  score?: number;
  primary?: boolean;
  paywalled?: boolean;
  archiveUrl?: string | null;
}

function extractTag(item: string, tag: string): string {
  const cdataRe = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`);
  const plainRe = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`);
  const cdata = item.match(cdataRe);
  if (cdata?.[1]) return cdata[1];
  const plain = item.match(plainRe);
  return plain?.[1] ?? "";
}

function normalize(country: string): string {
  const c = country.trim();
  return c.charAt(0).toUpperCase() + c.slice(1).toLowerCase();
}

export async function GET(req: NextRequest) {
  const countryRaw = req.nextUrl.searchParams.get("country");
  const country = countryRaw ? normalize(countryRaw) : null;
  const primaryOnly = req.nextUrl.searchParams.get("primaryOnly") === "1";

  const articles: RssArticle[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const res = await fetch(feed.url, { next: { revalidate: 1800 } });
      if (!res.ok) continue;

      const text = await res.text();
      const items = text.match(/<item>([\s\S]*?)<\/item>/g) || [];

      for (const item of items.slice(0, MAX_ITEMS_PER_FEED)) {
        const title = extractTag(item, "title");
        const link = extractTag(item, "link").trim();
        const pubDate = extractTag(item, "pubDate");
        const description = extractTag(item, "description");

        if (!title || !link) continue;

        const article: RssArticle = {
          title: title.replace(/<!\[CDATA\[|\]\]>/g, "").trim(),
          link,
          source: feed.name,
          pubDate,
          summary: description.replace(/<!\[CDATA\[|\]\]>/g, "").trim(),
          paywalled: isPaywalled(link),
          archiveUrl: isPaywalled(link) ? buildArchiveUrl(link) : null,
        };

        if (country) {
          const scored = scoreArticleForCountry(
            { title: article.title, summary: article.summary },
            country,
          );
          article.score = scored.score;
          article.primary = scored.primary;
          if (primaryOnly && !scored.primary) continue;
        }

        articles.push(article);
      }
    } catch {
      continue;
    }
  }

  if (country) {
    articles.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }

  return NextResponse.json({
    articles,
    source: "rss",
    country: country ?? null,
    primaryOnly,
  });
}
