"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X, ExternalLink, Lock, Users, ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  type CountryIW,
  type Indicator,
  INDICATOR_DESCRIPTIONS,
  STATUS_COLORS,
} from "@/data/indicators";
import { matchFactionByZone, type FactionIntel } from "@/data/factionIntel";
import { DossierSection, PendingChip } from "./dossier/DossierSection";
import { SubIndicatorGrid, Sparkline } from "./dossier/SubIndicatorGrid";
import { KeyFactsGrid } from "./dossier/KeyFactsGrid";
import {
  useRegionProfiles,
  useStorylinesForCountry,
} from "@/lib/regionContext";
import { glossText } from "./Term";

interface CountryDossierProps {
  /** The I&W row for the selected country — drives the dossier content. */
  country: CountryIW;
  /** Opens a faction dossier when the user clicks a faction row. */
  onOpenFaction: (faction: FactionIntel) => void;
  /** Called when the close button / Escape is hit. */
  onClose: () => void;
  /** Optional — when present, renders the "Part of these stories" chips. */
  onOpenStoryline?: (storylineId: string) => void;
}

interface ArticleItem {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  primary?: boolean;
  paywalled?: boolean;
  archiveUrl?: string | null;
}

interface BriefCitation {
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

type BriefSource = "llm" | "file-override" | "cache" | "fallback";

interface SummaryBrief {
  draft: string;
  citations: BriefCitation[];
  source: BriefSource;
}

interface DevelopmentsBrief {
  draft: DevelopmentItem[];
  citations: BriefCitation[];
  source: BriefSource;
}

/**
 * Per-country cache for drafted briefs, keyed by country name. Lives in a
 * ref so re-opens of the same country render instantly from cache instead of
 * refetching. The cache is per-session; the server also caches for 24h.
 */
interface BriefCaches {
  summary: Map<string, SummaryBrief>;
  developments: Map<string, DevelopmentsBrief>;
}

/**
 * The unified country panel. Right-docked, ~60vw on wide displays, full-screen
 * on narrow ones. This replaces the older scattered fragments (IWDrilldown,
 * floating NewsFeed overlay, bits of LayerMenu) by consolidating all
 * country-scoped intelligence into a single coherent surface.
 */
export function CountryDossier({
  country,
  onOpenFaction,
  onClose,
  onOpenStoryline,
}: CountryDossierProps) {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [articlesError, setArticlesError] = useState<string | null>(null);
  const [summaryBrief, setSummaryBrief] = useState<SummaryBrief | null>(null);
  const [developmentsBrief, setDevelopmentsBrief] = useState<DevelopmentsBrief | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const briefCacheRef = useRef<BriefCaches>({
    summary: new Map(),
    developments: new Map(),
  });

  const profiles = useRegionProfiles();
  const profile = useMemo(
    () =>
      profiles.find(
        (p) => p.country.toLowerCase() === country.country.toLowerCase(),
      ) ?? null,
    [profiles, country.country],
  );
  const storylines = useStorylinesForCountry(country.country);

  useEffect(() => {
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;

    const FRIENDLY_ERROR = "Live news feed is temporarily unavailable.";

    setArticlesLoading(true);
    setArticlesError(null);
    setArticles([]);
    scrollRef.current?.scrollTo({ top: 0 });

    const fetchArticles = async () => {
      attempts += 1;
      try {
        const qs = new URLSearchParams({
          country: country.country,
          primaryOnly: "1",
        });
        const r = await fetch(`/api/news?${qs.toString()}`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data: { articles?: ArticleItem[]; error?: string } = await r.json();
        if (cancelled) return;
        const list = Array.isArray(data.articles) ? data.articles.slice(0, 10) : [];
        if ((data.error || list.length === 0) && attempts < 2) {
          // Upstream blip — retry once silently after a short backoff.
          retryTimer = setTimeout(() => {
            if (!cancelled) fetchArticles();
          }, 2000);
          return;
        }
        if (data.error && list.length === 0) {
          setArticlesError(FRIENDLY_ERROR);
        }
        setArticles(list);
        setArticlesLoading(false);
      } catch (e: unknown) {
        if (cancelled) return;
        console.warn("news fetch failed", e);
        if (attempts < 2) {
          retryTimer = setTimeout(() => {
            if (!cancelled) fetchArticles();
          }, 2000);
          return;
        }
        setArticlesError(FRIENDLY_ERROR);
        setArticlesLoading(false);
      }
    };

    fetchArticles();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [country.country]);

  // Fetch LLM-drafted summary + timeline. Uses an in-memory per-country cache
  // so re-opening the same country doesn't refetch. Degrades silently: any
  // failure simply leaves the brief null and the UI falls back to raw data.
  useEffect(() => {
    let cancelled = false;

    const cachedSummary = briefCacheRef.current.summary.get(country.country);
    const cachedDevs = briefCacheRef.current.developments.get(country.country);
    setSummaryBrief(cachedSummary ?? null);
    setDevelopmentsBrief(cachedDevs ?? null);

    if (!cachedSummary) {
      fetch("/api/country-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: country.country, section: "summary" }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: SummaryBrief | null) => {
          if (cancelled || !data) return;
          briefCacheRef.current.summary.set(country.country, data);
          setSummaryBrief(data);
        })
        .catch(() => {
          /* silent degradation */
        });
    }

    if (!cachedDevs) {
      fetch("/api/country-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: country.country, section: "recent_developments" }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: DevelopmentsBrief | null) => {
          if (cancelled || !data) return;
          briefCacheRef.current.developments.set(country.country, data);
          setDevelopmentsBrief(data);
        })
        .catch(() => {
          /* silent degradation */
        });
    }

    return () => {
      cancelled = true;
    };
  }, [country.country]);

  // Escape closes the dossier. Scoped here so the parent doesn't need to
  // orchestrate a modal escape hierarchy.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const statusStyle = STATUS_COLORS[country.overall];

  const factions = useMemo(() => {
    const seen = new Set<string>();
    const out: FactionIntel[] = [];
    const f = matchFactionByZone(country.country);
    if (f) {
      seen.add(f.id);
      out.push(f);
    }
    return out;
  }, [country.country]);

  const sourceDomains = useMemo(() => {
    const set = new Set<string>();
    if (country.subIndicators) {
      for (const axis of Object.values(country.subIndicators)) {
        for (const c of axis.citations) {
          if (c.sourceDomain) set.add(c.sourceDomain);
        }
      }
    }
    for (const a of articles) {
      try {
        const host = new URL(a.url).hostname.replace(/^www\./, "");
        set.add(host);
      } catch {
        /* ignore malformed URL */
      }
    }
    if (profile) {
      for (const c of profile.citations) {
        try {
          const host = new URL(c.url).hostname.replace(/^www\./, "");
          set.add(host);
        } catch {
          /* ignore malformed URL */
        }
      }
    }
    return Array.from(set).sort();
  }, [country.subIndicators, articles, profile]);

  return (
    <aside
      className="fixed right-0 top-12 bottom-0 z-30 flex flex-col glass-panel animate-fade-in"
      style={{
        width: "min(60vw, 880px)",
        minWidth: "min(100vw, 420px)",
        maxWidth: "100vw",
        borderLeft: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 0,
      }}
      aria-label={`Country dossier for ${country.country}`}
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/[0.06] shrink-0">
        <div className="min-w-0 flex items-center gap-3">
          <span
            className="shrink-0 w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: statusStyle.fill,
              boxShadow: `0 0 10px ${statusStyle.fill}80`,
            }}
            aria-hidden
          />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Country dossier
            </div>
            <h2
              className="text-[22px] leading-tight font-semibold text-white tracking-tight truncate"
              style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
            >
              {country.country}
            </h2>
          </div>
          <span
            className="ml-2 shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-1 rounded"
            style={{
              color: statusStyle.fill,
              border: `1px solid ${statusStyle.fill}55`,
              backgroundColor: `${statusStyle.fill}10`,
            }}
          >
            {statusStyle.label}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 h-8 w-8 inline-flex items-center justify-center rounded text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors"
          aria-label="Close dossier"
          title="Close (Esc)"
        >
          <X size={16} />
        </button>
      </header>

