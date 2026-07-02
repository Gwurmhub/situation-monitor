"use client";

import {
  ANNOTATIONS_STORAGE_KEY,
  type Annotation,
  type AnnotationsFile,
} from "@/types/annotations";

/**
 * Tiny hand-rolled store for map annotations with a pub/sub interface so React hooks,
 * map layers, and the palette UI can all subscribe without a heavyweight state library.
 * Persisted to localStorage under ANNOTATIONS_STORAGE_KEY.
 */

type Listener = (items: Annotation[]) => void;

class AnnotationsStore {
  private items: Annotation[] = [];
  private listeners = new Set<Listener>();
  private hydrated = false;

  private hydrate() {
    if (this.hydrated || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(ANNOTATIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AnnotationsFile>;
        if (parsed?.version === 1 && Array.isArray(parsed.items)) {
          this.items = parsed.items as Annotation[];
        }
      }
    } catch {
      this.items = [];
    }
    this.hydrated = true;
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      const file: AnnotationsFile = { version: 1, items: this.items };
      localStorage.setItem(ANNOTATIONS_STORAGE_KEY, JSON.stringify(file));
    } catch {
      /* quota / private mode — ignore, next write will retry */
    }
  }

  private emit() {
    for (const l of this.listeners) l(this.items);
  }

  getAll(): Annotation[] {
    this.hydrate();
    return this.items;
  }

  subscribe(l: Listener): () => void {
    this.hydrate();
    this.listeners.add(l);
    l(this.items);
    return () => {
      this.listeners.delete(l);
    };
  }

  add(a: Annotation) {
    this.hydrate();
    this.items = [...this.items, a];
    this.persist();
    this.emit();
  }

  update(id: string, patch: Partial<Annotation>) {
    this.hydrate();
    this.items = this.items.map((it) =>
      it.id === id ? ({ ...it, ...patch } as Annotation) : it,
    );
    this.persist();
    this.emit();
  }

  remove(id: string) {
    this.hydrate();
    this.items = this.items.filter((it) => it.id !== id);
    this.persist();
    this.emit();
  }

  bringToFront(id: string) {
    this.hydrate();
    const maxZ = this.items.reduce((m, it) => Math.max(m, it.z), 0);
    this.update(id, { z: maxZ + 1 });
  }

  sendToBack(id: string) {
    this.hydrate();
    const minZ = this.items.reduce((m, it) => Math.min(m, it.z), 0);
    this.update(id, { z: minZ - 1 });
  }

  clear() {
    this.hydrate();
    this.items = [];
    this.persist();
    this.emit();
  }

  /** Create a copy of an annotation, offset slightly so it doesn't sit exactly on the original. */
  duplicate(id: string): string | null {
    this.hydrate();
    const src = this.items.find((it) => it.id === id);
    if (!src) return null;
    const offset = 0.4; // ~tens of km at most latitudes — visible but not disruptive.
    const newItem: Annotation =
      src.kind === "stamp"
        ? { ...src, id: newId(), createdAt: Date.now(), coord: [src.coord[0] + offset, src.coord[1] + offset] }
        : {
            ...src,
            id: newId(),
            createdAt: Date.now(),
            coords: src.coords.map(([x, y]) => [x + offset, y + offset]) as [number, number][],
          };
    this.items = [...this.items, newItem];
    this.persist();
    this.emit();
    return newItem.id;
  }

  /** Toggle the visibility flag without touching any other fields. */
  setVisible(id: string, visible: boolean) {
    this.hydrate();
    this.items = this.items.map((it) =>
      it.id === id ? ({ ...it, visible } as Annotation) : it,
    );
    this.persist();
    this.emit();
  }

  /**
   * Replace the entire annotation list in a single transaction. Used by scenario
   * loading + JSON import. Emits once so subscribers don't see intermediate states.
   */
  replaceAll(items: Annotation[]) {
    this.hydrate();
    this.items = [...items];
    this.persist();
    this.emit();
  }

  /** Snapshot of the current annotations in a persistable wrapper. */
  serialize(): AnnotationsFile {
    this.hydrate();
    return { version: 1, items: this.items };
  }
}

export const annotationsStore = new AnnotationsStore();

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `a-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
