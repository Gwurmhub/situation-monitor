"use client";

import { useEffect, useState } from "react";
import {
  X,
  Eye,
  EyeOff,
  Crosshair,
  Trash2,
  Anchor,
  Minus,
  Hexagon,
} from "lucide-react";
import {
  STAMP_LABELS,
  type Annotation,
  type LineAnnotation,
  type PointAnnotation,
  type TerritoryAnnotation,
} from "@/types/annotations";
import { annotationsStore } from "@/lib/annotationsStore";

const LAYERS_WIDTH = 288;
const TOP_OFFSET = 60;

interface LayersPanelProps {
  onClose: () => void;
  onFocusAnnotation: (id: string) => void;
  /** If the inspector is open on a specific annotation, we highlight its row. */
  selectedAnnotationId: string | null;
  /** Pushed from parent so the panel knows to nudge away from the Inspector when both are visible. */
  inspectorOpen: boolean;
}

/**
 * Right-docked list of all annotations, grouped by kind. Replaces the "Placed" section
 * of the old StampPalette. When the Inspector is also open, this panel shifts further
 * right so the two don't overlap.
 */
export function LayersPanel({
  onClose,
  onFocusAnnotation,
  selectedAnnotationId,
  inspectorOpen,
}: LayersPanelProps) {
  const [items, setItems] = useState<Annotation[]>([]);
  useEffect(() => annotationsStore.subscribe(setItems), []);

  const stamps = items.filter((i): i is PointAnnotation => i.kind === "stamp");
  const lines = items.filter((i): i is LineAnnotation => i.kind === "line");
  const territories = items.filter((i): i is TerritoryAnnotation => i.kind === "territory");

  // Offset from the right edge so the inspector (320px + 12 margin) can sit beside us.
  const rightOffset = inspectorOpen ? 320 + 12 + 12 : 12;

  return (
    <div
      className="fixed z-40 glass-panel flex flex-col animate-fade-in"
      style={{
        top: TOP_OFFSET,
        right: rightOffset,
        width: LAYERS_WIDTH,
        maxHeight: `calc(100vh - ${TOP_OFFSET + 16}px)`,
      }}
      aria-label="Annotation layers"
    >
      <div className="gotham-header" style={{ cursor: "default" }}>
        <span className="gotham-header-title">
          Layers · {items.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="gotham-close"
          aria-label="Close layers"
        >
          <X size={14} strokeWidth={2.25} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <div className="p-4 text-[11px] text-zinc-500 italic leading-relaxed">
            No annotations yet. Pick a tool on the left rail and click the map to place one.
          </div>
        ) : (
          <>
            <Group
              title="Stamps"
              count={stamps.length}
              icon={<Anchor size={10} strokeWidth={2.25} />}
            >
              {stamps.map((s) => (
                <Row
                  key={s.id}
                  selected={s.id === selectedAnnotationId}
                  visible={s.visible !== false}
                  name={s.label || STAMP_LABELS[s.stamp]}
                  subtitle={STAMP_LABELS[s.stamp]}
                  onFocus={() => onFocusAnnotation(s.id)}
                  onToggleVisible={() =>
                    annotationsStore.setVisible(s.id, s.visible === false)
                  }
                  onDelete={() => annotationsStore.remove(s.id)}
                />
              ))}
            </Group>
            <Group
              title="Lines"
              count={lines.length}
              icon={<Minus size={10} strokeWidth={2.5} />}
            >
              {lines.map((l) => (
                <Row
                  key={l.id}
                  selected={l.id === selectedAnnotationId}
                  visible={l.visible !== false}
                  name={l.label || `${cap(l.style)} line`}
                  subtitle={`${l.coords.length} pts`}
                  colorDot={l.color}
                  onFocus={() => onFocusAnnotation(l.id)}
                  onToggleVisible={() =>
                    annotationsStore.setVisible(l.id, l.visible === false)
                  }
                  onDelete={() => annotationsStore.remove(l.id)}
                />
              ))}
            </Group>
            <Group
              title="Territories"
              count={territories.length}
              icon={<Hexagon size={10} strokeWidth={2} />}
            >
              {territories.map((t) => (
                <Row
                  key={t.id}
                  selected={t.id === selectedAnnotationId}
                  visible={t.visible !== false}
                  name={t.name || "Unnamed zone"}
                  subtitle={`${t.coords.length} vertices`}
                  colorDot={t.fillColor}
                  onFocus={() => onFocusAnnotation(t.id)}
                  onToggleVisible={() =>
                    annotationsStore.setVisible(t.id, t.visible === false)
                  }
                  onDelete={() => annotationsStore.remove(t.id)}
                />
              ))}
            </Group>
          </>
        )}
      </div>
    </div>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function Group({
  title,
  count,
  icon,
  children,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  if (count === 0) return null;
  return (
    <section className="border-b border-white/[0.06] last:border-b-0">
      <div className="px-3 pt-2.5 pb-1.5 text-[10px] uppercase tracking-[0.16em] text-zinc-500 font-semibold flex items-center gap-1.5">
        <span className="text-zinc-600">{icon}</span>
        {title}
        <span className="text-zinc-600">· {count}</span>
      </div>
      <ul className="pb-1">{children}</ul>
    </section>
  );
}

interface RowProps {
  selected: boolean;
  visible: boolean;
  name: string;
  subtitle: string;
  colorDot?: string;
  onFocus: () => void;
  onToggleVisible: () => void;
  onDelete: () => void;
}

function Row({
  selected,
  visible,
  name,
  subtitle,
  colorDot,
  onFocus,
  onToggleVisible,
  onDelete,
}: RowProps) {
  return (
    <li
      className={`group flex items-center gap-1.5 px-2 py-1.5 transition-colors ${
        selected ? "bg-[#d97706]/10" : "hover:bg-white/[0.03]"
      }`}
      style={{
        borderLeft: selected ? "2px solid #d97706" : "2px solid transparent",
      }}
    >
      {colorDot && (
        <span
          className="h-2 w-2 shrink-0"
          style={{ backgroundColor: colorDot, borderRadius: 1 }}
          aria-hidden
        />
      )}
      <button
        type="button"
        onClick={onFocus}
        className="flex-1 min-w-0 text-left"
        title="Focus on map"
      >
        <div
          className={`text-[12px] truncate ${
            visible ? "text-zinc-200" : "text-zinc-500"
          }`}
        >
          {name}
        </div>
        <div className="text-[10px] text-zinc-500 truncate">{subtitle}</div>
      </button>
      <button
        type="button"
        onClick={onFocus}
        title="Fly to on map"
        aria-label="Fly to on map"
        className="shrink-0 text-zinc-500 hover:text-white p-1 opacity-0 group-hover:opacity-100 transition-all"
      >
        <Crosshair size={12} />
      </button>
      <button
        type="button"
        onClick={onToggleVisible}
        title={visible ? "Hide" : "Show"}
        aria-label={visible ? "Hide" : "Show"}
        className="shrink-0 text-zinc-500 hover:text-white p-1 transition-colors"
      >
        {visible ? <Eye size={12} /> : <EyeOff size={12} />}
      </button>
      <button
        type="button"
        onClick={onDelete}
        title="Delete"
        aria-label="Delete"
        className="shrink-0 text-zinc-500 hover:text-rose-400 p-1 opacity-0 group-hover:opacity-100 transition-all"
      >
        <Trash2 size={12} />
      </button>
    </li>
  );
}
