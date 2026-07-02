"use client";

import { X, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useCallback, useEffect } from "react";
import { getFactionIntel, type Citation } from "@/data/factionIntel";

const TOP_BAR_HEIGHT = 48;
const SIDE_GUTTER = 16;
const CARD_WIDTH = 420;

interface InfoCardProps {
  entity: Record<string, unknown>;
  onClose: () => void;
}

function Section({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-white/5">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-3.5 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <span className="font-medium">{title}</span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && <div className="pb-4 pt-1 text-sm text-zinc-400 leading-relaxed">{children}</div>}
    </div>
  );
}

function useDraggable() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [initialized, setInitialized] = useState(false);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!initialized && typeof window !== "undefined") {
      const cardW = Math.min(CARD_WIDTH, window.innerWidth - SIDE_GUTTER * 2);
      setPos({
        x: Math.max(SIDE_GUTTER, window.innerWidth - cardW - SIDE_GUTTER),
        y: TOP_BAR_HEIGHT + 12,
      });
      setInitialized(true);
    }
  }, [initialized]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [pos]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    const cardW = cardRef.current?.offsetWidth ?? CARD_WIDTH;
    const cardH = cardRef.current?.offsetHeight ?? 200;
    const nx = e.clientX - offset.current.x;
    const ny = e.clientY - offset.current.y;
    setPos({
      x: Math.max(SIDE_GUTTER, Math.min(nx, window.innerWidth - cardW - SIDE_GUTTER)),
      y: Math.max(TOP_BAR_HEIGHT + 4, Math.min(ny, window.innerHeight - Math.min(cardH, 80))),
    });
  }, []);

  const onPointerUp = useCallback(() => {
    dragging.current = false;
  }, []);

  return { pos, initialized, cardRef, onPointerDown, onPointerMove, onPointerUp };
}

