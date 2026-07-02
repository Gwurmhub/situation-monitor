"use client";

import { useCallback } from "react";

export type MapTheme = "atlas" | "satellite";

/**
 * Full runtime settings shape. Most fields are fixed defaults now — the Settings panel
 * surfaces only the three toggles that actually earn their keep. The rest are retained
 * so internal consumers (WorldMap, label layers, etc.) keep working unchanged.
 */
export interface MapSettings {
  theme: MapTheme;
  showCountryNames: boolean;
  showCapitalCities: boolean;
  showBorders: boolean;
  showCountryFlags: boolean;
  showGraticule: boolean;
  /** When true, unlocks the admin annotation system (toolbar, inspector, layers). */
  adminMode: boolean;
  /** Disable non-essential animations / transitions for accessibility. */
  reduceMotion: boolean;
}

const DEFAULT_SETTINGS: MapSettings = {
  theme: "atlas",
  showCountryNames: true,
  showCapitalCities: true,
  showBorders: true,
  showCountryFlags: false,
  showGraticule: true,
  adminMode: false,
  reduceMotion: false,
};

function normalizeTheme(v: unknown): MapTheme {
  if (v === "satellite") return "satellite";
  return "atlas";
}

/**
 * Admin mode is now an environment-flag-only feature. Set
 * `NEXT_PUBLIC_ADMIN_MODE=1` to expose the annotation toolbar / inspector /
 * layers panel; any other value (including unset) keeps the surface read-only.
 *
 * NEXT_PUBLIC_* variables are inlined at build time, so this works in both
 * SSR and client code without reaching localStorage. The in-UI toggle that
 * used to live in the Settings panel has been removed accordingly.
 */
function isAdminEnvFlag(): boolean {
  const v = process.env.NEXT_PUBLIC_ADMIN_MODE;
  return v === "1" || v === "true" || v === "yes";
}

function loadSettings(): MapSettings {
  const adminMode = isAdminEnvFlag();
  if (typeof window === "undefined") {
    return { ...DEFAULT_SETTINGS, adminMode };
  }
  try {
    const saved = localStorage.getItem("sitmon-settings");
    if (!saved) return { ...DEFAULT_SETTINGS, adminMode };
    const parsed = JSON.parse(saved) as Partial<MapSettings> & { theme?: unknown };
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      theme: normalizeTheme(parsed.theme),
      // Always derived from the env flag — never persisted from localStorage.
      adminMode,
    };
  } catch {
    return { ...DEFAULT_SETTINGS, adminMode };
  }
}

interface SettingsPanelProps {
  settings: MapSettings;
  onSettingsChange: (settings: MapSettings) => void;
}

interface ToggleRowProps {
  label: string;
  description?: string;
  active: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

function ToggleRow({ label, description, active, onToggle, disabled }: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <div
          className={`text-sm ${
            disabled ? "text-zinc-600" : active ? "text-zinc-100" : "text-zinc-300"
          }`}
        >
          {label}
        </div>
        {description && (
          <div className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
            {description}
          </div>
        )}
      </div>
      <button
        onClick={onToggle}
        disabled={disabled}
        className={`toggle-switch shrink-0 ${active ? "active" : ""} ${
          disabled ? "opacity-40 cursor-not-allowed" : ""
        }`}
        role="switch"
        aria-checked={active}
        aria-label={label}
      />
    </div>
  );
}

export function SettingsPanel({ settings, onSettingsChange }: SettingsPanelProps) {
  const update = useCallback(
    (partial: Partial<MapSettings>) => {
      const next = { ...settings, ...partial };
      onSettingsChange(next);
      try {
        localStorage.setItem("sitmon-settings", JSON.stringify(next));
      } catch {
        /* ignore */
      }
    },
    [settings, onSettingsChange],
  );

  return (
    <div className="fixed top-[60px] right-5 z-40 w-80 glass-panel p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[11px] font-semibold text-zinc-300 uppercase tracking-[0.14em]">
          Settings
        </h2>
      </div>

      <div className="divide-y divide-white/[0.05]">
        <ToggleRow
          label="Reduce motion"
          description="Suppress non-essential transitions and flies for accessibility."
          active={settings.reduceMotion}
          onToggle={() => update({ reduceMotion: !settings.reduceMotion })}
        />
        <ToggleRow
          label="Reserved"
          description="Placeholder — a future preference will live here."
          active={false}
          onToggle={() => {}}
          disabled
        />
      </div>

      <div className="mt-4 pt-3 border-t border-white/[0.05] space-y-2">
        <p className="text-[10px] text-zinc-500 leading-relaxed tracking-wide">
          Map theme: <span className="text-zinc-300">{settings.theme}</span>. Toggle
          with <kbd className="px-1 py-0.5 bg-white/[0.06] rounded text-[10px]">Alt</kbd>
          {" + "}
          <kbd className="px-1 py-0.5 bg-white/[0.06] rounded text-[10px]">M</kbd>.
        </p>
        {settings.adminMode && (
          <p className="text-[10px] text-amber-400/80 leading-relaxed tracking-wide">
            Admin mode is on (NEXT_PUBLIC_ADMIN_MODE).
          </p>
        )}
      </div>
    </div>
  );
}

export { DEFAULT_SETTINGS, loadSettings };
export type { MapSettings as SettingsType };
