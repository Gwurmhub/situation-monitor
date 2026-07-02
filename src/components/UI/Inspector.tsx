"use client";

import { useEffect, useRef } from "react";
import {
  X,
  Trash2,
  ArrowUpToLine,
  ArrowDownToLine,
  Copy,
  Eye,
  EyeOff,
  RotateCw,
  Maximize2,
  Anchor as AnchorIcon,
  Minus as MinusIcon,
  Hexagon,
} from "lucide-react";
import type { Annotation } from "@/types/annotations";
import { annotationsStore } from "@/lib/annotationsStore";

const INSPECTOR_WIDTH = 320;
const TOP_OFFSET = 60;

/**
 * Gotham accent palette for line/territory color pickers. Eight preset chips are
 * enough for typical geopolitical layouts without dragging out a full color picker.
 */
const LINE_COLORS = [
  "#0f172a", "#dc2626", "#d97706", "#ca8a04",
  "#16a34a", "#2563eb", "#7c3aed", "#f8fafc",
];

const FILL_COLORS = [
  "#dc2626", "#d97706", "#ca8a04", "#16a34a",
  "#0ea5e9", "#6366f1", "#ec4899", "#64748b",
];

interface InspectorProps {
  annotation: Annotation;
  /** Called after the user deletes or explicitly closes the inspector. */
  onClose: () => void;
  /** Fired when duplicate is clicked. Receives the new annotation id so the parent can re-select it. */
  onDuplicate?: (newId: string) => void;
}

/**
 * Right-docked editor panel. Replaces the old floating AnnotationEditor with a
 * single predictable location that sticks to the edge of the screen, shows a
 * contextual form for each annotation kind, and supports a unified header.
 */