      {/* Body */}
      <div ref={scrollRef} className="overflow-y-auto flex-1">
        {/* 1. At a glance */}
        <DossierSection
          eyebrow="Section 1"
          title="At a glance"
          subtitle="The 3-second read on the current situation."
          pending={
            summaryBrief?.source === "llm" || summaryBrief?.source === "cache"
          }
        >
          <SummaryBlock
            fallback={country.summary}
            brief={summaryBrief}
          />
          {country.trend30d && country.trend30d.length > 1 && (
            <div className="mt-4 p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                  Composite score · 30 days
                </span>
                <span className="text-[10px] tabular-nums text-zinc-500">
                  {country.trend30d[0]} → {country.trend30d[country.trend30d.length - 1]}
                </span>
              </div>
              <Sparkline series={country.trend30d} color={statusStyle.fill} />
            </div>
          )}
        </DossierSection>

        {/* 2. Key facts — anchor data. */}
        <DossierSection
          eyebrow="Section 2"
          title="Key facts"
          subtitle="Anchor data on the country. Capital, leadership, economy, alliances."
          footer={
            profile ? (
              <span>
                Last verified{" "}
                <time dateTime={profile.lastVerified} className="text-zinc-400">
                  {formatDate(profile.lastVerified)}
                </time>
                . Click any superscript to jump to the source.
              </span>
            ) : undefined
          }
          pending={!profile}
        >
          {profile ? (
            <KeyFactsGrid profile={profile} />
          ) : (
            <div className="p-4 rounded-lg border border-dashed border-white/[0.08] text-[12px] text-zinc-500 leading-relaxed">
              No analyst profile on file for {country.country} yet.
            </div>
          )}
        </DossierSection>

