"use client";

import factions from "@/data/factions.json";

interface LegendProps {
  country: string | null;
}

const TYPE_LABELS: Record<string, { label: string; bg: string }> = {
  military: { label: "Military", bg: "rgba(59, 130, 246, 0.15)" },
  paramilitary: { label: "Paramilitary", bg: "rgba(239, 68, 68, 0.15)" },
  militia: { label: "Militia", bg: "rgba(234, 179, 8, 0.15)" },
  terrorist: { label: "Terrorist", bg: "rgba(239, 68, 68, 0.2)" },
  cartel: { label: "Cartel", bg: "rgba(168, 85, 247, 0.15)" },
  gang: { label: "Gang", bg: "rgba(168, 85, 247, 0.15)" },
  government: { label: "Gov't", bg: "rgba(34, 197, 94, 0.15)" },
  coalition: { label: "Coalition", bg: "rgba(59, 130, 246, 0.15)" },
  separatist: { label: "Separatist", bg: "rgba(234, 179, 8, 0.15)" },
};

export function Legend({ country }: LegendProps) {
  if (!country) return null;

  const countryFactions = factions.filter((f) => f.country === country);
  if (countryFactions.length === 0) return null;

  return (
    <div className="fixed bottom-12 left-4 z-30 glass-panel px-5 py-4 animate-fade-in max-w-xs">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-3">
        Factions — {country}
      </div>
      <div className="space-y-2.5">
        {countryFactions.map((f) => {
          const typeInfo = TYPE_LABELS[f.type] || { label: f.type, bg: "rgba(255,255,255,0.06)" };
          return (
            <div key={f.id} className="flex items-center gap-3">
              <span
                className="w-3 h-3 rounded-full shrink-0 ring-2 ring-offset-1 ring-offset-transparent"
                style={{ backgroundColor: f.color, boxShadow: `0 0 8px ${f.color}44` }}
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-zinc-200 font-medium leading-tight truncate">
                  {f.name}
                </span>
                <span
                  className="faction-badge w-fit"
                  style={{ background: typeInfo.bg, color: f.color }}
                >
                  {typeInfo.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
