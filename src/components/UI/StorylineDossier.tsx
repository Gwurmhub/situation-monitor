"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  ExternalLink,
  ChevronRight,
  Users,
  Map as MapIcon,
} from "lucide-react";
import { useStoryline, useRegionFactions } from "@/lib/regionContext";
import type { Storyline, StorylineStatus } from "@/types/storylines";
import type { FactionIntel } from "@/data/factionIntel";
import { DossierSection } from "./dossier/DossierSection";
import { glossText } from "./Term";

interface StorylineDossierProps {
  storylineId: string;
  onClose: () => void;
  onOpenCountry: (country: string) => void;
  onOpenFaction: (faction: FactionIntel) => void;
}

/** Visual style per storyline status — chip background + label. */
const STATUS_META: Record<
  StorylineStatus,
  { label: string; color: string; ring: string }
> = {
  active: { label: "Active", color: "#ef4444", ring: "#ef444455" },
  watching: { label: "Watching", color: "#fbbf24", ring: "#fbbf2455" },
  frozen: { label: "Frozen", color: "#60a5fa", ring: "#60a5fa55" },
  resolving: { label: "Resolving", color: "#22c55e", ring: "#22c55e55" },
};

interface MergedArticle {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  primary?: boolean;
  paywalled?: boolean;
}

