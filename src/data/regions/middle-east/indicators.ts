/**
 * Namespaced re-export of the Middle East indicators dataset.
 *
 * Canonical values still live at `src/data/indicators.ts`; this shim exists so
 * region-aware consumers (context hooks, dossier) import through the
 * `@/data/regions/middle-east/...` namespace and a future region switch is a
 * file swap rather than a codebase-wide rename.
 */
export * from "@/data/indicators";
