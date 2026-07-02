"use client";

import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import type {
  IWSubIndicator,
  IWSubIndicators,
  SubTrend,
} from "@/data/indicators";
import { ScoreScale } from "./ScoreScale";
import { glossText } from "../Term";

type AxisLabel = "Military" | "Economic" | "Diplomatic" | "Information";

interface SubIndicatorGridProps {
  subIndicators: IWSubIndicators;
}

const AXES: Array<{ key: keyof IWSubIndicators; label: AxisLabel }> = [
  { key: "military", label: "Military" },
  { key: "economic", label: "Economic" },
  { key: "diplomatic", label: "Diplomatic" },
  { key: "information", label: "Information" },
];

/**
 * 2x2 grid of sub-indicator cards. Each card shows a 0-100 score, a trend
 * arrow, an analyst note, and source chips. Extracted from the old IWDrilldown
 * so it can be reused by the new Country Dossier.
 */
export function SubIndicatorGrid({ subIndicators }: SubIndicatorGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {AXES.map(({ key, label }) => (
        <SubCard key={key} label={label} data={subIndicators[key]} />
      ))}
    </div>
  );
}

function SubCard({ label, data }: { label: AxisLabel; data: IWSubIndicator }) {
  const color = scoreColor(data.score);
  return (
    <div className="p-3.5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
          {label}
        </span>
        <TrendArrow trend={data.trend} />
      </div>
      <div className="flex items-baseline gap-2 mb-1">
        <span
          className="text-[28px] leading-none font-semibold tabular-nums"
          style={{ color }}
        >
          {data.score}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-zinc-500">
          / 100
        </span>
      </div>
      <ScoreScale score={data.score} axis={label} />
      <p className="mt-2.5 text-[12px] text-zinc-300 leading-snug">
        {glossText(data.notes)}
      </p>
      {data.citations.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {data.citations.map((c) => (
            <span
              key={c.id}
              className="text-[10px] text-zinc-400 bg-white/[0.04] border border-white/[0.06] rounded px-1.5 py-0.5"
              title={c.sourceDomain}
            >
              {c.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function TrendArrow({ trend }: { trend: SubTrend }) {
  const color =
    trend === "up" ? "#ef4444" : trend === "down" ? "#22c55e" : "#a1a1aa";
  const Icon =
    trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;
  return (
    <span
      className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em]"
      style={{ color }}
      title={`Trend: ${trend}`}
    >
      <Icon size={12} strokeWidth={2.5} />
      {trend}
    </span>
  );
}

function scoreColor(score: number): string {
  if (score >= 67) return "#ef4444";
  if (score >= 34) return "#eab308";
  return "#22c55e";
}

/**
 * Compact sparkline of 30-day composite scores. Drawn in SVG. Caller is
 * responsible for sizing the wrapper; the sparkline fills 100% width.
 */
export function Sparkline({
  series,
  height = 40,
  color = "#fbbf24",
}: {
  series: number[];
  height?: number;
  color?: string;
}) {
  if (series.length < 2) return null;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const range = max - min || 1;
  const points = series
    .map((v, i) => {
      const x = (i / (series.length - 1)) * 100;
      const y = 100 - ((v - min) / range) * 100;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ width: "100%", height }}
      aria-hidden
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