export function InfoCard({ entity, onClose }: InfoCardProps) {
  const name = (entity.name as string) || "Unknown";
  const type = (entity.type as string) || "";
  const faction = (entity.faction as string) || "";
  const description = (entity.description as string) || "";
  const color = (entity.color as string) || "#888";
  const summary = (entity.summary as string) || description;
  const source = (entity.source as string) || "";

  const factionIntel = faction ? getFactionIntel(faction) : null;
  const citations: Citation[] = factionIntel?.citations ?? [];

  const { pos, initialized, cardRef, onPointerDown, onPointerMove, onPointerUp } = useDraggable();

  if (!initialized) return null;

  return (
    <div
      ref={cardRef}
      className="fixed z-50 w-[min(420px,calc(100vw-2rem))] max-w-[92vw] glass-panel
        animate-scale-in overflow-hidden"
      style={{ left: pos.x, top: pos.y, maxHeight: "calc(100vh - 80px)" }}
    >
      {/* Gotham header strip: drag area + close */}
      <div
        className="gotham-header"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <span className="gotham-header-title">
          {type ? type.replace(/_/g, " ") : "Entity"}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Close"
          className="gotham-close"
        >
          <X size={14} strokeWidth={2.25} />
        </button>
      </div>

      <div className="p-5 overflow-y-auto" style={{ maxHeight: "calc(100vh - 120px)" }}>
        {/* Title row */}
        <div className="flex items-center gap-3 min-w-0 mb-2">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: color }}
          />
          <h2 className="text-[15px] font-semibold text-white leading-tight truncate tracking-tight">
            {name}
          </h2>
        </div>

        {/* Subtitle */}
        {faction && (
          <div className="flex items-center gap-2 mb-5">
            <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-500 font-semibold">
              {faction}
            </span>
          </div>
        )}

        {/* Summary */}
        {summary && (
          <p className="text-sm text-zinc-300 leading-relaxed mb-5 tracking-wide">
            {summary}
            {citations.length > 0 && (
              <span className="ml-1 inline-flex items-baseline gap-0.5">
                {citations.slice(0, 3).map((c, idx) => {
                  const href = c.sourceDomain
                    ? `/sources?highlight=${encodeURIComponent(c.sourceDomain)}`
                    : "/sources";
                  return (
                    <Link
                      key={c.id}
                      href={href}
                      className="align-super text-[10px] font-semibold text-zinc-500 hover:text-white transition-colors"
                      title={c.label}
                    >
                      [{idx + 1}]
                    </Link>
                  );
                })}
              </span>
            )}
          </p>
        )}

        {/* Expandable sections */}
        <Section title="Details" defaultOpen={true}>
          <p>{description || "No additional details available."}</p>
        </Section>

        <Section title="Recent Activity">
          <p className="text-zinc-500 italic">
            Activity data will appear here once live feeds are connected.
          </p>
        </Section>

        <Section title="Related News">
          <RelatedNews entity={entity} />
        </Section>

        {(source || citations.length > 0) && (
          <Section title={`Sources${citations.length > 0 ? ` (${citations.length})` : ""}`}>
            {citations.length > 0 && (
              <ul className="space-y-2 pb-2">
                {citations.map((c, idx) => {
                  const href = c.sourceDomain
                    ? `/sources?highlight=${encodeURIComponent(c.sourceDomain)}`
                    : "/sources";
                  return (
                    <li key={c.id} className="flex gap-3 text-[12px]">
                      <span className="shrink-0 w-6 h-6 rounded-md flex items-center justify-center bg-white/[0.05] text-[10px] font-semibold text-zinc-400 border border-white/[0.05]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-zinc-300 leading-snug">{c.label}</div>
                        <div className="flex items-center gap-3 mt-1">
                          {c.url && (
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                              <ExternalLink size={11} />
                              <span>open</span>
                            </a>
                          )}
                          {c.sourceDomain && (
                            <Link
                              href={`/sources?highlight=${encodeURIComponent(c.sourceDomain)}`}
                              className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                              {c.sourceDomain}
                            </Link>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {source && (
              <a
                href={source}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <ExternalLink size={12} />
                <span className="text-xs break-all">{source}</span>
              </a>
            )}
          </Section>
        )}
      </div>
    </div>
  );
}

/** Naval / maritime keyword bank, keyed by region name. Kept broad on purpose so the GDELT
 *  query still returns results when a region isn't prefilled on the entity. */
const REGION_QUERIES: Record<string, string[]> = {
  "Strait of Hormuz": ["Strait of Hormuz", "Hormuz", "IRGC Navy", "Fifth Fleet", "tanker"],
  "Bab-el-Mandeb": ["Bab-el-Mandeb", "Bab al-Mandab", "Houthi", "Red Sea shipping"],
  "Red Sea": ["Red Sea", "Houthi", "Bab-el-Mandeb", "shipping lane"],
  "Gulf of Oman": ["Gulf of Oman", "tanker", "IRGC"],
  "Mediterranean": ["Eastern Mediterranean", "Levant", "6th Fleet"],
  "Persian Gulf": ["Persian Gulf", "IRGC", "Fifth Fleet", "Bahrain"],
  "Arabian Sea": ["Arabian Sea", "Fifth Fleet", "CMF"],
};

function isNavalEntity(entity: Record<string, unknown>): boolean {
  const type = String(entity.type ?? "").toLowerCase();
  return (
    type.includes("naval") ||
    type.includes("ship") ||
    type.includes("vessel") ||
    type.includes("carrier") ||
    type.includes("submarine") ||
    type === "maritime"
  );
}

function buildRegionQuery(entity: Record<string, unknown>): string | null {
  const region = (entity.region as string) || (entity.area as string) || "";
  if (region && REGION_QUERIES[region]) {
    return REGION_QUERIES[region].map((t) => `"${t}"`).join(" OR ");
  }
  if (region) {
    return `"${region}"`;
  }
  const faction = (entity.faction as string) || "";
  if (faction.toLowerCase().includes("houthi")) {
    return REGION_QUERIES["Red Sea"].map((t) => `"${t}"`).join(" OR ");
  }
  return null;
}

interface RelatedNewsArticle {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  paywalled?: boolean;
  archiveUrl?: string | null;
}

function RelatedNews({ entity }: { entity: Record<string, unknown> }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [articles, setArticles] = useState<RelatedNewsArticle[]>([]);

  const naval = isNavalEntity(entity);
  const regionQuery = naval ? buildRegionQuery(entity) : null;
  const country = (entity.country as string) || null;

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setArticles([]);

    const run = async () => {
      try {
        let url: string;
        if (regionQuery) {
          url = `/api/news?q=${encodeURIComponent(regionQuery)}`;
        } else if (country) {
          url = `/api/news?country=${encodeURIComponent(country)}&primaryOnly=1`;
        } else {
          setStatus("idle");
          return;
        }
        const res = await fetch(url);
        const data = await res.json();
        if (cancelled) return;
        const list: RelatedNewsArticle[] = Array.isArray(data.articles) ? data.articles : [];
        setArticles(list.slice(0, 6));
        setStatus("done");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [regionQuery, country]);

  if (!naval && !country) {
    return (
      <p className="text-zinc-500 italic">
        News articles will appear here once this entity is linked to a country or region.
      </p>
    );
  }

  if (status === "loading") {
    return <p className="text-zinc-500 italic">Loading coverage...</p>;
  }

  if (status === "error") {
    return <p className="text-rose-400/80">Failed to fetch news.</p>;
  }

  if (articles.length === 0) {
    return <p className="text-zinc-500 italic">No recent articles matched.</p>;
  }

  return (
    <ul className="space-y-2.5 pb-1">
      {regionQuery && (
        <li className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 pb-1">
          Region feed · {String(entity.region || entity.area || "maritime")}
        </li>
      )}
      {articles.map((a) => (
        <li key={a.id} className="text-[12px] leading-relaxed">
          <a
            href={a.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-zinc-200 hover:text-white transition-colors"
          >
            {a.title}
          </a>
          <div className="text-[10px] text-zinc-500 mt-0.5 flex items-center gap-2 flex-wrap">
            <span className="uppercase tracking-[0.08em]">{a.source}</span>
            {a.publishedAt && (
              <span>· {new Date(a.publishedAt).toLocaleDateString()}</span>
            )}
            {a.paywalled && (
              <span
                className="uppercase tracking-[0.08em] text-amber-200/80"
                title="Publisher paywall"
              >
                · Paywall
              </span>
            )}
            {a.paywalled && a.archiveUrl && (
              <a
                href={a.archiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="uppercase tracking-[0.08em] text-zinc-400 hover:text-amber-200 transition-colors"
                title="Read the latest snapshot on the Wayback Machine"
              >
                · via web.archive.org
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
