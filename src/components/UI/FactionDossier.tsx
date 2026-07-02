"use client";

import { X, Shield, Target, MapPin, DollarSign, AlertTriangle, Clock, ChevronDown, ChevronUp, FileText, ExternalLink } from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import type { FactionIntel } from "@/data/factionIntel";

const TOP_BAR_HEIGHT = 48;
const SIDE_GUTTER = 16;
const CARD_WIDTH = 460;

interface FactionDossierProps {
  faction: FactionIntel;
  onClose: () => void;
}

const THREAT_COLORS: Record<string, string> = {
  CRITICAL: "#ef4444",
  HIGH: "#f97316",
  ELEVATED: "#eab308",
  MODERATE: "#3b82f6",
  LOW: "#22c55e",
};

function ThreatBadge({ level }: { level: string }) {
  const color = THREAT_COLORS[level] || "#888";
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-2.5 h-2.5 rounded-full animate-pulse"
        style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}80` }}
      />
      <span className="text-xs font-bold uppercase tracking-widest" style={{ color }}>
        {level}
      </span>
    </div>
  );
}

function StatRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-4 py-3.5 border-b border-white/[0.04] last:border-0">
      <span className="text-zinc-500 mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">{label}</div>
        <div className="text-[13px] text-zinc-200 leading-relaxed">{value}</div>
      </div>
    </div>
  );
}

function Expandable({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-white/[0.06]">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-3.5 text-[13px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        {title}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && <div className="pb-5 pt-1">{children}</div>}
    </div>
  );
}

function useDraggable() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready && typeof window !== "undefined") {
      const cardW = Math.min(CARD_WIDTH, window.innerWidth - SIDE_GUTTER * 2);
      setPos({
        x: Math.max(SIDE_GUTTER, window.innerWidth - cardW - SIDE_GUTTER),
        y: TOP_BAR_HEIGHT + 12,
      });
      setReady(true);
    }
  }, [ready]);

  const onDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [pos]);

  const onMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    const cardW = cardRef.current?.offsetWidth ?? CARD_WIDTH;
    const cardH = cardRef.current?.offsetHeight ?? 200;
    setPos({
      x: Math.max(SIDE_GUTTER, Math.min(e.clientX - offset.current.x, window.innerWidth - cardW - SIDE_GUTTER)),
      y: Math.max(TOP_BAR_HEIGHT + 4, Math.min(e.clientY - offset.current.y, window.innerHeight - Math.min(cardH, 80))),
    });
  }, []);

  const onUp = useCallback(() => { dragging.current = false; }, []);

  return { pos, ready, cardRef, onDown, onMove, onUp };
}

export function FactionDossier({ faction, onClose }: FactionDossierProps) {
  const { pos, ready, cardRef, onDown, onMove, onUp } = useDraggable();

  if (!ready) return null;

  return (
    <div
      ref={cardRef}
      className="fixed z-[60] w-[min(460px,calc(100vw-2rem))] max-w-[94vw] glass-panel overflow-hidden animate-scale-in"
      style={{ left: pos.x, top: pos.y, maxHeight: "calc(100vh - 80px)" }}
    >
      {/* Gotham header strip */}
      <div
        className="gotham-header"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
      >
        <span className="gotham-header-title">Dossier · {faction.shortName}</span>
        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Close"
          className="gotham-close"
        >
          <X size={14} strokeWidth={2.25} />
        </button>
      </div>

      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 120px)" }}>
        {/* Header section with accent color stripe */}
        <div className="relative">
          <div className="absolute inset-x-0 top-0 h-[2px]" style={{ backgroundColor: faction.color }} />

          <div className="px-6 pt-6 pb-5">
            <div className="flex items-start mb-5">
              <div className="flex items-start gap-4 min-w-0 flex-1">
                {/* Insignia */}
                {faction.insigniaUrl ? (
                  <img
                    src={faction.insigniaUrl}
                    alt={faction.shortName}
                    className="w-12 h-12 rounded-lg object-contain bg-white/5 p-1 shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-lg font-black shrink-0"
                    style={{ backgroundColor: `${faction.color}30`, color: faction.color }}
                  >
                    {faction.shortName.slice(0, 2)}
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className="text-base font-bold text-white leading-tight truncate">
                    {faction.fullName}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${faction.color}25`, color: faction.color }}
                    >
                      {faction.shortName}
                    </span>
                    <span className="text-[11px] text-zinc-500">{faction.designation}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Threat Level */}
            <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-white/[0.03] border border-white/[0.05] mb-5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Threat Assessment</span>
              <ThreatBadge level={faction.threatLevel} />
            </div>

            {/* Leader */}
            <div className="flex items-center gap-4 mb-5 p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              {faction.leaderPhotoUrl ? (
                <img
                  src={faction.leaderPhotoUrl}
                  alt={faction.leaderName}
                  className="w-10 h-10 rounded-full object-cover shrink-0 border-2"
                  style={{ borderColor: `${faction.color}50` }}
                  onError={(e) => {
                    const el = e.target as HTMLImageElement;
                    el.style.display = "none";
                    el.nextElementSibling?.classList.remove("hidden");
                  }}
                />
              ) : null}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 border-2 ${faction.leaderPhotoUrl ? "hidden" : ""}`}
                style={{ backgroundColor: `${faction.color}20`, color: faction.color, borderColor: `${faction.color}50` }}
              >
                {faction.leaderName.split(" ").map(w => w[0]).join("").slice(0, 2)}
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-200">{faction.leaderName}</div>
                <div className="text-[11px] text-zinc-500">{faction.leaderTitle}</div>
              </div>
            </div>

            {/* Background summary with optional superscript citations */}
            <p className="text-[13px] text-zinc-300 leading-relaxed tracking-wide">
              {faction.backgroundSummary}
              {faction.citations && faction.citations.length > 0 && (
                <span className="ml-1 inline-flex items-baseline gap-0.5">
                  {faction.citations.slice(0, 3).map((c, idx) => {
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
          </div>
        </div>

        {/* Intelligence details */}
        <div className="px-6 pb-6 pt-2">
          <Expandable title="Order of Battle" defaultOpen>
            <StatRow
              icon={<Shield size={14} />}
              label="Estimated Strength"
              value={faction.estimatedStrength}
            />
            <StatRow
              icon={<Target size={14} />}
              label="Key Capabilities"
              value={faction.keyCapabilities.join(" · ")}
            />
          </Expandable>

          <Expandable title="Area of Operations">
            <StatRow
              icon={<MapPin size={14} />}
              label="Primary AO"
              value={faction.areaOfOperations}
            />
            <StatRow
              icon={<DollarSign size={14} />}
              label="Funding Sources"
              value={faction.fundingSources}
            />
          </Expandable>

          <Expandable title="Strategic Assessment">
            <StatRow
              icon={<AlertTriangle size={14} />}
              label="Strategic Objectives"
              value={faction.strategicObjectives}
            />
            <StatRow
              icon={<Shield size={14} />}
              label="Allegiance"
              value={faction.allegiance}
            />
          </Expandable>

          <Expandable title="Recent Activity">
            <StatRow
              icon={<Clock size={14} />}
              label="Latest Intel"
              value={faction.recentActivity}
            />
          </Expandable>

          {faction.citations && faction.citations.length > 0 && (
            <Expandable title={`Sources (${faction.citations.length})`}>
              <ul className="space-y-2 py-2">
                {faction.citations.map((c, idx) => {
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
                          <Link
                            href={href}
                            className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
                          >
                            <FileText size={11} />
                            <span>in sources</span>
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Expandable>
          )}

          {/* Founded footer */}
          <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/[0.06]">
            <span className="text-[10px] text-zinc-600 uppercase tracking-wider">Est. {faction.founded}</span>
            <span className="text-[10px] text-zinc-600 uppercase tracking-wider">CLASSIFIED // NOFORN</span>
          </div>
        </div>
      </div>
    </div>
  );
}
