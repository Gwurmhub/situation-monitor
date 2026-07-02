"use client";

/**
 * Region context. Exposes the currently-active analytic region and narrow,
 * typed hooks to read its data. Every surface that would have reached into a
 * hardcoded dataset (indicators, factions, scenarios, countries) should go
 * through these hooks so that adding a new region is purely a data-layer
 * change.
 *
 * Current implementation always resolves to `middle-east`. A future step
 * plugs in a picker that calls `setCurrentRegion`.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Region } from "@/types/regions";
import { REGIONS, DEFAULT_REGION_ID, type RegionId } from "@/data/regions";
import {
  ACTIVE_COUNTRIES,
  ATLAS_ACTIVE_COUNTRIES,
  SATELLITE_ACTIVE_COUNTRIES,
  COUNTRY_BBOXES,
} from "@/data/regions/middle-east/countries";
import {
  COUNTRY_INDICATORS,
  type CountryIW,
} from "@/data/regions/middle-east/indicators";
import {
  factionIntel,
  type FactionIntel,
} from "@/data/regions/middle-east/factions";
import { PRESET_SCENARIOS } from "@/data/regions/middle-east/scenarios";
import type { Scenario } from "@/types/scenarios";
import {
  COUNTRY_PROFILES,
  type CountryProfile,
} from "@/data/regions/middle-east/profiles";
import {
  MIDDLE_EAST_STORYLINES,
  storylinesForCountry,
  getStoryline,
} from "@/data/regions/middle-east/storylines";
import type { Storyline } from "@/types/storylines";

interface RegionContextValue {
  currentRegion: Region;
  currentRegionId: RegionId;
  setCurrentRegion: (id: RegionId) => void;
}

const RegionContext = createContext<RegionContextValue | null>(null);

export function RegionProvider({ children }: { children: ReactNode }) {
  const [currentRegionId, setIdState] = useState<RegionId>(DEFAULT_REGION_ID);
  const setCurrentRegion = useCallback((id: RegionId) => setIdState(id), []);

  const value = useMemo<RegionContextValue>(
    () => ({
      currentRegion: REGIONS[currentRegionId],
      currentRegionId,
      setCurrentRegion,
    }),
    [currentRegionId, setCurrentRegion],
  );

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

export function useRegion(): RegionContextValue {
  const ctx = useContext(RegionContext);
  if (!ctx) {
    // Graceful default for code that might render outside the provider in tests.
    return {
      currentRegion: REGIONS[DEFAULT_REGION_ID],
      currentRegionId: DEFAULT_REGION_ID,
      setCurrentRegion: () => {},
    };
  }
  return ctx;
}

/**
 * Indicator rows for the active region. In the current single-region state the
 * dataset is fixed; when a second region ships this becomes a dispatch keyed
 * on `currentRegionId`.
 */
export function useRegionIndicators(): CountryIW[] {
  // Intentionally stable: COUNTRY_INDICATORS is a module constant.
  return COUNTRY_INDICATORS;
}

export interface RegionCountries {
  /** Country names (NAME field) monitored by this region. */
  names: string[];
  /** Atlas-theme color palette keyed by country name. */
  atlasPalette: typeof ATLAS_ACTIVE_COUNTRIES;
  /** Satellite-theme color palette keyed by country name. */
  satellitePalette: typeof SATELLITE_ACTIVE_COUNTRIES;
  /** Fit-bounds rectangles keyed by country name. */
  bboxes: typeof COUNTRY_BBOXES;
}

export function useRegionCountries(): RegionCountries {
  return {
    names: ACTIVE_COUNTRIES,
    atlasPalette: ATLAS_ACTIVE_COUNTRIES,
    satellitePalette: SATELLITE_ACTIVE_COUNTRIES,
    bboxes: COUNTRY_BBOXES,
  };
}

export function useRegionFactions(): FactionIntel[] {
  return factionIntel;
}

export function useRegionScenarios(): Scenario[] {
  return PRESET_SCENARIOS;
}

export function useRegionProfiles(): CountryProfile[] {
  return COUNTRY_PROFILES;
}

export function useRegionStorylines(): Storyline[] {
  return MIDDLE_EAST_STORYLINES;
}

export function useStorylinesForCountry(country: string): Storyline[] {
  return useMemo(() => storylinesForCountry(country), [country]);
}

export function useStoryline(id: string | null | undefined): Storyline | null {
  return useMemo(() => (id ? getStoryline(id) : null), [id]);
}
