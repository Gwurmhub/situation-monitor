/**
 * Namespaced re-exports of Middle East country palette + bounding boxes.
 *
 * The canonical values currently live in `@/lib/mapStyle` (alongside the map
 * style specs). Keeping the shim here means region-scoped consumers (the
 * context hooks, country dossier, etc.) go through `@/data/regions/...` while
 * the map style and legacy imports continue to work unchanged.
 */
export {
  ATLAS_ACTIVE_COUNTRIES,
  SATELLITE_ACTIVE_COUNTRIES,
  COUNTRY_BBOXES,
  type CountryColors,
} from "@/lib/mapStyle";

// ACTIVE_COUNTRIES is a semantic alias for the Atlas palette keys — the list
// of countries the region actually monitors, in the shape consumers expect.
import { ATLAS_ACTIVE_COUNTRIES } from "@/lib/mapStyle";
export const ACTIVE_COUNTRIES: string[] = Object.keys(ATLAS_ACTIVE_COUNTRIES);
