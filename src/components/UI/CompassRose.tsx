"use client";

import { useEffect, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";

/**
 * Small cartographic compass rose. Rotates to match map bearing, so users
 * always know where north is. Classical atlas accent.
 */
export function CompassRose({ map }: { map: MapLibreMap | null }) {
  const [bearing, setBearing] = useState(0);

  useEffect(() => {
    if (!map) return;
    const update = () => setBearing(map.getBearing());
    update();
    map.on("rotate", update);
    map.on("rotateend", update);
    return () => {
      map.off("rotate", update);
      map.off("rotateend", update);
    };
  }, [map]);

  return (
    <button
      type="button"
      onClick={() => map?.rotateTo(0, { duration: 400 })}
      className="fixed top-[68px] right-5 z-40 w-10 h-10 rounded-full glass-panel-sm
        flex items-center justify-center hover:border-white/15 transition-all duration-300 active:scale-95
        select-none"
      title="Reset bearing"
      aria-label="Compass — click to reset north"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        style={{ transform: `rotate(${-bearing}deg)`, transition: "transform 0.15s linear" }}
      >
        <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
        <polygon points="12,3 14,12 12,10 10,12" fill="#ef4444" />
        <polygon points="12,21 10,12 12,14 14,12" fill="rgba(255,255,255,0.55)" />
        <text
          x="12"
          y="7.5"
          textAnchor="middle"
          fontSize="4.5"
          fill="#ef4444"
          fontFamily="'Inter', sans-serif"
          fontWeight="700"
        >
          N
        </text>
      </svg>
    </button>
  );
}