export function StorylineDossier({
  storylineId,
  onClose,
  onOpenCountry,
  onOpenFaction,
}: StorylineDossierProps) {
  const storyline = useStoryline(storylineId);
  const allFactions = useRegionFactions();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [merged, setMerged] = useState<MergedArticle[]>([]);
  const [mergedLoading, setMergedLoading] = useState(false);
  const [mergedError, setMergedError] = useState<string | null>(null);

  const factions = useMemo(() => {
    if (!storyline) return [];
    const ids = new Set(storyline.factionIds);
    return allFactions.filter((f) => ids.has(f.id));
  }, [storyline, allFactions]);

  const sourceDomains = useMemo(() => {
    if (!storyline) return [] as string[];
    const set = new Set<string>();
    for (const c of storyline.citations) {
      try {
        set.add(new URL(c.url).hostname.replace(/^www\./, ""));
      } catch {
        /* ignore malformed URL */
      }
    }
    for (const ev of storyline.keyEvents) {
      if (!ev.sourceUrl) continue;
      try {
        set.add(new URL(ev.sourceUrl).hostname.replace(/^www\./, ""));
      } catch {
        /* ignore malformed URL */
      }
    }
    for (const a of merged) {
      try {
        set.add(new URL(a.url).hostname.replace(/^www\./, ""));
      } catch {
        /* ignore malformed URL */
      }
    }
    return Array.from(set).sort();
  }, [storyline, merged]);

  // Pull a small live news pool that touches any of the storyline's countries.
  // Failures are silent — the keyEvents already give the reader an arc.
  useEffect(() => {
    if (!storyline) return;
    let cancelled = false;
    setMergedLoading(true);
    setMergedError(null);

    (async () => {
      try {
        const seen = new Map<string, MergedArticle>();
        await Promise.all(
          storyline.countries.map(async (country) => {
            try {
              const r = await fetch(
                `/api/news?country=${encodeURIComponent(country)}&primaryOnly=1`,
              );
              if (!r.ok) return;
              const data: { articles?: MergedArticle[] } = await r.json();
              for (const a of data.articles ?? []) {
                if (!seen.has(a.url)) seen.set(a.url, a);
              }
            } catch {
              /* one country failure shouldn't kill the merge */
            }
          }),
        );
        if (cancelled) return;
        const list = Array.from(seen.values())
          .sort(
            (a, b) =>
              new Date(b.publishedAt).getTime() -
              new Date(a.publishedAt).getTime(),
          )
          .slice(0, 8);
        setMerged(list);
      } catch (e) {
        if (cancelled) return;
        setMergedError(e instanceof Error ? e.message : "Network error");
      } finally {
        if (!cancelled) setMergedLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [storyline]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      )
        return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!storyline) return null;

  const meta = STATUS_META[storyline.status];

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
      aria-label={`Storyline dossier: ${storyline.title}`}
    >
      <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-white/[0.06] shrink-0">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500 flex items-center gap-2">
            <span>Storyline</span>
            <span
              className="px-1.5 py-0.5 rounded font-semibold tracking-[0.14em]"
              style={{
                color: meta.color,
                border: `1px solid ${meta.ring}`,
                backgroundColor: `${meta.color}10`,
              }}
            >
              {meta.label}
            </span>
          </div>
          <h2
            className="mt-1 text-[22px] leading-tight font-semibold text-white tracking-tight"
            style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
          >
            {storyline.title}
          </h2>
          <p className="mt-1 text-[13px] text-zinc-400 leading-snug">
            {glossText(storyline.tagline)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 h-8 w-8 inline-flex items-center justify-center rounded text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors"
          aria-label="Close storyline"
          title="Close (Esc)"
        >
          <X size={16} />
        </button>
      </header>

      <div ref={scrollRef} className="overflow-y-auto flex-1">
        {/* 1. Summary — what the arc is */}
        <DossierSection
          eyebrow="Section 1"
          title="The arc"
          subtitle="What this storyline is about, in three short reads."
          footer={
            <span>
              Started{" "}
              <time dateTime={storyline.startedAt}>
                {formatDate(storyline.startedAt)}
              </time>
              . Last updated {formatDate(storyline.lastUpdated)}.
            </span>
          }
        >
          <div className="space-y-3">
            {storyline.summary.map((para, i) => (
              <p
                key={i}
                className="text-[14px] text-zinc-200 leading-relaxed"
              >
                {glossText(para)}
              </p>
            ))}
          </div>
        </DossierSection>

        {/* 2. Countries — chips that route back to country dossiers */}
        <DossierSection
          eyebrow="Section 2"
          title="Countries in this arc"
          subtitle="Click any country to jump to its dossier."
        >
          {storyline.countries.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-white/[0.08] text-[12px] text-zinc-500">
              No countries linked yet.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {storyline.countries.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onOpenCountry(c)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/[0.18] text-[12px] text-zinc-100 transition-colors"
                >
                  <MapIcon size={12} className="text-zinc-500" />
                  {c}
                </button>
              ))}
            </div>
          )}
        </DossierSection>

        {/* 3. Key events — analyst-curated arc timeline */}
        <DossierSection
          eyebrow="Section 3"
          title="Key inflection points"
          subtitle="The events that bend this storyline."
        >
          {storyline.keyEvents.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-white/[0.08] text-[12px] text-zinc-500">
              No inflection points logged.
            </div>
          ) : (
            <ol className="space-y-4 border-l border-white/[0.08] pl-4">
              {storyline.keyEvents.map((ev, i) => (
                <li key={`${ev.date}-${i}`} className="relative">
                  <span
                    className="absolute -left-[1.1rem] top-1.5 w-2 h-2 rounded-full"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden
                  />
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                    {formatDate(ev.date)}
                  </div>
                  <div className="text-[13px] text-zinc-100 leading-snug mt-0.5">
                    {ev.sourceUrl ? (
                      <a
                        href={ev.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white"
                      >
                        {ev.headline}
                        <ExternalLink
                          size={10}
                          strokeWidth={2}
                          className="inline ml-1 text-zinc-500"
                        />
                      </a>
                    ) : (
                      ev.headline
                    )}
                  </div>
                  {ev.gloss && (
                    <p className="mt-1 text-[12px] text-zinc-400 italic leading-snug">
                      {glossText(ev.gloss)}
                    </p>
                  )}
                  {ev.sourceLabel && (
                    <div className="mt-1 text-[11px] text-zinc-500 font-mono">
                      {ev.sourceLabel}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </DossierSection>

        {/* 4. Factions */}
        <DossierSection
          eyebrow="Section 4"
          title="Who's driving it"
          subtitle="Factions whose decisions shape this arc."
        >
          {factions.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-white/[0.08] text-[12px] text-zinc-500">
              No factions tagged yet.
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
                    <ChevronRight
                      size={14}
                      className="text-zinc-600 shrink-0"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DossierSection>

        {/* 5. Live coverage — merged from /api/news for all linked countries */}
        <DossierSection
          eyebrow="Section 5"
          title="Live coverage"
          subtitle="Recent primary-source reporting touching this storyline."
        >
          {mergedLoading ? (
            <div className="text-[12px] text-zinc-500 py-6 text-center">
              Loading recent coverage…
            </div>
          ) : mergedError ? (
            <div className="text-[12px] text-amber-400 py-4">
              Live news feed is temporarily unavailable.
            </div>
          ) : merged.length === 0 ? (
            <div className="text-[12px] text-zinc-500 py-6 text-center">
              No recent matching articles.
            </div>
          ) : (
            <ol className="space-y-3">
              {merged.map((a) => (
                <li key={a.id} className="relative pl-5">
                  <span
                    className="absolute left-0 top-1.5 w-2 h-2 rounded-full"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden
                  />
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] text-zinc-100 hover:text-white leading-snug"
                  >
                    {a.title}
                    <ExternalLink
                      size={10}
                      strokeWidth={2}
                      className="inline ml-1 text-zinc-500"
                    />
                  </a>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
                    <span className="font-mono">
                      {(() => {
                        try {
                          return new URL(a.url).hostname.replace(/^www\./, "");
                        } catch {
                          return a.source;
                        }
                      })()}
                    </span>
                    <span>·</span>
                    <span>{formatDate(a.publishedAt)}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </DossierSection>

        {/* 6. Sources */}
        <DossierSection
          eyebrow="Section 6"
          title="Sources"
          subtitle="Outlets and feeds that informed this storyline."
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

// Re-export type for parent components that want to reference it.
export type { Storyline };
