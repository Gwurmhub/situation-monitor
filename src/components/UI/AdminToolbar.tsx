"use client";

import {
  MousePointer2,
  Minus,
  MoveUpRight,
  Hexagon,
  Ruler,
  Layers,
  Eraser,
} from "lucide-react";
import { annotationsStore } from "@/lib/annotationsStore";
import {
  STAMP_KINDS,
  STAMP_LABELS,
  type PaletteTool,
  type StampKind,
} from "@/types/annotations";

const ACCENT = "#d97706";

interface AdminToolbarProps {
  activeTool: PaletteTool;
  onPickTool: (t: PaletteTool) => void;
  layersOpen: boolean;
  onToggleLayers: () => void;
  /** Shortcut hints shown in tooltips. Key is the same scalar used by the keyboard handler. */
  shortcuts?: Partial<Record<"select" | "line" | "lineDashed" | "territory" | "measure", string>>;
}

/**
 * Compact vertical icon strip docked to the left edge of the map, below the top bar.
 * Replaces the old StampPalette. Visible only when admin mode is on. Grouping:
 *   1) Select/pointer (disarms everything)
 *   2) Seven stamp icons
 *   3) Two line tools (solid, dashed)
 *   4) Territory
 *   5) Measure (phase 3 — always visible; works outside admin too)
 *   6) Layers toggle + clear-all
 *
 * All interaction state lives in the parent — this component is purely presentational.
 */
export function AdminToolbar(props: AdminToolbarProps) {
  const { activeTool, onPickTool, layersOpen, onToggleLayers, shortcuts = {} } = props;

  const isSelect = activeTool.kind === "none";
  const isStamp = (k: StampKind) => activeTool.kind === "stamp" && activeTool.stamp === k;
  const isLine = (style: "solid" | "dashed") =>
    activeTool.kind === "line" && activeTool.style === style;
  const isTerritory = activeTool.kind === "territory";
  const isMeasure = activeTool.kind === "measure";

  return (
    <div
      className="fixed left-3 top-[60px] z-40 flex flex-col glass-panel p-1.5 gap-1.5 animate-fade-in"
      aria-label="Admin annotation toolbar"
      style={{ width: 48 }}
    >
      <ToolbarButton
        label="Select"
        hint={shortcuts.select}
        icon={<MousePointer2 size={16} strokeWidth={2} />}
        active={isSelect}
        onClick={() => onPickTool({ kind: "none" })}
      />

      <Divider />

      {/* Stamp group */}
      {STAMP_KINDS.map((k) => (
        <ToolbarButton
          key={k}
          label={STAMP_LABELS[k]}
          icon={
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/icons/stamps/${k}.svg`}
              alt=""
              width={24}
              height={24}
              draggable={false}
              style={{
                filter: isStamp(k) ? "none" : "grayscale(0.25) brightness(0.9)",
                opacity: isStamp(k) ? 1 : 0.88,
              }}
            />
          }
          active={isStamp(k)}
          onClick={() =>
            onPickTool(isStamp(k) ? { kind: "none" } : { kind: "stamp", stamp: k })
          }
        />
      ))}

      <Divider />

      {/* Line + territory group */}
      <ToolbarButton
        label="Line (solid)"
        hint={shortcuts.line}
        icon={<Minus size={16} strokeWidth={2.25} />}
        active={isLine("solid")}
        onClick={() =>
          onPickTool(isLine("solid") ? { kind: "none" } : { kind: "line", style: "solid" })
        }
      />
      <ToolbarButton
        label="Line (dashed)"
        hint={shortcuts.lineDashed}
        icon={<MoveUpRight size={16} strokeWidth={2.25} />}
        active={isLine("dashed")}
        onClick={() =>
          onPickTool(isLine("dashed") ? { kind: "none" } : { kind: "line", style: "dashed" })
        }
      />
      <ToolbarButton
        label="Territory"
        hint={shortcuts.territory}
        icon={<Hexagon size={16} strokeWidth={2} />}
        active={isTerritory}
        onClick={() => onPickTool(isTerritory ? { kind: "none" } : { kind: "territory" })}
      />

      <Divider />

      {/* Measure is utility, not admin — but lives here because it's a cursor-mode too. */}
      <ToolbarButton
        label="Measure"
        hint={shortcuts.measure}
        icon={<Ruler size={15} strokeWidth={2} />}
        active={isMeasure}
        onClick={() => onPickTool(isMeasure ? { kind: "none" } : { kind: "measure" })}
      />

      <Divider />

      <ToolbarButton
        label="Layers"
        icon={<Layers size={15} strokeWidth={2} />}
        active={layersOpen}
        onClick={onToggleLayers}
      />

      <ToolbarButton
        label="Clear all annotations"
        icon={<Eraser size={15} strokeWidth={2} />}
        danger
        onClick={() => {
          const count = annotationsStore.getAll().length;
          if (count === 0) return;
          if (confirm(`Delete all ${count} annotation${count === 1 ? "" : "s"}?`)) {
            annotationsStore.clear();
          }
        }}
      />
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-white/[0.06] mx-1 my-0.5" />;
}

interface ToolbarButtonProps {
  label: string;
  hint?: string;
  icon: React.ReactNode;
  active?: boolean;
  danger?: boolean;
  onClick: () => void;
}

function ToolbarButton({ label, hint, icon, active, danger, onClick }: ToolbarButtonProps) {
  const title = hint ? `${label}  (${hint})` : label;
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={label}
      aria-pressed={active ? true : undefined}
      className={`group relative w-9 h-9 inline-flex items-center justify-center transition-colors ${
        active
          ? "text-white"
          : danger
            ? "text-zinc-500 hover:text-rose-400"
            : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
      }`}
      style={{
        borderRadius: 2,
        backgroundColor: active ? "rgba(217, 119, 6, 0.14)" : undefined,
      }}
    >
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1 bottom-1 w-[2px]"
          style={{ backgroundColor: ACCENT }}
        />
      )}
      {icon}
    </button>
  );
}
