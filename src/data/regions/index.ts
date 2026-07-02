import { middleEast } from "./middle-east/meta";

/**
 * Registry of all regions known to the app. Adding a new region here + its
 * data directory is the supported (and only) way to expand coverage.
 */
export const REGIONS = {
  "middle-east": middleEast,
} as const;

export type RegionId = keyof typeof REGIONS;

/** The default region the app boots into. */
export const DEFAULT_REGION_ID: RegionId = "middle-east";
