"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { SourceBadge } from "./SourceBadge";
import { ExternalLink, RefreshCw, Settings2 } from "lucide-react";
import { loadSourcesConfig } from "@/lib/sourcesConfig";

interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  image?: string;
}

interface XPost {
  id: string;
  text: string;
  createdAt: string;
  username?: string;
}

interface NewsFeedProps {
  country: string;
}

type FeedTab = "news" | "x";

export function NewsFeed({ country }: NewsFeedProps) {
  const [tab, setTab] = useState<FeedTab>("news");
  const [articles, setArticles] = useState<Article[]>([]);
  const [posts, setPosts] = useState<XPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const { domains } = loadSourcesConfig();
      const qs = new URLSearchParams({
        country,
        domains: domains.join(","),
      });
      const res = await fetch(`/api/news?${qs.toString()}`);
      const data = await res.json();
      if (data.error) setNotice(data.error);
      setArticles(data.articles || []);
    } catch {
      setNotice("Failed to load news");
    } finally {
      setLoading(false);
    }
  }, [country]);

  const fetchX = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const { xHandles } = loadSourcesConfig();
      const qs = new URLSearchParams({ accounts: xHandles.join(",") });
      const res = await fetch(`/api/x-posts?${qs.toString()}`);
      const data = await res.json();
      if (data.notice) setNotice(data.notice);
      setPosts(data.posts || []);
    } catch {
      setNotice("Failed to load X posts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "news") fetchNews();
    else fetchX();
  }, [tab, country, fetchNews, fetchX]);

  const refresh = () => {
    if (tab === "news") fetchNews();
    else fetchX();
  };

  return (
    <div className="space-y-4">
      <div className="flex rounded-lg bg-black/30 p-0.5 border border-white/[0.06]">
        <button
          type="button"
          onClick={() => setTab("news")}
          className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
            tab === "news" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          News
        </button>
        <button
          type="button"
          onClick={() => setTab("x")}
          className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
            tab === "x" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          X / OSINT
        </button>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-300">
          {tab === "news" ? "Curated headlines" : "Curated accounts"}
        </h3>
        <div className="flex items-center gap-2">
          <Link
            href="/sources"
            className="text-zinc-500 hover:text-zinc-300 transition-colors p-1"
            title="Edit sources"
          >
            <Settings2 size={13} />
          </Link>
          <button
            type="button"
            onClick={refresh}
            className="text-zinc-500 hover:text-zinc-300 transition-colors p-1"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {loading && (tab === "news" ? articles.length === 0 : posts.length === 0) && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 bg-white/5 rounded w-3/4 mb-2" />
              <div className="h-2 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {notice && (
        <div className="rounded-lg px-3 py-2.5 border border-amber-500/20 bg-amber-500/[0.06] text-[11px] text-amber-100/90 leading-relaxed">
          {notice}{" "}
          <Link href="/sources" className="underline hover:text-white">
            Open Sources
          </Link>
        </div>
      )}

      {tab === "news" &&
        articles.map((article) => (
          <a
            key={article.id}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className="p-3 rounded-xl hover:bg-white/5 transition-colors duration-200">
              <h4 className="text-xs font-medium text-zinc-300 group-hover:text-white transition-colors leading-relaxed mb-2">
                {article.title}
              </h4>
              <div className="flex items-center justify-between gap-2">
                <SourceBadge sourceName={article.source} bias="center" />
                <div className="flex items-center gap-1.5 text-zinc-600 shrink-0">
                  <span className="text-[10px]">
                    {article.publishedAt
                      ? new Date(article.publishedAt).toLocaleDateString()
                      : ""}
                  </span>
                  <ExternalLink size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
          </a>
        ))}

      {tab === "x" &&
        posts.map((post) => (
          <a
            key={post.id}
            href={`https://x.com/i/status/${post.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className="p-3 rounded-xl hover:bg-white/5 transition-colors duration-200 border border-transparent hover:border-white/[0.06]">
              <div className="text-[10px] text-zinc-500 mb-1.5 font-medium">
                @{post.username || "unknown"}
                <span className="text-zinc-600 font-normal ml-2">
                  {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
                </span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed group-hover:text-white transition-colors whitespace-pre-wrap">
                {post.text}
              </p>
            </div>
          </a>
        ))}

      {!loading && tab === "news" && articles.length === 0 && !notice && (
        <p className="text-xs text-zinc-500 italic">No articles from your allowed domains for {country}.</p>
      )}

      {!loading && tab === "x" && posts.length === 0 && !notice && (
        <p className="text-xs text-zinc-500 italic">No posts returned. Edit the account list in Sources.</p>
      )}
    </div>
  );
}
