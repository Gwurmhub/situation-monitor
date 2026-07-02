"use client";

import { Source, Layer } from "react-map-gl/maplibre";

interface MeasureLayerProps {
  /** Committed points the user has clicked. */
  points: [number, number][];
  /** Live cursor position while the measure tool is armed, for elastic preview. */
  hover: [number, number] | null;
}

/**
 * Ephemeral map layer that renders the Measure tool's current polyline + vertex dots.
 * Doesn't persist anything — state is entirely in the parent.
 *
 * Uses its own source ("measure") so clicks on measure vertices don't accidentally
 * hit-test against annotations.
 */
export function MeasureLayer({ points, hover }: MeasureLayerProps) {
  const livePoints =
    hover && points.length > 0 ? [...points, hover] : [...points];

  const lineGeoJSON: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features:
      livePoints.length >= 2
        ? [
            {
              type: "Feature",
              geometry: { type: "LineString", coordinates: livePoints },
              properties: {},
            },
          ]
        : [],
  };

  const pointGeoJSON: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features: points.map((c, i) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: c },
      properties: { order: i },
    })),
  };

  return (
    <>
      <Source id="measure-line" type="geojson" data={lineGeoJSON}>
        <Layer
          id="measure-line-layer"
          type="line"
          paint={{
            "line-color": "#d97706",
            "line-width": 2,
            "line-dasharray": [1.5, 1.5],
            "line-opacity": 0.9,
          } as Record<string, unknown>}
        />
      </Source>
      <Source id="measure-points" type="geojson" data={pointGeoJSON}>
        <Layer
          id="measure-points-halo"
          type="circle"
          paint={{
            "circle-radius": 8,
            "circle-color": "#d97706",
            "circle-opacity": 0.18,
          } as Record<string, unknown>}
        />
        <Layer
          id="measure-points-dot"
          type="circle"
          paint={{
            "circle-radius": 3.5,
            "circle-color": "#d97706",
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 1.5,
          } as Record<string, unknown>}
        />
      </Source>
    </>
  );
}
