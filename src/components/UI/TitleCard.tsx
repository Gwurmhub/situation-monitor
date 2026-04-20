"use client";

import { useEffect, useState } from "react";
import { loadSourcesConfig } from "@/lib/sourcesConfig";

/**
 * Small cartographic title block, top-left of the map.
 * Shows the project name, today's date, and the active source count —
 * mirrors the layout of a printed atlas legend / title panel.
 */
export function TitleCard({ selectedCountry }: { selectedCountry: string | null }) {
  const [sourceCount, setSourceCount] = useState(0);
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const cfg = loadSourcesConfig();
    setSourceCount(cfg.domains.length + cfg.xHandles.length);
    setNow(
      new Intl.DateTimeFormat(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date()).toUpperCase()
    );
  }, [selectedCountry]);

  return (
    <div
      className="fixed top-5 left-[232px] z-40 pointer-events-none select-none hidden md:block"
      aria-hidden="true"
    >
      <div className="px-4 py-2.5 glass-panel-sm pointer-events-auto">
        <div
          className="text-[13px] font-semibold text-white tracking-wide leading-tight"
          style={{ fontFamily: "'Source Serif 4', 'Libre Caslon Text', Georgia, serif" }}
        >
          Middle East Situational Monitor
        </div>
        <div className="text-[10px] text-zinc-500 uppercase tracking-widest mt-0.5 flex items-center gap-2">
          <span>{now}</span>
          <span className="text-zinc-700">·</span>
          <span>{sourceCount} sources</span>
          {selectedCountry && (
            <>
              <span className="text-zinc-700">·</span>
              <span className="text-zinc-400">{selectedCountry}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
