/**
 * Map annotation types — for the local, admin-placed symbol editor.
 *
 * Everything here is stored in localStorage (see src/lib/annotationsStore.ts). The shape
 * is versioned so migrations can run on load if the schema ever changes.
 */

export type StampKind =
  | "naval"
  | "air"
  | "event"
  | "strike";

export const STAMP_KINDS: StampKind[] = [
  "naval",
  "air",
  "event",
  "strike",
];

export const STAMP_LABELS: Record<StampKind, string> = {
  naval: "Naval",
  air: "Air",
  event: "Event",
  strike: "Strike",
};

export interface AnnotationBase {
  id: string;
  createdAt: number;
  /** Render order — higher draws on top. Used by front/back reordering. */
  z: number;
  /** Optional free-form label shown next to the annotation. */
  label?: string;
  /**
   * Per-annotation visibility toggle. Missing / `true` means visible; `false` hides.
   * Stored as undefined by default to keep older persisted annotations backwards-compatible.
   */
  visible?: boolean;
}

export interface PointAnnotation extends AnnotationBase {
  kind: "stamp";
  stamp: StampKind;
  /** GeoJSON order: [lng, lat]. */
  coord: [number, number];
  /** Degrees, clockwise from north. */
  rotation: number;
  /** Relative scale multiplier. Missing == 1. */
  scale?: number;
}

export interface LineAnnotation extends AnnotationBase {
  kind: "line";
  style: "solid" | "dashed";
  color: string;
  /** Relative width multiplier applied on top of the base stroke width. Missing == 1. */
  width?: number;
  /** GeoJSON coordinate pairs in [lng, lat] order. Minimum 2. */
  coords: [number, number][];
  /** Optional snap references to stamp annotation IDs at the endpoints. */
  snapStartTo?: string;
  snapEndTo?: string;
}

export interface TerritoryAnnotation extends AnnotationBase {
  kind: "territory";
  /** Display name rendered as label over the territory centroid. */
  name: string;
  fillColor: string;
  borderColor: string;
  borderStyle: "solid" | "dashed";
  /** Fill opacity 0–1. Missing == 0.28 (legacy default). */
  fillOpacity?: number;
  /** Closed polygon ring; first != last (store it open, GeoJSON close happens on render). */
  coords: [number, number][];
}

export type Annotation = PointAnnotation | LineAnnotation | TerritoryAnnotation;

/**
 * The currently-armed annotation tool. Lives outside the store because it's transient
 * UI state (no persistence) shared between the toolbar, the status pill, and WorldMap.
 */
export type PaletteTool =
  | { kind: "none" }
  | { kind: "stamp"; stamp: StampKind }
  | { kind: "line"; style: "solid" | "dashed" }
  | { kind: "territory" }
  | { kind: "measure" };

export interface AnnotationsFile {
  version: 1;
  items: Annotation[];
}

export const ANNOTATIONS_STORAGE_KEY = "sitmon-annotations-v1";
