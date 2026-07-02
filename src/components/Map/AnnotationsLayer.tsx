"use client";

import { useEffect, useMemo, useState } from "react";
import { Source, Layer } from "react-map-gl/maplibre";
import type { Map as MapLibreMap } from "maplibre-gl";
import { annotationsStore } from "@/lib/annotationsStore";
import { STAMP_KINDS, type Annotation } from "@/types/annotations";

interface Props {
  map: MapLibreMap | null;
  /**
   * Optional live preview — the in-progress line/polygon the user is currently drawing.
   * Rendered on top of stored annotations with a slightly different style so the user
   * can see the shape snap into place as they click.
   */
  draftFeature?: GeoJSON.Feature | null;
}

/** Layer ids exposed so the placement machine can grab clicks on them. */
export const ANNOTATION_LAYER_IDS = {
  fill: "ann-fill",
  strokeSolid: "ann-stroke-solid",
  strokeDashed: "ann-stroke-dashed",
  stampIcon: "ann-stamp-icon",
  stampLabel: "ann-stamp-label",
  territoryLabel: "ann-territory-label",
} as const;

export const ANNOTATION_CLICKABLE_LAYERS: string[] = [
  ANNOTATION_LAYER_IDS.fill,
  ANNOTATION_LAYER_IDS.strokeSolid,
  ANNOTATION_LAYER_IDS.strokeDashed,
  ANNOTATION_LAYER_IDS.stampIcon,
];

/** Flatten an annotation list into a single FeatureCollection suitable for a GeoJSON source. */
export function buildAnnotationsFeatureCollection(items: Annotation[]): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = [];

  // MapLibre renders features in source order; we sort by `z` here so that
  // bringToFront/sendToBack still works visually after we removed the
  // unsupported `*-sort-key` paint properties.
  const ordered = [...items].sort((a, b) => a.z - b.z);

  for (const a of ordered) {
    // Hidden annotations are omitted entirely — cheaper than filtering per-layer,
    // and prevents them from responding to map clicks.
    if (a.visible === false) continue;

    if (a.kind === "stamp") {
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: a.coord },
        properties: {
          id: a.id,
          kind: "stamp",
          stamp: a.stamp,
          rotation: a.rotation,
          scale: a.scale ?? 1,
          z: a.z,
          label: a.label ?? "",
        },
      });
    } else if (a.kind === "line") {
      features.push({
        type: "Feature",
        geometry: { type: "LineString", coordinates: a.coords },
        properties: {
          id: a.id,
          kind: "line",
          strokeColor: a.color,
          strokeStyle: a.style,
          widthMul: a.width ?? 1,
          z: a.z,
        },
      });
    } else {
      // territory → closed polygon. We also emit a separate centroid point for the label.
      const ring = a.coords.length >= 3 ? [[...a.coords, a.coords[0]]] : [];
      if (ring.length) {
        features.push({
          type: "Feature",
          geometry: { type: "Polygon", coordinates: ring },
          properties: {
            id: a.id,
            kind: "territory",
            fillColor: a.fillColor,
            strokeColor: a.borderColor,
            strokeStyle: a.borderStyle,
            fillOpacity: a.fillOpacity ?? 0.28,
            name: a.name,
            z: a.z,
          },
        });
        const cx = a.coords.reduce((s, c) => s + c[0], 0) / a.coords.length;
        const cy = a.coords.reduce((s, c) => s + c[1], 0) / a.coords.length;
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [cx, cy] },
          properties: {
            id: a.id,
            kind: "territory-label",
            name: a.name,
            z: a.z,
          },
        });
      }
    }
  }

  return { type: "FeatureCollection", features };
}

/**
 * Renders stored annotations + an optional in-progress draft shape. The draft is a
 * separate (non-interactive) source so clicks on it don't select a real annotation.
 */