        {/* 3. What's happening now — sub-indicators */}
        <DossierSection
          eyebrow="Section 3"
          title="What's happening now"
          subtitle="Four axes of pressure, scored 0–100 with analyst notes and sources."
        >
          {country.subIndicators ? (
            <SubIndicatorGrid subIndicators={country.subIndicators} />
          ) : (
            <div className="p-4 rounded-lg border border-dashed border-white/[0.08] text-[12px] text-zinc-500">
              Sub-indicator scores not yet curated for this country.
            </div>
          )}

          {country.indicators.length > 0 && (
            <details className="group mt-5 rounded-lg border border-white/[0.06] bg-white/[0.015]">
              <summary className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 hover:text-zinc-200 select-none list-none">
                <span>
                  Indicator detail
                  <span className="ml-2 text-zinc-600 normal-case tracking-normal font-normal">
                    {country.indicators.length} categories
                  </span>
                </span>
                <ChevronRight
                  size={14}
                  className="text-zinc-500 transition-transform group-open:rotate-90"
                />
              </summary>
              <div className="px-2 pb-2 grid grid-cols-1 gap-2">
                {country.indicators.map((ind) => (
                  <CoreIndicatorRow key={ind.id} ind={ind} />
                ))}
              </div>
            </details>
          )}
        </DossierSection>

        {/* Part of these stories — chip strip routing to the storyline panel */}
        {onOpenStoryline && storylines.length > 0 && (
          <DossierSection
            eyebrow="Storylines"
            title="Part of these stories"
            subtitle="Pivot from this country to the broader arc it belongs to."
          >
            <div className="flex flex-wrap gap-2">
              {storylines.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onOpenStoryline(s.id)}
                  className="group inline-flex items-start gap-2 max-w-full px-3 py-2 rounded-md border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/[0.18] text-left transition-colors"
                  title={s.tagline}
                >
                  <span
                    className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        s.status === "active"
                          ? "#ef4444"
                          : s.status === "watching"
                            ? "#fbbf24"
                            : s.status === "frozen"
                              ? "#60a5fa"
                              : "#22c55e",
                    }}
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className="block text-[12px] text-zinc-100 leading-snug truncate">
                      {s.title}
                    </span>
                    <span className="block text-[10px] text-zinc-500 mt-0.5 line-clamp-1">
                      {s.tagline}
                    </span>
                  </span>
                  <ChevronRight
                    size={12}
                    className="mt-1 text-zinc-600 group-hover:text-zinc-300 shrink-0"
                  />
                </button>
              ))}
            </div>
          </DossierSection>
        )}

        {/* 4. Recent developments — analyst gloss when available, raw fallback otherwise */}
        <DossierSection
          eyebrow="Section 4"
          title="Recent developments"
          subtitle="Primary-source reporting with analyst gloss on why each item matters."
          pending={
            developmentsBrief?.source === "llm" ||
            developmentsBrief?.source === "cache"
          }
        >
          <DevelopmentsBlock
            brief={developmentsBrief}
            fallbackArticles={articles}
            fallbackLoading={articlesLoading}
            fallbackError={articlesError}
          />
        </DossierSection>

        {/* 5. Who's involved — factions */}
        <DossierSection
          eyebrow="Section 5"
          title="Who's involved"
          subtitle="Non-state and state factions with operational presence in-country."
        >
          {factions.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-white/[0.08] text-[12px] text-zinc-500">
              No factions matched for {country.country} yet.
            </div>
          ) : (
            <ul className="space-y-2">
              {factions.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => onOpenFaction(f)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Users size={14} className="text-zinc-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[13px] text-zinc-100 font-medium truncate">
                          {f.fullName}
                        </div>
                        <div className="text-[11px] text-zinc-500 truncate">
                          {f.shortName} · {f.designation}
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-zinc-600 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DossierSection>

        {/* 6. Sources — aggregated */}
        <DossierSection
          eyebrow="Section 6"
          title="Sources"
          subtitle="Feeds and outlets cited on this page."
          footer={
            <span>
              Manage trusted sources in{" "}
              <Link
                href="/sources"
                className="text-zinc-300 underline underline-offset-2 hover:text-white"
              >
                /sources
              </Link>
              .
            </span>
          }
        >
          {sourceDomains.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-white/[0.08] text-[12px] text-zinc-500">
              Sources appear here once content loads.
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {sourceDomains.map((d) => (
                <span
                  key={d}
                  className="font-mono text-[11px] px-2 py-1 rounded bg-white/[0.03] border border-white/[0.05] text-zinc-400"
                >
                  {d}
                </span>
              ))}
            </div>
          )}
        </DossierSection>
      </div>
    </aside>
  );
}

