/**
 * A Region is a self-contained analytic theatre: a coherent set of countries
 * monitored together. Adding a new region is meant to be a data-only change —
 * create a new folder under `src/data/regions/<slug>/`, export a `Region`
 * object and the dataset, register it, done.
 */
export interface Region {
  /** URL-safe identifier. Used as the registry key. */
  id: string;
  /** Display name rendered in the brand block. */
  name: string;
  /** Where the map centers when this region is current. */
  initialView: { center: [number, number]; zoom: number };
  /** Countries (as they appear in the GeoJSON `NAME` property) that belong to this region. */
  countries: string[];
}