export function AnnotationsLayer({ map, draftFeature }: Props) {
  const [items, setItems] = useState<Annotation[]>([]);

  useEffect(() => annotationsStore.subscribe(setItems), []);

  // Load stamp images once the map style is ready.
  useEffect(() => {
    if (!map) return;
    const loadStamps = () => {
      for (const kind of STAMP_KINDS) {
        const name = `stamp-${kind}`;
        if (map.hasImage(name)) continue;
        const img = new Image(64, 64);
        img.onload = () => {
          if (!map.hasImage(name)) {
            try {
              map.addImage(name, img);
            } catch {
              /* duplicate image added by a racing load — ignore */
            }
          }
        };
        img.onerror = () => {
          /* missing asset — skip */
        };
        img.src = `/icons/stamps/${kind}.svg`;
      }
    };
    if (map.isStyleLoaded()) loadStamps();
    else map.once("styledata", loadStamps);
  }, [map]);

  const geojson = useMemo(() => buildAnnotationsFeatureCollection(items), [items]);

  const draftCollection = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: "FeatureCollection",
    features: draftFeature ? [draftFeature] : [],
  }), [draftFeature]);

  return (
    <>
      <Source id="annotations" type="geojson" data={geojson}>
        <Layer
          id={ANNOTATION_LAYER_IDS.fill}
          type="fill"
          filter={["==", ["get", "kind"], "territory"]}
          paint={{
            "fill-color": ["get", "fillColor"],
            "fill-opacity": ["get", "fillOpacity"],
          } as Record<string, unknown>}
        />
        <Layer
          id={ANNOTATION_LAYER_IDS.strokeSolid}
          type="line"
          filter={[
            "all",
            ["in", ["get", "kind"], ["literal", ["line", "territory"]]],
            ["==", ["get", "strokeStyle"], "solid"],
          ]}
          paint={{
            "line-color": ["get", "strokeColor"],
            "line-width": [
              "*",
              ["case", ["==", ["get", "kind"], "territory"], 2.4, 3],
              ["coalesce", ["get", "widthMul"], 1],
            ],
          } as Record<string, unknown>}
        />
        <Layer
          id={ANNOTATION_LAYER_IDS.strokeDashed}
          type="line"
          filter={[
            "all",
            ["in", ["get", "kind"], ["literal", ["line", "territory"]]],
            ["==", ["get", "strokeStyle"], "dashed"],
          ]}
          paint={{
            "line-color": ["get", "strokeColor"],
            "line-width": [
              "*",
              ["case", ["==", ["get", "kind"], "territory"], 2.4, 3],
              ["coalesce", ["get", "widthMul"], 1],
            ],
            "line-dasharray": [2.5, 2.5],
          } as Record<string, unknown>}
        />
        <Layer
          id={ANNOTATION_LAYER_IDS.stampIcon}
          type="symbol"
          filter={["==", ["get", "kind"], "stamp"]}
          layout={{
            "icon-image": ["concat", "stamp-", ["get", "stamp"]],
            // MapLibre requires `zoom` references to be the top-level argument
            // of `interpolate`/`step`. The per-feature `scale` multiplier is
            // therefore baked into each stop value rather than wrapped around
            // the whole expression.
            "icon-size": [
              "interpolate", ["linear"], ["zoom"],
              2,  ["*", 0.45, ["coalesce", ["get", "scale"], 1]],
              5,  ["*", 0.60, ["coalesce", ["get", "scale"], 1]],
              8,  ["*", 0.75, ["coalesce", ["get", "scale"], 1]],
              12, ["*", 0.85, ["coalesce", ["get", "scale"], 1]],
            ],
            "icon-rotate": ["get", "rotation"],
            "icon-rotation-alignment": "map",
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
            "symbol-sort-key": ["get", "z"],
          } as Record<string, unknown>}
        />
        <Layer
          id={ANNOTATION_LAYER_IDS.stampLabel}
          type="symbol"
          filter={[
            "all",
            ["==", ["get", "kind"], "stamp"],
            ["!=", ["get", "label"], ""],
          ]}
          layout={{
            "text-field": ["get", "label"],
            "text-size": 11,
            "text-font": ["Noto Sans Regular"],
            "text-anchor": "top",
            "text-offset": [0, 1.6],
            "text-allow-overlap": false,
            "text-optional": true,
          } as Record<string, unknown>}
          paint={{
            "text-color": "#0f172a",
            "text-halo-color": "#f8fafc",
            "text-halo-width": 1.4,
          } as Record<string, unknown>}
        />
        <Layer
          id={ANNOTATION_LAYER_IDS.territoryLabel}
          type="symbol"
          filter={["==", ["get", "kind"], "territory-label"]}
          layout={{
            "text-field": ["get", "name"],
            "text-size": 13,
            "text-font": ["Noto Sans Regular"],
            "text-transform": "uppercase",
            "text-letter-spacing": 0.08,
            "text-anchor": "center",
          } as Record<string, unknown>}
          paint={{
            "text-color": "#111827",
            "text-halo-color": "#f8fafc",
            "text-halo-width": 1.6,
          } as Record<string, unknown>}
        />
      </Source>

      <Source id="annotations-draft" type="geojson" data={draftCollection}>
        <Layer
          id="ann-draft-line"
          type="line"
          filter={["==", ["geometry-type"], "LineString"]}
          paint={{
            "line-color": "#d97706",
            "line-width": 2.5,
            "line-dasharray": [2, 2],
            "line-opacity": 0.85,
          } as Record<string, unknown>}
        />
        <Layer
          id="ann-draft-fill"
          type="fill"
          filter={["==", ["geometry-type"], "Polygon"]}
          paint={{
            "fill-color": "#d97706",
            "fill-opacity": 0.15,
          } as Record<string, unknown>}
        />
        <Layer
          id="ann-draft-outline"
          type="line"
          filter={["==", ["geometry-type"], "Polygon"]}
          paint={{
            "line-color": "#d97706",
            "line-width": 2,
            "line-dasharray": [2, 2],
          } as Record<string, unknown>}
        />
      </Source>
    </>
  );
}