export function Inspector({ annotation, onClose, onDuplicate }: InspectorProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);

  // When the inspector opens for a freshly-created territory (empty name), focus
  // the name input so the user can just start typing.
  useEffect(() => {
    if (annotation.kind === "territory" && annotation.name === "") {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [annotation.id, annotation.kind, annotation]);

  const visible = annotation.visible !== false;
  const kindLabel =
    annotation.kind === "stamp"
      ? "Stamp"
      : annotation.kind === "line"
        ? "Line"
        : "Territory";
  const kindIcon =
    annotation.kind === "stamp"
      ? <AnchorIcon size={13} />
      : annotation.kind === "line"
        ? <MinusIcon size={13} />
        : <Hexagon size={13} />;

  return (
    <div
      className="fixed right-3 z-40 glass-panel flex flex-col animate-fade-in"
      style={{
        top: TOP_OFFSET,
        width: INSPECTOR_WIDTH,
        maxHeight: `calc(100vh - ${TOP_OFFSET + 16}px)`,
      }}
      aria-label="Annotation inspector"
    >
      {/* Header */}
      <div className="gotham-header" style={{ cursor: "default" }}>
        <span className="gotham-header-title inline-flex items-center gap-1.5">
          <span className="text-zinc-500">{kindIcon}</span>
          Inspector · {kindLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="gotham-close"
          aria-label="Close inspector"
        >
          <X size={14} strokeWidth={2.25} />
        </button>
      </div>

      {/* Quick actions row */}
      <div className="flex items-stretch border-b border-white/[0.06]">
        <QuickAction
          title={visible ? "Hide" : "Show"}
          icon={visible ? <Eye size={13} /> : <EyeOff size={13} />}
          onClick={() => annotationsStore.setVisible(annotation.id, !visible)}
          dimmed={!visible}
        />
        <QuickAction
          title="Duplicate"
          icon={<Copy size={13} />}
          onClick={() => {
            const id = annotationsStore.duplicate(annotation.id);
            if (id) onDuplicate?.(id);
          }}
        />
        <QuickAction
          title="Bring to front"
          icon={<ArrowUpToLine size={13} />}
          onClick={() => annotationsStore.bringToFront(annotation.id)}
        />
        <QuickAction
          title="Send to back"
          icon={<ArrowDownToLine size={13} />}
          onClick={() => annotationsStore.sendToBack(annotation.id)}
        />
        <div className="flex-1" />
        <QuickAction
          title="Delete"
          icon={<Trash2 size={13} />}
          danger
          onClick={() => {
            annotationsStore.remove(annotation.id);
            onClose();
          }}
        />
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Name / label */}
        <Field label={annotation.kind === "territory" ? "Name" : "Label"}>
          <input
            ref={nameInputRef}
            type="text"
            value={
              annotation.kind === "territory"
                ? annotation.name
                : annotation.label ?? ""
            }
            onChange={(e) => {
              const v = e.target.value;
              if (annotation.kind === "territory") {
                annotationsStore.update(annotation.id, { name: v });
              } else {
                annotationsStore.update(annotation.id, { label: v });
              }
            }}
            placeholder={
              annotation.kind === "territory" ? "Name this zone" : "Optional label"
            }
            className="bg-black/40 border border-white/10 text-[13px] text-zinc-100 px-2.5 py-1.5 outline-none focus:border-[#d97706]/60 transition-colors w-full"
            style={{ borderRadius: 2 }}
          />
        </Field>

        {/* Stamp-specific: rotation + scale */}
        {annotation.kind === "stamp" && (
          <>
            <Field
              label={
                <span className="inline-flex items-center gap-1.5">
                  <RotateCw size={10} /> Rotation · {Math.round(annotation.rotation)}°
                </span>
              }
            >
              <input
                type="range"
                min={0}
                max={359}
                step={1}
                value={annotation.rotation}
                onChange={(e) =>
                  annotationsStore.update(annotation.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="accent-[#d97706] w-full"
              />
            </Field>
            <Field
              label={
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 size={10} /> Scale · {(annotation.scale ?? 1).toFixed(2)}×
                </span>
              }
            >
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.05}
                value={annotation.scale ?? 1}
                onChange={(e) =>
                  annotationsStore.update(annotation.id, {
                    scale: Number(e.target.value),
                  })
                }
                className="accent-[#d97706] w-full"
              />
            </Field>
          </>
        )}

        {/* Line-specific: color, style, width */}
        {annotation.kind === "line" && (
          <>
            <Field label="Color">
              <Swatches
                options={LINE_COLORS}
                value={annotation.color}
                onChange={(c) => annotationsStore.update(annotation.id, { color: c })}
              />
            </Field>
            <Field label="Style">
              <StyleToggle
                value={annotation.style}
                onChange={(s) => annotationsStore.update(annotation.id, { style: s })}
              />
            </Field>
            <Field label={`Width · ${(annotation.width ?? 1).toFixed(2)}×`}>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.1}
                value={annotation.width ?? 1}
                onChange={(e) =>
                  annotationsStore.update(annotation.id, {
                    width: Number(e.target.value),
                  })
                }
                className="accent-[#d97706] w-full"
              />
            </Field>
          </>
        )}

        {/* Territory-specific: fill color, border color, border style, fill opacity */}
        {annotation.kind === "territory" && (
          <>
            <Field label="Fill">
              <Swatches
                options={FILL_COLORS}
                value={annotation.fillColor}
                onChange={(c) => annotationsStore.update(annotation.id, { fillColor: c })}
              />
            </Field>
            <Field label="Border">
              <Swatches
                options={LINE_COLORS}
                value={annotation.borderColor}
                onChange={(c) => annotationsStore.update(annotation.id, { borderColor: c })}
              />
            </Field>
            <Field label="Border style">
              <StyleToggle
                value={annotation.borderStyle}
                onChange={(s) =>
                  annotationsStore.update(annotation.id, { borderStyle: s })
                }
              />
            </Field>
            <Field
              label={`Fill opacity · ${Math.round(
                (annotation.fillOpacity ?? 0.28) * 100,
              )}%`}
            >
              <input
                type="range"
                min={0.05}
                max={0.85}
                step={0.02}
                value={annotation.fillOpacity ?? 0.28}
                onChange={(e) =>
                  annotationsStore.update(annotation.id, {
                    fillOpacity: Number(e.target.value),
                  })
                }
                className="accent-[#d97706] w-full"
              />
            </Field>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-500 font-semibold">
        {label}
      </span>
      {children}
    </label>
  );
}

function QuickAction({
  title,
  icon,
  onClick,
  danger,
  dimmed,
}: {
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  dimmed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`h-9 w-9 inline-flex items-center justify-center transition-colors ${
        danger
          ? "text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10"
          : dimmed
            ? "text-zinc-600 hover:text-white hover:bg-white/[0.04]"
            : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
      }`}
    >
      {icon}
    </button>
  );
}

function Swatches({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((c) => {
        const active = c.toLowerCase() === value.toLowerCase();
        return (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            title={c}
            aria-label={`Color ${c}`}
            aria-pressed={active}
            className="h-6 w-6 transition-transform hover:scale-110"
            style={{
              backgroundColor: c,
              borderRadius: 2,
              outline: active ? "2px solid #d97706" : "1px solid rgba(255,255,255,0.08)",
              outlineOffset: active ? 1 : 0,
            }}
          />
        );
      })}
    </div>
  );
}

function StyleToggle({
  value,
  onChange,
}: {
  value: "solid" | "dashed";
  onChange: (s: "solid" | "dashed") => void;
}) {
  return (
    <div className="flex items-stretch gap-1.5">
      {(["solid", "dashed"] as const).map((s) => {
        const active = value === s;
        return (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            className={`flex-1 text-[10px] uppercase tracking-[0.12em] py-1.5 border transition-colors ${
              active
                ? "border-[#d97706] text-white bg-[#d97706]/20"
                : "border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
            }`}
            style={{ borderRadius: 2 }}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}
