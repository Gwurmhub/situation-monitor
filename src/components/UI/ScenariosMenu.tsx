"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Upload, Download, Eraser } from "lucide-react";
import { annotationsStore } from "@/lib/annotationsStore";
import { PRESET_SCENARIOS } from "@/data/scenarios";
import type { Scenario, ScenarioFile } from "@/types/scenarios";
import type { Annotation } from "@/types/annotations";

interface ScenariosMenuProps {
  /** Called when a scenario is applied; parent flies the map there. */
  onApplyView: (center: [number, number], zoom: number) => void;
  /** Current view state, so export snapshots what the user is looking at. */
  getCurrentView: () => { center: [number, number]; zoom: number };
}

/**
 * Right-rail button in the top bar. Clicking opens a compact dropdown with
 * preset scenarios, import JSON, export JSON, and clear-all.
 */
export function ScenariosMenu({ onApplyView, getCurrentView }: ScenariosMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState<Scenario | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dismiss on outside click when the menu is open (but not when the modal is open).
  useEffect(() => {
    if (!open || confirming) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, confirming]);

  const applyScenario = (s: Scenario) => {
    annotationsStore.replaceAll(s.annotations);
    onApplyView(s.view.center, s.view.zoom);
    setConfirming(null);
    setOpen(false);
  };

  const onPickPreset = (s: Scenario) => {
    const existing = annotationsStore.getAll().length;
    if (existing > 0) {
      setConfirming(s);
    } else {
      applyScenario(s);
    }
  };

  const onExport = () => {
    const snapshot = annotationsStore.serialize();
    const file: ScenarioFile = {
      version: 1,
      kind: "scenario",
      exportedAt: new Date().toISOString(),
      scenario: {
        id: `export-${Date.now()}`,
        name: `Export ${new Date().toLocaleDateString()}`,
        description: "Exported from Situation Monitor",
        view: getCurrentView(),
        annotations: snapshot.items,
      },
    };
    const blob = new Blob([JSON.stringify(file, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sitmon-scenario-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  const onImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ScenarioFile> & {
        annotations?: Annotation[];
      };

      // Accept either a full ScenarioFile or a raw scenario-like object.
      let scenario: Scenario | null = null;
      if (parsed?.kind === "scenario" && parsed.scenario) {
        scenario = parsed.scenario;
      } else if (Array.isArray(parsed.annotations)) {
        scenario = {
          id: `import-${Date.now()}`,
          name: "Imported",
          description: "Imported scenario",
          view: getCurrentView(),
          annotations: parsed.annotations,
        };
      }

      if (!scenario || !Array.isArray(scenario.annotations)) {
        alert("That file doesn't look like a scenario export.");
        return;
      }

      if (annotationsStore.getAll().length > 0) {
        setConfirming(scenario);
      } else {
        applyScenario(scenario);
      }
    } catch (err) {
      console.error("Scenario import failed", err);
      alert("Couldn't parse that file as JSON.");
    } finally {
      setOpen(false);
    }
  };

  const onClearAll = () => {
    if (annotationsStore.getAll().length === 0) return;
    if (confirm("Clear all annotations? This can't be undone.")) {
      annotationsStore.clear();
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative flex items-stretch">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Scenarios"
        aria-label="Scenarios"
        aria-expanded={open}
        className={`relative h-12 px-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-medium transition-colors ${
          open
            ? "text-white bg-white/[0.04]"
            : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
        }`}
      >
        <BookOpen size={14} strokeWidth={2} />
        <span className="hidden lg:inline">Scenarios</span>
      </button>

      {open && (
        <div
          className="absolute top-12 right-0 w-[320px] glass-panel z-50 animate-fade-in"
          role="menu"
        >
          <div className="gotham-header" style={{ cursor: "default" }}>
            <span className="gotham-header-title">Scenarios</span>
          </div>

          <div className="py-2">
            <div className="px-3 pb-1 text-[10px] uppercase tracking-[0.16em] text-zinc-500 font-semibold">
              Presets
            </div>
            {PRESET_SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onPickPreset(s)}
                className="w-full text-left px-3 py-2 hover:bg-white/[0.04] transition-colors"
              >
                <div className="text-[12.5px] text-zinc-100 font-medium truncate">
                  {s.name}
                </div>
                <div className="text-[11px] text-zinc-500 leading-snug line-clamp-2">
                  {s.description}
                </div>
              </button>
            ))}

            <div className="mx-3 my-2 border-t border-white/[0.06]" />

            <MenuItem
              icon={<Download size={12} />}
              label="Export current as JSON"
              onClick={onExport}
            />
            <MenuItem
              icon={<Upload size={12} />}
              label="Import scenario JSON…"
              onClick={() => fileInputRef.current?.click()}
            />
            <MenuItem
              icon={<Eraser size={12} />}
              label="Clear all annotations"
              onClick={onClearAll}
              danger
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onImportFile(file);
                e.target.value = "";
              }}
            />
          </div>
        </div>
      )}

      {confirming && (
        <ConfirmReplaceModal
          scenario={confirming}
          onCancel={() => setConfirming(null)}
          onConfirm={() => applyScenario(confirming)}
        />
      )}
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-3 py-1.5 flex items-center gap-2 transition-colors ${
        danger
          ? "text-rose-400/90 hover:text-rose-300 hover:bg-rose-500/[0.06]"
          : "text-zinc-300 hover:text-white hover:bg-white/[0.04]"
      }`}
    >
      <span className="text-zinc-500">{icon}</span>
      <span className="text-[12px]">{label}</span>
    </button>
  );
}

function ConfirmReplaceModal({
  scenario,
  onCancel,
  onConfirm,
}: {
  scenario: Scenario;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const currentCount = annotationsStore.getAll().length;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md glass-panel overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gotham-header" style={{ cursor: "default" }}>
          <span className="gotham-header-title">Replace scenario</span>
        </div>
        <div className="p-5">
          <p className="text-[13px] text-zinc-200 leading-relaxed">
            Loading <span className="font-semibold text-white">{scenario.name}</span>{" "}
            will replace your current {currentCount} annotation
            {currentCount === 1 ? "" : "s"}. This can&apos;t be undone.
          </p>
          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="h-8 px-3 text-[11px] uppercase tracking-[0.12em] text-zinc-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
              style={{ borderRadius: 2 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="h-8 px-4 text-[11px] uppercase tracking-[0.12em] text-white bg-[#d97706] hover:bg-[#f59e0b] transition-colors"
              style={{ borderRadius: 2 }}
            >
              Replace
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
