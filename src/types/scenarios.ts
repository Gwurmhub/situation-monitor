import type { Annotation } from "@/types/annotations";

/**
 * A saved map state — enough to recreate the view, annotations, and optionally
 * seed a news filter. Scenarios are just data; loading one swaps the entire
 * annotations store in a single transaction.
 */
export interface Scenario {
  id: string;
  name: string;
  description: string;
  view: { center: [number, number]; zoom: number };
  annotations: Annotation[];
  /** Optional news search query to apply when loading this scenario. */
  newsQuery?: string;
}

/** File format used by Export / Import. Versioned so we can migrate later if needed. */
export interface ScenarioFile {
  version: 1;
  /** "scenario" distinguishes these exports from the raw annotations store file. */
  kind: "scenario";
  exportedAt: string; // ISO timestamp
  scenario: Scenario;
}
