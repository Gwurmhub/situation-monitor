"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Settings,
  ExternalLink,
} from "lucide-react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { ActiveView } from "@/lib/types";
import { SearchBar } from "@/components/UI/SearchBar";
import { ScenariosMenu } from "@/components/UI/ScenariosMenu";
import { useRegion } from "@/lib/regionContext";

const ACCENT = "#d97706";

interface AppTopBarProps {
  activeView: ActiveView;
  selectedCountry: string | null;
  settingsOpen: boolean;
  map: MapLibreMap | null;
  onBackToWorld: () => void;
  onOpenSettings: () => void;
  /** Fly the map to the given center/zoom, used by the search bar. */
  onFlyTo: (center: [number, number], zoom: number) => void;
  /** Returns the current center + zoom — used by Scenarios export. */
  getCurrentView: () => { center: [number, number]; zoom: number };
}

function Divider() {
  return <span className="self-stretch w-px bg-white/[0.08]" />;
}

interface RailButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  accent?: boolean;
}

function RailButton({ label, icon, onClick, active, accent }: RailButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`relative h-12 px-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-medium transition-colors ${
        active
          ? "text-white bg-white/[0.04]"
          : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
      }`}
    >
      <span className="opacity-90">{icon}</span>
      <span className="hidden lg:inline">{label}</span>
      {active && (
        <span
          className="absolute left-0 right-0 bottom-0 h-[2px]"
          style={{ backgroundColor: accent ? ACCENT : "rgba(255,255,255,0.5)" }}
        />
      )}
    </button>
  );
}

interface TabProps {
  label: string;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function Tab({ label, active, disabled, onClick }: TabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative h-12 px-5 text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors ${
        disabled
          ? "text-zinc-700 cursor-not-allowed"
          : active
            ? "text-white"
            : "text-zinc-400 hover:text-zinc-100"
      }`}
    >
      {label}
      {active && (
        <span
          className="absolute left-4 right-4 bottom-0 h-[2px]"
          style={{ backgroundColor: ACCENT }}
        />
      )}
    </button>
  );
}

function CompassDial({ map }: { map: MapLibreMap | null }) {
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

  // Hidden when map is oriented north (bearing ~= 0) to reduce chrome.
  if (Math.abs(bearing) < 3) return null;

  return (
    <button
      type="button"
      onClick={() => map?.rotateTo(0, { duration: 400 })}
      title="Reset bearing to north"
      aria-label="Compass — click to reset north"
      className="h-12 w-12 inline-flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        style={{
          transform: `rotate(${-bearing}deg)`,
          transition: "transform 0.15s linear",
        }}
      >
        <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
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

export function AppTopBar(props: AppTopBarProps) {
  const {
    activeView,
    selectedCountry,
    settingsOpen,
    map,
    onBackToWorld,
    onOpenSettings,
    onFlyTo,
    getCurrentView,
  } = props;

  const [now, setNow] = useState<string>("");
  const { currentRegion } = useRegion();
  const regionNameUpper = currentRegion.name.toUpperCase();
  const regionShort = currentRegion.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      })
        .format(new Date())
        .toUpperCase()
        .replace(",", "");
    setNow(fmt());
    const id = window.setInterval(() => setNow(fmt()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const inCountry = activeView === "country" && !!selectedCountry;

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 h-12 flex items-stretch select-none"
      style={{
        background: "rgba(10,11,16,0.92)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
      aria-label="Application top bar"
    >
      {/* Brand block */}
      <div className="flex items-center pl-5 pr-5 gap-3 min-w-0">
        {inCountry && (
          <button
            type="button"
            onClick={onBackToWorld}
            className="h-8 w-8 inline-flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.05] rounded-sm transition-colors"
            title="Back to world view"
            aria-label="Back to world view"
          >
            <ArrowLeft size={15} strokeWidth={2} />
          </button>
        )}
        <div className="flex flex-col leading-tight min-w-0">
          <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.13em] text-white whitespace-nowrap">
            <span className="hidden sm:inline">{regionNameUpper}</span>
            <span className="sm:hidden">{regionShort}</span>
            <span className="text-zinc-600 font-normal">/</span>
            <span className="text-zinc-300">SITUATIONAL MONITOR</span>
            {inCountry && (
              <>
                <span className="text-zinc-600 mx-1.5">›</span>
                <span style={{ color: ACCENT }} className="font-bold">
                  {selectedCountry?.toUpperCase()}
                </span>
              </>
            )}
          </div>
          <div
            className="text-[9.5px] tracking-[0.1em] text-zinc-500 whitespace-nowrap mt-1"
            style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
          >
            {now} UTC
          </div>
        </div>
      </div>

      <Divider />

      {/* Search */}
      <SearchBar onFlyTo={onFlyTo} />

      <Divider />

      {/* View tabs */}
      <nav className="flex items-stretch" aria-label="Primary views">
        <Tab
          label="World"
          active={!inCountry}
          onClick={onBackToWorld}
        />
        <Tab
          label={selectedCountry ? selectedCountry : "Country"}
          active={inCountry}
          disabled={!selectedCountry}
          onClick={() => {
            /* no-op — clicking a country on the map enters this view */
          }}
        />
      </nav>

      {/* Spacer pushes right-rail to the edge */}
      <div className="flex-1" />

      <Divider />

      {/* Right rail */}
      <div className="flex items-stretch">
        <Link
          href="/sources"
          title="Manage sources"
          aria-label="Manage sources"
          className="relative h-12 px-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors"
        >
          <ExternalLink size={14} strokeWidth={2} />
          <span className="hidden lg:inline">Sources</span>
        </Link>
        <RailButton
          label="Settings"
          icon={<Settings size={14} strokeWidth={2} />}
          onClick={onOpenSettings}
          active={settingsOpen}
        />
        <ScenariosMenu onApplyView={onFlyTo} getCurrentView={getCurrentView} />
        <Divider />
        <CompassDial map={map} />
      </div>
    </header>
  );
}
