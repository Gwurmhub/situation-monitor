"use client";

import { useState } from "react";
import { BIAS_COLORS, BIAS_LABELS, NEWS_SOURCES } from "@/lib/sources";
import { Info } from "lucide-react";

interface SourceBadgeProps {
  sourceId?: string;
  sourceName?: string;
  bias?: string;
  country?: string;
  countryCode?: string;
}

const FLAG_URL = (code: string) =>
  `https://flagcdn.com/16x12/${code.toLowerCase()}.png`;

export function SourceBadge({
  sourceId,
  sourceName,
  bias,
  country,
  countryCode,
}: SourceBadgeProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const source = sourceId
    ? NEWS_SOURCES.find((s) => s.id === sourceId)
    : null;

  const displayName = source?.name || sourceName || "Unknown";
  const displayBias = source?.bias || bias || "center";
  const displayCountry = source?.country || country || "";
  const displayCode = source?.countryCode || countryCode || "";
  const description = source?.description || "";
  const factuality = source?.factuality || "";

  const biasColor = BIAS_COLORS[displayBias] || BIAS_COLORS.center;
  const biasLabel = BIAS_LABELS[displayBias] || "Center";

  return (
    <div className="relative inline-flex items-center gap-1.5">
      {/* Flag */}
      {displayCode && (
        <span
          className="cursor-help"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <img
            src={FLAG_URL(displayCode)}
            alt={displayCountry}
            className="w-4 h-3 rounded-[2px] object-cover"
            loading="lazy"
          />
        </span>
      )}

      {/* Source name */}
      <span className="text-xs text-zinc-400">{displayName}</span>

      {/* Bias dot */}
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: biasColor }}
        title={biasLabel}
      />

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-0 mb-2 w-56 glass-panel-sm p-3 z-50 animate-fade-in">
          <div className="flex items-center gap-2 mb-1.5">
            {displayCode && (
              <img
                src={FLAG_URL(displayCode)}
                alt={displayCountry}
                className="w-5 h-3.5 rounded-[2px] object-cover"
              />
            )}
            <span className="text-xs font-semibold text-white">
              {displayCountry}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: biasColor }}
            />
            <span className="text-[11px] text-zinc-400">
              Rated <strong className="text-zinc-300">{biasLabel}</strong> by
              Ground News
            </span>
          </div>
          {factuality && (
            <div className="text-[11px] text-zinc-500 mb-1">
              Factuality: <span className="text-zinc-400 capitalize">{factuality.replace("-", " ")}</span>
            </div>
          )}
          {description && (
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
