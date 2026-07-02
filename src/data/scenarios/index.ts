import hormuz from "./strait-of-hormuz-2024.json";
import redSea from "./red-sea-escalation.json";
import type { Scenario } from "@/types/scenarios";

/**
 * Curated preset scenarios. Add new JSON files to this folder and import them here
 * to surface them in the Scenarios dropdown.
 */
export const PRESET_SCENARIOS: Scenario[] = [
  hormuz as Scenario,
  redSea as Scenario,
];
