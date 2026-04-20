"use client";

import { X, ChevronDown, ChevronUp, ExternalLink, GripHorizontal } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useCallback, useEffect } from "react";
import { getFactionIntel, type Citation } from "@/data/factionIntel";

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
      setPos({ x: window.innerWidth - 400, y: 16 });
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
    const nx = e.clientX - offset.current.x;
    const ny = e.clientY - offset.current.y;
    const maxX = window.innerWidth - 60;
    const maxY = window.innerHeight - 60;
    setPos({
      x: Math.max(-20, Math.min(nx, maxX)),
      y: Math.max(0, Math.min(ny, maxY)),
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
      className="fixed z-50 w-[min(420px,calc(100vw-2rem))] max-w-[92vw] glass-panel rounded-2xl
        animate-scale-in overflow-hidden"
      style={{ left: pos.x, top: pos.y, maxHeight: "calc(100vh - 32px)" }}
    >
      {/* Drag handle */}
      <div
        className="flex items-center justify-center py-2 cursor-grab active:cursor-grabbing
          border-b border-white/5 hover:bg-white/[0.03] transition-colors select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <GripHorizontal size={16} className="text-zinc-600" />
      </div>

      <div className="p-6 overflow-y-auto" style={{ maxHeight: "calc(100vh - 80px)" }}>
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: color }}
            />
            <h2 className="text-lg font-semibold text-white leading-tight truncate">
              {name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white transition-colors p-1 -m-1 shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Subtitle */}
        {(type || faction) && (
          <div className="flex items-center gap-2 mb-5">
            {type && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-zinc-400 capitalize">
                {type.replace(/_/g, " ")}
              </span>
            )}
            {faction && (
              <span className="text-xs text-zinc-500">{faction}</span>
            )}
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
          <p className="text-zinc-500 italic">
            News articles will appear here once the scraping pipeline is active.
          </p>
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