function CoreIndicatorRow({ ind }: { ind: Indicator }) {
  const s = STATUS_COLORS[ind.status];
  return (
    <div
      className="flex items-start gap-3 p-3 rounded-lg border"
      style={{
        borderColor: "rgba(255,255,255,0.06)",
        backgroundColor: "rgba(255,255,255,0.02)",
      }}
    >
      <span
        className="mt-1 w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: s.fill }}
        title={s.label}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] font-semibold text-zinc-200 uppercase tracking-wider">
            {ind.label}
          </span>
          <span
            className="text-[10px] font-bold tracking-widest"
            style={{ color: s.fill }}
          >
            {s.label}
          </span>
        </div>
        <p className="text-[12px] text-zinc-400 leading-snug mt-1">
          {glossText(ind.note)}
        </p>
        <p className="text-[10px] text-zinc-600 italic mt-1">
          {INDICATOR_DESCRIPTIONS[ind.id]}
        </p>
      </div>
    </div>
  );
}

function TimelineItem({ item }: { item: ArticleItem }) {
  const { dateLabel, hostname } = useMemo(() => {
    let label = "";
    try {
      const d = new Date(item.publishedAt);
      label = d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      label = item.publishedAt;
    }
    let host = item.source;
    try {
      host = new URL(item.url).hostname.replace(/^www\./, "");
    } catch {
      /* ignore */
    }
    return { dateLabel: label, hostname: host };
  }, [item.publishedAt, item.url, item.source]);

  return (
    <li className="relative pl-5">
      <span
        className="absolute left-0 top-1.5 w-2 h-2 rounded-full"
        style={{ backgroundColor: "#fbbf24" }}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-3">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] text-zinc-100 hover:text-white leading-snug"
        >
          {item.title}
          <ExternalLink
            size={10}
            strokeWidth={2}
            className="inline ml-1 text-zinc-500"
          />
        </a>
        {item.paywalled && (
          <Lock size={11} className="text-amber-400 shrink-0 mt-1" aria-label="Paywalled" />
        )}
      </div>
      <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
        <span className="font-mono">{hostname}</span>
        <span>·</span>
        <span>{dateLabel}</span>
        {item.primary && (
          <>
            <span>·</span>
            <span className="uppercase tracking-wider text-emerald-400/80">
              Primary
            </span>
          </>
        )}
      </div>
    </li>
  );
}

/**
 * Summary block for Section 1. When the LLM has produced a drafted sentence
 * (and it contains content), we render it with inline `[n]` citations that
 * resolve to the brief's citation URLs. Otherwise the analyst's curated
 * fallback summary from `indicators.ts` stands in. Either way the reader
 * gets a sentence — the state is never broken.
 */
