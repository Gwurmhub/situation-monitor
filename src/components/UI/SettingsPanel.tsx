"use client";

import { Settings, Map, Eye, ChevronRight } from "lucide-react";
import { useState, useCallback } from "react";

export type MapTheme = "atlas" | "satellite";

export interface MapSettings {
  theme: MapTheme;
  showCountryNames: boolean;
  showCapitalCities: boolean;
  showBorders: boolean;
  showCountryFlags: boolean;
  showGraticule: boolean;
}

const DEFAULT_SETTINGS: MapSettings = {
  theme: "atlas",
  showCountryNames: true,
  showCapitalCities: true,
  showBorders: true,
  showCountryFlags: false,
  showGraticule: true,
};

/** Coerce any legacy stored theme value ("dark-intel", "realistic") into a currently supported one. */
function normalizeTheme(v: unknown): MapTheme {
  if (v === "satellite") return "satellite";
  return "atlas";
}

function loadSettings(): MapSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const saved = localStorage.getItem("sitmon-settings");
    if (!saved) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(saved) as Partial<MapSettings> & { theme?: unknown };
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      theme: normalizeTheme(parsed.theme),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface SettingsPanelProps {
  settings: MapSettings;
  onSettingsChange: (settings: MapSettings) => void;
}

interface ToggleProps {
  label: string;
  active: boolean;
  onToggle: () => void;
}

function Toggle({ label, active, onToggle }: ToggleProps) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className={`text-sm transition-colors duration-200 ${active ? "text-zinc-200" : "text-zinc-500"}`}>
        {label}
      </span>
      <button
        onClick={onToggle}
        className={`toggle-switch ${active ? "active" : ""}`}
        role="switch"
        aria-checked={active}
      />
    </div>
  );
}

interface ThemeCardProps {
  name: string;
  active: boolean;
  onClick: () => void;
  colors: string[];
}

function ThemeCard({ name, active, onClick, colors }: ThemeCardProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200
        ${active
          ? "border-white/20 bg-white/5"
          : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10"
        }`}
    >
      <div className="flex gap-1">
        {colors.map((c, i) => (
          <span key={i} className="w-4 h-4 rounded-full" style={{ backgroundColor: c }} />
        ))}
      </div>
      <span className={`text-xs font-medium ${active ? "text-white" : "text-zinc-500"}`}>
        {name}
      </span>
    </button>
  );
}

export function SettingsButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed top-5 right-[120px] z-50 flex items-center justify-center w-10 h-10 glass-panel-sm
        text-zinc-400 hover:text-white transition-all duration-300
        hover:border-white/15 active:scale-95"
      aria-label="Settings"
    >
      <Settings size={18} strokeWidth={2} />
    </button>
  );
}

export function SettingsPanel({ settings, onSettingsChange }: SettingsPanelProps) {
  const [section, setSection] = useState<"main" | "theme" | "display">("main");

  const update = useCallback(
    (partial: Partial<MapSettings>) => {
      const next = { ...settings, ...partial };
      onSettingsChange(next);
      try { localStorage.setItem("sitmon-settings", JSON.stringify(next)); } catch { /* ignore */ }
    },
    [settings, onSettingsChange]
  );

  if (section !== "main") {
    return (
      <div className="fixed top-16 right-5 z-40 w-72 glass-panel p-5 animate-fade-in">
        <button
          onClick={() => setSection("main")}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-4"
        >
          <ChevronRight size={14} className="rotate-180" />
          <span className="text-xs font-medium uppercase tracking-wider">Back</span>
        </button>

        {section === "theme" && (
          <>
            <h3 className="text-sm font-semibold text-zinc-200 mb-3">Map Theme</h3>
            <div className="grid grid-cols-2 gap-2">
              <ThemeCard
                name="Atlas"
                active={settings.theme === "atlas"}
                onClick={() => update({ theme: "atlas" })}
                colors={["#e7ecf1", "#c2a97a", "#a8b7c9"]}
              />
              <ThemeCard
                name="Satellite"
                active={settings.theme === "satellite"}
                onClick={() => update({ theme: "satellite" })}
                colors={["#1a3a1a", "#2a5a8a", "#8a6a3a"]}
              />
            </div>
          </>
        )}

        {section === "display" && (
          <>
            <h3 className="text-sm font-semibold text-zinc-200 mb-1">Display Options</h3>
            <Toggle
              label="Country Names"
              active={settings.showCountryNames}
              onToggle={() => update({ showCountryNames: !settings.showCountryNames })}
            />
            <Toggle
              label="Capital Cities"
              active={settings.showCapitalCities}
              onToggle={() => update({ showCapitalCities: !settings.showCapitalCities })}
            />
            <Toggle
              label="Country Borders"
              active={settings.showBorders}
              onToggle={() => update({ showBorders: !settings.showBorders })}
            />
            <Toggle
              label="Country Flags"
              active={settings.showCountryFlags}
              onToggle={() => update({ showCountryFlags: !settings.showCountryFlags })}
            />
            <Toggle
              label="Graticule (lat/lon grid)"
              active={settings.showGraticule}
              onToggle={() => update({ showGraticule: !settings.showGraticule })}
            />
          </>
        )}
      </div>
    );
  }

  return (
    <div className="fixed top-16 right-5 z-40 w-72 glass-panel p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider">Settings</h2>
      </div>

      <div className="space-y-1">
        <button
          onClick={() => setSection("theme")}
          className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <Map size={16} className="text-zinc-500 group-hover:text-zinc-300 transition-colors" />
            <div className="text-left">
              <div className="text-sm text-zinc-300 group-hover:text-white transition-colors">Map Theme</div>
              <div className="text-[11px] text-zinc-600 capitalize">{settings.theme}</div>
            </div>
          </div>
          <ChevronRight size={14} className="text-zinc-600" />
        </button>

        <button
          onClick={() => setSection("display")}
          className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <Eye size={16} className="text-zinc-500 group-hover:text-zinc-300 transition-colors" />
            <div className="text-left">
              <div className="text-sm text-zinc-300 group-hover:text-white transition-colors">Display</div>
              <div className="text-[11px] text-zinc-600">Names, flags, cities, grid</div>
            </div>
          </div>
          <ChevronRight size={14} className="text-zinc-600" />
        </button>
      </div>
    </div>
  );
}

export { DEFAULT_SETTINGS, loadSettings };
export type { MapSettings as SettingsType };
