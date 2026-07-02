"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { SourceBadge } from "./SourceBadge";
import { Archive, ExternalLink, Lock, RefreshCw, Settings2 } from "lucide-react";
import {
  loadSourcesConfig,
  saveSourcesConfig,
} from "@/lib/sourcesConfig";

interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  image?: string;
  fallback?: boolean;
  score?: number;
  primary?: boolean;
  paywalled?: boolean;
  archiveUrl?: string | null;
}

interface NewsArticleResponse {
  id?: string;
  title?: string;
  url?: string;
  source?: string;
  publishedAt?: string;
  image?: string;
  score?: number;
  primary?: boolean;
  paywalled?: boolean;
  archiveUrl?: string | null;
}

interface RssItem {
  title: string;
  link: string;
  source: string;
  pubDate: string;
  score?: number;
  primary?: boolean;
  paywalled?: boolean;
  archiveUrl?: string | null;
}

interface NewsFeedProps {
  country: string;
}

type FeedTab = "news" | "x";

export function NewsFeed({ country }: NewsFeedProps) {
  const [tab, setTab] = useState<FeedTab>("news");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [primaryOnly, setPrimaryOnlyState] = useState<boolean>(true);

  useEffect(() => {
    const cfg = loadSourcesConfig();
    setPrimaryOnlyState(cfg.primaryOnly);
  }, []);

  const setPrimaryOnly = useCallback((next: boolean) => {
    setPrimaryOnlyState(next);
    const cfg = loadSourcesConfig();
    saveSourcesConfig({ ...cfg, primaryOnly: next });
  }, []);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const { domains } = loadSourcesConfig();
      const qs = new URLSearchParams({
        country,
        domains: domains.join(","),
        primaryOnly: primaryOnly ? "1" : "0",
      });
      const res = await fetch(`/api/news?${qs.toString()}`);
      const data = await res.json();
      const raw = (data.articles || []) as NewsArticleResponse[];
      const primary: Article[] = raw.map((a, i) => ({
        id: a.id || a.url || `gdelt-${i}`,
        title: a.title || "",
        url: a.url || "",
        source: a.source || "",
        publishedAt: a.publishedAt || "",
        image: a.image,
        score: a.score,
        primary: a.primary,
        paywalled: a.paywalled,
        archiveUrl: a.archiveUrl,
      }));

      if (primary.length > 0) {
        setArticles(primary);
        return;
      }

      const rssQs = new URLSearchParams({
        country,
        primaryOnly: primaryOnly ? "1" : "0",
      });
      const rssRes = await fetch(`/api/articles?${rssQs.toString()}`);
      const rssData = await rssRes.json();
      const rssItems = (rssData.articles || []) as RssItem[];

      if (rssItems.length > 0) {
        const mapped: Article[] = rssItems.map((item, i) => ({
          id: item.link || `${item.source}-${i}`,
          title: item.title,
          url: item.link,
          source: item.source,
          publishedAt: item.pubDate,
          fallback: true,
          score: item.score,
          primary: item.primary,
          paywalled: item.paywalled,
          archiveUrl: item.archiveUrl,
        }));
        setArticles(mapped);
        setNotice(
          "Live GDELT feed is rate-limited right now; showing trusted RSS sources.",
        );
      } else {
        setArticles([]);
        if (data.error) setNotice(data.error);
      }
    } catch {
      setNotice("Failed to load news");
    } finally {
      setLoading(false);
    }
  }, [country, primaryOnly]);

  useEffect(() => {
    if (tab === "news") fetchNews();
    else setLoading(false);
  }, [tab, country, fetchNews]);

  const refresh = () => {
    if (tab === "news") fetchNews();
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
          {tab === "news"
            ? primaryOnly
              ? `Primary coverage: ${country}`
              : `All regional news`
            : "OSINT feed"}
        </h3>
        <div className="flex items-center gap-2">
          {tab === "news" && (
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">
              {articles.length} article{articles.length === 1 ? "" : "s"}
            </span>
          )}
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
            disabled={tab === "x"}
            className="text-zinc-500 hover:text-zinc-300 disabled:opacity-30 transition-colors p-1"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {tab === "news" && (
        <label
          className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-white/[0.06] bg-black/20 cursor-pointer select-none"
          title="When on, only articles whose headline primarily concerns the selected country are shown. Turn off to see every regional mention."
        >
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-zinc-300">
              Primary coverage only
            </span>
            <span className="text-[10px] text-zinc-500">
              Hide roundups and articles that only mention {country}.
            </span>
          </div>
          <span
            className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
              primaryOnly ? "bg-amber-500/70" : "bg-white/10"
            }`}
            onClick={(e) => {
              e.preventDefault();
              setPrimaryOnly(!primaryOnly);
            }}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-zinc-100 shadow-sm transition-transform ${
                primaryOnly ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </span>
        </label>
      )}

      {loading && tab === "news" && articles.length === 0 && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 bg-white/5 rounded w-3/4 mb-2" />
              <div className="h-2 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {notice && tab === "news" && (
        <div className="rounded-lg px-3 py-2.5 border border-amber-500/20 bg-amber-500/[0.06] text-[11px] text-amber-100/90 leading-relaxed">
          {notice}{" "}
          <Link href="/sources" className="underline hover:text-white">
            Open Sources
          </Link>
        </div>
      )}

      {tab === "news" &&
        articles.map((article) => (
          <div
            key={article.id}
            className="group p-3 rounded-xl hover:bg-white/5 transition-colors duration-200"
          >
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <h4 className="text-xs font-medium text-zinc-300 group-hover:text-white transition-colors leading-relaxed mb-2">
                {article.title}
              </h4>
            </a>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <SourceBadge sourceName={article.source} bias="center" />
                {article.fallback && (
                  <span className="text-[9px] uppercase tracking-wider font-semibold text-zinc-500 border border-white/10 rounded px-1 py-px">
                    RSS
                  </span>
                )}
                {article.paywalled && (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider font-semibold text-amber-200/90 border border-amber-500/30 rounded px-1 py-px"
                    title="Publisher paywall — archive fallback linked below"
                  >
                    <Lock size={9} />
                    Paywall
                  </span>
                )}
                {!primaryOnly && typeof article.score === "number" && (
                  <span
                    className={`text-[9px] uppercase tracking-wider font-semibold rounded px-1 py-px border ${
                      article.primary
                        ? "border-amber-500/40 text-amber-200/90"
                        : "border-white/10 text-zinc-500"
                    }`}
                    title={
                      article.primary
                        ? "Headline primarily about this country"
                        : "Secondary / tangential mention"
                    }
                  >
                    SCORE {article.score}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-zinc-600 shrink-0">
                <span className="text-[10px]">
                  {article.publishedAt
                    ? new Date(article.publishedAt).toLocaleDateString()
                    : ""}
                </span>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open article"
                  className="text-zinc-500 hover:text-zinc-200 transition-colors"
                >
                  <ExternalLink size={10} />
                </a>
              </div>
            </div>
            {article.paywalled && article.archiveUrl && (
              <div className="mt-2 flex items-center gap-1.5">
                <Archive size={10} className="text-zinc-500 shrink-0" />
                <a
                  href={article.archiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] uppercase tracking-wider text-zinc-400 hover:text-amber-200 transition-colors"
                  title="Open the latest snapshot on the Wayback Machine (web.archive.org)"
                >
                  Read via web.archive.org
                </a>
              </div>
            )}
          </div>
        ))}

      {tab === "x" && (
        <div className="flex flex-col items-center text-center gap-3 py-10 px-4 rounded-xl border border-white/[0.06] bg-black/20">
          <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" className="text-zinc-400">
              <path
                d="M18.244 2H21l-6.49 7.41L22 22h-6.02l-4.71-6.26L5.8 22H3l7.01-8.01L2 2h6.17l4.26 5.69L18.244 2Zm-2.1 18.29h1.67L8.01 3.64H6.23l9.914 16.65Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-zinc-500">
              Under development
            </div>
            <h4 className="text-sm font-semibold text-zinc-200">
              OSINT feed paused
            </h4>
            <p className="text-[11px] text-zinc-500 leading-relaxed max-w-[240px] mx-auto">
              Live X pulls are on hold pending a paid X Developer tier. Vetted
              RSS sources continue to drive the News tab.
            </p>
          </div>
          <Link
            href="/sources"
            className="text-[10px] uppercase tracking-wider text-zinc-400 hover:text-white border-b border-white/10 hover:border-white/40 transition-colors pb-px"
          >
            Manage sources
          </Link>
        </div>
      )}

      {!loading && tab === "news" && articles.length === 0 && !notice && (
        <p className="text-xs text-zinc-500 italic">
          {primaryOnly
            ? `No primary-coverage articles for ${country}. Turn off "Primary coverage only" to see all regional news.`
            : `No articles from your allowed domains for ${country}.`}
        </p>
      )}
    </div>
  );
}
