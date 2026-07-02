"use client";

import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";

/**
 * 3-band score bar (0–100) with a tick at the current value and an info
 * popover that explains the methodology. Used inside sub-indicator cards
 * to make the otherwise opaque "60/100" number self-explanatory.
 *
 * Bands:
 *   0–33   Calm        (green)
 *   34–66  Elevated    (amber)
 *   67–100 High        (red)
 */
export function ScoreScale({
  score,
  axis,
}: {
  score: number;
  axis: "Military" | "Economic" | "Diplomatic" | "Information";
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const clamped = Math.max(0, Math.min(100, score));
  const band = scoreBand(clamped);

  return (
    <div ref={wrapRef} className="relative mt-2">
      <div className="flex items-center gap-2">
        <div
          className="relative h-1.5 flex-1 rounded-full overflow-hidden"
          aria-label={`Score ${clamped} of 100, band ${band}`}
        >
          <div className="absolute inset-y-0 left-0 w-1/3 bg-emerald-500/40" />
          <div className="absolute inset-y-0 left-1/3 w-1/3 bg-amber-500/40" />
          <div className="absolute inset-y-0 left-2/3 w-1/3 bg-rose-500/40" />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-[3px] h-3 bg-white rounded-sm shadow"
            style={{ left: `calc(${clamped}% - 1.5px)` }}
          />
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-zinc-500 hover:text-zinc-200 transition-colors"
          aria-label="How is this score calculated?"
          aria-expanded={open}
        >
          <Info size={12} />
        </button>
      </div>
      <div className="mt-1 flex justify-between text-[9px] uppercase tracking-[0.12em] text-zinc-500">
        <span>Calm</span>
        <span>Elevated</span>
        <span>High</span>
      </div>

      {open && (
        <div
          role="dialog"
          className="absolute z-30 right-0 top-full mt-2 w-72 p-3 rounded-md border border-white/10 bg-zinc-950/95 backdrop-blur-sm shadow-xl text-[11px] leading-snug text-zinc-300"
        >
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400 mb-1">
            How is {axis.toLowerCase()} scored?
          </div>
          <p className="mb-2">{METHODOLOGY[axis]}</p>
          <div className="grid grid-cols-3 gap-1 text-[10px]">
            <BandLegend color="bg-emerald-500/40" label="Calm" range="0–33" />
            <BandLegend color="bg-amber-500/40" label="Elevated" range="34–66" />
            <BandLegend color="bg-rose-500/40" label="High" range="67–100" />
          </div>
          <p className="mt-2 text-zinc-500 text-[10px]">
            Each axis is a curated 0–100 read from open-source reporting,
            updated as analyst sources cited below shift. Not a forecast —
            a snapshot of current pressure.
          </p>
        </div>
      )}
    </div>
  );
}

function BandLegend({
  color,
  label,
  range,
}: {
  color: string;
  label: string;
  range: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className={`h-1 rounded-sm ${color}`} />
      <div className="flex justify-between">
        <span className="text-zinc-300">{label}</span>
        <span className="text-zinc-500 tabular-nums">{range}</span>
      </div>
    </div>
  );
}

export function scoreBand(score: number): "calm" | "elevated" | "high" {
  if (score >= 67) return "high";
  if (score >= 34) return "elevated";
  return "calm";
}

const METHODOLOGY: Record<
  "Military" | "Economic" | "Diplomatic" | "Information",
  string
> = {
  Military:
    "Force posture, mobilizations, exercises, and confirmed kinetic activity within or around the country's borders. Higher when reservists are called up, units redeploy, or strikes are reported.",
  Economic:
    "Currency stability, sanctions exposure, energy throughput, and disruption to trade routes that the country relies on. Higher when capital flight, fuel shortages, or shipping diversions are reported.",
  Diplomatic:
    "Treaty status, summit cadence, alliance friction, and the quality of channels with adversaries. Higher when ambassadors are recalled, talks collapse, or new sanctions / declarations land.",
  Information:
    "Disinformation campaigns, cyber operations, and shifts in public messaging from official outlets. Higher when state media tone hardens, networks of inauthentic accounts surge, or cyber incidents are confirmed.",
};
