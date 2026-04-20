import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_X_HANDLES } from "@/lib/sources";

const X_BEARER_TOKEN = process.env.X_BEARER_TOKEN || "";

function parseAccounts(param: string | null): string[] {
  if (!param?.trim()) return [...DEFAULT_X_HANDLES];
  return param
    .split(",")
    .map((h) => h.replace(/^@/, "").trim())
    .filter(Boolean);
}

export async function GET(req: NextRequest) {
  const accounts = parseAccounts(req.nextUrl.searchParams.get("accounts"));
  const tokenConfigured = Boolean(X_BEARER_TOKEN);

  if (!tokenConfigured) {
    return NextResponse.json({
      posts: [],
      tokenConfigured: false,
      notice:
        "X feed unavailable. Add X_BEARER_TOKEN to .env.local and restart the server. Manage accounts on /sources.",
    });
  }

  if (accounts.length === 0) {
    return NextResponse.json({
      posts: [],
      tokenConfigured: true,
      notice: "No X accounts configured. Add some on /sources.",
    });
  }

  const query = accounts.map((h) => `from:${h}`).join(" OR ");

  try {
    const url =
      `https://api.twitter.com/2/tweets/search/recent?query=${encodeURIComponent(query)}` +
      `&max_results=10` +
      `&tweet.fields=created_at,author_id,text` +
      `&expansions=author_id` +
      `&user.fields=username,name`;

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${X_BEARER_TOKEN}` },
      next: { revalidate: 600 },
    });

    if (!response.ok) {
      const body = await response.text();
      // Rate-limit (429) is the most common failure on X's free tier
      const isRate = response.status === 429;
      return NextResponse.json({
        posts: [],
        tokenConfigured: true,
        notice: isRate
          ? "X rate limit reached. Free tier allows very few requests per 15 minutes; try again shortly."
          : `X API error (${response.status}). ${body.slice(0, 200)}`,
      });
    }

    const data = (await response.json()) as {
      data?: Array<{ id: string; text: string; created_at: string; author_id: string }>;
      includes?: { users?: Array<{ id: string; username: string; name?: string }> };
    };

    const users = new Map<string, { username: string; name?: string }>();
    for (const u of data.includes?.users || []) {
      users.set(u.id, { username: u.username, name: u.name });
    }

    const posts = (data.data || []).map((t) => {
      const u = users.get(t.author_id);
      return {
        id: t.id,
        text: t.text,
        createdAt: t.created_at,
        authorId: t.author_id,
        username: u?.username ?? t.author_id,
        authorName: u?.name,
      };
    });

    return NextResponse.json({ posts, tokenConfigured: true, source: "x-api" });
  } catch {
    return NextResponse.json({
      posts: [],
      tokenConfigured: true,
      notice: "Failed to reach X API. Check your network connection.",
    });
  }
}
