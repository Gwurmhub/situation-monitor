import type { Region } from "@/types/regions";
import { INITIAL_VIEW } from "@/lib/mapStyle";

/**
 * Middle East is the only region currently active. Its countries match the
 * ACTIVE_COUNTRIES keys used by the map-style palettes; if you add a country
 * here, add it to ATLAS_ACTIVE_COUNTRIES / SATELLITE_ACTIVE_COUNTRIES and
 * COUNTRY_BBOXES in `src/lib/mapStyle.ts` as well.
 */
export const middleEast: Region = {
  id: "middle-east",
  name: "Middle East",
  initialView: {
    center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
    zoom: INITIAL_VIEW.zoom,
  },
  countries: ["Iran", "Syria", "Iraq", "Yemen", "Lebanon", "Israel"],
};
