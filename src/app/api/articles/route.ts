import { NextResponse } from "next/server";

const RSS_FEEDS = [
  { name: "BBC Middle East", url: "http://feeds.bbci.co.uk/news/world/middle_east/rss.xml" },
  { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { name: "Bellingcat", url: "https://www.bellingcat.com/feed/" },
  { name: "Long War Journal", url: "https://www.longwarjournal.org/feed" },
];

export async function GET() {
  const articles: { title: string; link: string; source: string; pubDate: string }[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const res = await fetch(feed.url, { next: { revalidate: 1800 } });
      if (!res.ok) continue;

      const text = await res.text();
      const items = text.match(/<item>([\s\S]*?)<\/item>/g) || [];

      for (const item of items.slice(0, 5)) {
        const title = item.match(/<title><!\[CDATA\[(.*?)\]\]>|<title>(.*?)<\/title>/)?.[1] || item.match(/<title>(.*?)<\/title>/)?.[1] || "";
        const link = item.match(/<link>(.*?)<\/link>/)?.[1] || "";
        const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";

        if (title && link) {
          articles.push({
            title: title.replace(/<!\[CDATA\[|\]\]>/g, ""),
            link,
            source: feed.name,
            pubDate,
          });
        }
      }
    } catch {
      continue;
    }
  }

  return NextResponse.json({ articles, source: "rss" });
}