function SummaryBlock({
  fallback,
  brief,
}: {
  fallback: string;
  brief: SummaryBrief | null;
}) {
  const useDraft = !!brief && typeof brief.draft === "string" && brief.draft.trim().length > 0;

  if (!useDraft) {
    return (
      <p className="text-[14px] text-zinc-200 leading-relaxed">
        {glossText(fallback)}
      </p>
    );
  }

  // Linkify [n] tokens into <sup><a>[n]</a></sup>. Unknown indices stay as text.
  const parts: React.ReactNode[] = [];
  const citationsByIndex = new Map<number, BriefCitation>();
  for (const c of brief!.citations) citationsByIndex.set(c.index, c);

  const regex = /\[(\d+)\]/g;
  let lastIndex = 0;
  const text = brief!.draft;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`t${key++}`}>
          {glossText(text.slice(lastIndex, match.index))}
        </span>,
      );
    }
    const n = Number(match[1]);
    const c = citationsByIndex.get(n);
    if (c) {
      parts.push(
        <a
          key={`c${key++}`}
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          title={c.label}
          className="align-super text-[9px] font-semibold text-amber-300/80 hover:text-amber-200 mx-0.5"
        >
          [{n}]
        </a>,
      );
    } else {
      parts.push(match[0]);
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push(
      <span key={`t${key++}`}>{glossText(text.slice(lastIndex))}</span>,
    );
  }

  return (
    <p className="text-[14px] text-zinc-200 leading-relaxed">{parts}</p>
  );
}

/**
 * Timeline block for Section 4. Prefers LLM-drafted items (each with a
 * "why this matters" gloss) but falls back to the raw primary-source news
 * list from `/api/news` when no draft is available. This keeps the surface
 * useful even if OPENAI_API_KEY isn't configured.
 */
function DevelopmentsBlock({
  brief,
  fallbackArticles,
  fallbackLoading,
  fallbackError,
}: {
  brief: DevelopmentsBrief | null;
  fallbackArticles: ArticleItem[];
  fallbackLoading: boolean;
  fallbackError: string | null;
}) {
  const useDraft = !!brief && Array.isArray(brief.draft) && brief.draft.length > 0;

  if (useDraft) {
    return (
      <ol className="space-y-4">
        {brief!.draft.map((item, i) => (
          <DevelopmentRow key={`${item.sourceUrl}-${i}`} item={item} />
        ))}
      </ol>
    );
  }

  if (fallbackLoading) {
    return (
      <div className="text-[12px] text-zinc-500 py-6 text-center">
        Loading recent articles…
      </div>
    );
  }
  if (fallbackError) {
    return (
      <div className="text-[12px] text-amber-400 py-4">{fallbackError}</div>
    );
  }
  if (fallbackArticles.length === 0) {
    return (
      <div className="text-[12px] text-zinc-500 py-6 text-center">
        No recent matching articles.
      </div>
    );
  }
  return (
    <ol className="space-y-3">
      {fallbackArticles.map((a) => (
        <TimelineItem key={a.id} item={a} />
      ))}
    </ol>
  );
}

function DevelopmentRow({ item }: { item: DevelopmentItem }) {
  const dateLabel = useMemo(() => formatDate(item.date), [item.date]);
  return (
    <li className="relative pl-5">
      <span
        className="absolute left-0 top-1.5 w-2 h-2 rounded-full"
        style={{ backgroundColor: "#fbbf24" }}
        aria-hidden
      />
      <a
        href={item.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block text-[13px] text-zinc-100 hover:text-white leading-snug"
      >
        {item.headline}
        <ExternalLink
          size={10}
          strokeWidth={2}
          className="inline ml-1 text-zinc-500"
        />
      </a>
      {item.analystGloss && (
        <p className="mt-1 text-[12px] text-zinc-300 leading-snug italic">
          {glossText(item.analystGloss)}
        </p>
      )}
      <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
        <span className="font-mono">{item.sourceName}</span>
        <span>·</span>
        <span>{dateLabel}</span>
        {item.paywalled && (
          <>
            <span>·</span>
            <Lock size={10} className="text-amber-400" aria-label="Paywalled" />
          </>
        )}
      </div>
    </li>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

// The `PendingChip` is re-exported so parent sections can also show one when
// they stitch in extra content from Phase D without re-importing the primitive.
export { PendingChip };
