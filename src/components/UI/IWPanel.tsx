"use client";

import { useState, Fragment } from "react";
import { Activity, X } from "lucide-react";
import {
  COUNTRY_INDICATORS,
  INDICATOR_ORDER,
  STATUS_COLORS,
  INDICATOR_DESCRIPTIONS,
  type IndicatorStatus,
} from "@/data/indicators";

export function IWButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed top-5 left-[132px] z-50 flex items-center gap-2 px-3.5 py-2.5 glass-panel-sm
        text-zinc-300 hover:text-white transition-all duration-300
        hover:border-white/15 active:scale-95 select-none"
      aria-label="Indicators & Warnings dashboard"
      title="Indicators & Warnings"
    >
      <Activity size={16} strokeWidth={2} />
      <span className="text-sm font-medium">I&amp;W</span>
    </button>
  );
}

function StatusDot({ status, size = 10 }: { status: IndicatorStatus; size?: number }) {
  const c = STATUS_COLORS[status];
  return (
    <span
      className="inline-block rounded-full"
      style={{
        width: size,
        height: size,
        backgroundColor: c.fill,
        boxShadow: `0 0 ${size * 0.8}px ${c.fill}60`,
      }}
      aria-label={c.label}
    />
  );
}

interface IWPanelProps {
  open: boolean;
  onClose: () => void;
  onSelectCountry?: (country: string) => void;
}

export function IWPanel({ open, onClose, onSelectCountry }: IWPanelProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center p-4 md:p-8 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="iw-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl glass-panel rounded-2xl overflow-hidden shadow-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <div>
            <h2 id="iw-title" className="text-base font-semibold text-white tracking-tight">
              Indicators &amp; Warnings
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5 uppercase tracking-widest">
              Tradecraft matrix · {new Date().toLocaleDateString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Legend */}
        <div className="px-6 py-3 border-b border-white/[0.06] flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-zinc-500">
          <div className="flex items-center gap-1.5"><StatusDot status="green" /> Baseline</div>
          <div className="flex items-center gap-1.5"><StatusDot status="amber" /> Elevated</div>
          <div className="flex items-center gap-1.5"><StatusDot status="red" /> Critical</div>
          <div className="flex-1" />
          <div className="text-zinc-600">Click a row for detail</div>
        </div>

        {/* Matrix */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-widest text-zinc-500">
                <th className="text-left font-medium px-6 py-3">Country</th>
                <th className="text-center font-medium px-2 py-3">Overall</th>
                {INDICATOR_ORDER.map((id) => (
                  <th key={id} className="text-center font-medium px-2 py-3">
                    {id === "naval-air" ? "Naval/Air" : id.charAt(0).toUpperCase() + id.slice(1)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COUNTRY_INDICATORS.map((row) => (
                <Fragment key={row.country}>
                  <tr
                    className="border-b border-white/[0.04] hover:bg-white/[0.02] cursor-pointer transition-colors"
                    onClick={() => setExpanded(expanded === row.country ? null : row.country)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectCountry?.(row.country);
                            onClose();
                          }}
                          className="text-sm font-semibold text-white hover:text-white tracking-wide hover:underline"
                        >
                          {row.country}
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-4 text-center">
                      <StatusDot status={row.overall} size={14} />
                    </td>
                    {INDICATOR_ORDER.map((id) => {
                      const cell = row.indicators.find((i) => i.id === id);
                      return (
                        <td key={id} className="px-2 py-4 text-center">
                          {cell ? <StatusDot status={cell.status} /> : null}
                        </td>
                      );
                    })}
                  </tr>
                  {expanded === row.country && (
                    <tr className="bg-white/[0.015] border-b border-white/[0.04]">
                      <td colSpan={INDICATOR_ORDER.length + 2} className="px-6 py-5">
                        <p className="text-xs text-zinc-300 leading-relaxed tracking-wide mb-4 max-w-2xl">
                          {row.summary}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {row.indicators.map((ind) => (
                            <div
                              key={ind.id}
                              className="flex gap-3 p-3 rounded-lg bg-white/[0.03] border border-white/[0.05]"
                            >
                              <StatusDot status={ind.status} size={12} />
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold text-zinc-200 uppercase tracking-wider mb-1">
                                  {ind.label}
                                </div>
                                <div className="text-[12px] text-zinc-400 leading-relaxed">
                                  {ind.note}
                                </div>
                                <div className="text-[10px] text-zinc-600 mt-1.5">
                                  Updated {new Date(ind.updated).toLocaleDateString()} · {INDICATOR_DESCRIPTIONS[ind.id]}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-white/[0.06] flex items-center justify-between text-[10px] uppercase tracking-widest text-zinc-600">
          <span>Open-source indicators · not classified</span>
          <span>Methodology: worst-of-indicator aggregation</span>
        </div>
      </div>
    </div>
  );
}
