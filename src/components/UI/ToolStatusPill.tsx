"use client";

import { STAMP_LABELS, type PaletteTool } from "@/types/annotations";

interface ToolStatusPillProps {
  tool: PaletteTool;
  draftCount: number;
  /** Optional measurement readout from the Measure tool. Example: "SEGMENT 847 km · TOTAL 1,204 km · 087°". */
  measureReadout?: string | null;
}

/**
 * Persistent status strip anchored to the bottom-center of the map. Tells the user
 * which tool is armed, how many vertices they've placed, and how to finish / cancel.
 * Hidden entirely when no tool is armed. Purely presentational.
 */
export function ToolStatusPill({ tool, draftCount, measureReadout }: ToolStatusPillProps) {
  if (tool.kind === "none") return null;

  const { headline, hint, detail } = buildMessage(tool, draftCount, measureReadout);

  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 bottom-6 z-[45] pointer-events-none animate-fade-in"
      role="status"
      aria-live="polite"
    >
      <div
        className="glass-panel px-3.5 py-2 flex items-center gap-3 whitespace-nowrap"
        style={{ borderColor: "rgba(217, 119, 6, 0.45)" }}
      >
        <span
          aria-hidden
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: "#d97706", boxShadow: "0 0 6px rgba(217,119,6,0.9)" }}
        />
        <span
          className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white"
          style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
        >
          {headline}
        </span>
        {detail && (
          <span
            className="text-[10px] uppercase tracking-[0.14em] text-zinc-300"
            style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
          >
            {detail}
          </span>
        )}
        {hint && (
          <span className="text-[10px] tracking-[0.08em] text-zinc-400/90">
            {hint}
          </span>
        )}
      </div>
    </div>
  );
}

function buildMessage(
  tool: PaletteTool,
  draftCount: number,
  measureReadout: string | null | undefined,
): { headline: string; detail?: string; hint?: string } {
  if (tool.kind === "stamp") {
    return {
      headline: `PLACING  ${STAMP_LABELS[tool.stamp].toUpperCase()}`,
      hint: "Click to drop  ·  Esc to cancel",
    };
  }
  if (tool.kind === "line") {
    const points = draftCount === 0 ? "Click to start" : `${draftCount} pt${draftCount === 1 ? "" : "s"}`;
    return {
      headline: `DRAWING  LINE (${tool.style.toUpperCase()})`,
      detail: points,
      hint: draftCount >= 2
        ? "Enter or double-click to finish  ·  Esc to cancel"
        : "Keep clicking to add points  ·  Esc to cancel",
    };
  }
  if (tool.kind === "territory") {
    const points = draftCount === 0 ? "Click to start" : `${draftCount} pt${draftCount === 1 ? "" : "s"}`;
    return {
      headline: "DRAWING  TERRITORY",
      detail: points,
      hint: draftCount >= 3
        ? "Enter or double-click to close  ·  Esc to cancel"
        : "Need at least 3 points  ·  Esc to cancel",
    };
  }
  // measure
  return {
    headline: "MEASURE",
    detail: measureReadout ?? "Click two points",
    hint: "Esc to clear  ·  Click Measure again to disarm",
  };
}
