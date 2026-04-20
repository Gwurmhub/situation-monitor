"use client";

import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { LayerVisibility } from "@/lib/types";
import { useMemo, useCallback, useEffect, useState } from "react";
import { getCountryData } from "@/data/countryData";
import type { MapMouseEvent } from "react-map-gl/maplibre";

interface CountryDetailLayersProps {
  country: string;
  countryColor: string;
  layers: LayerVisibility;
  showCities?: boolean;
  /** When true, labels and borders are tinted for a light Atlas basemap. */
  themeIsAtlas?: boolean;
  onSelectEntity: (entity: Record<string, unknown>) => void;
}

function contrastBorderColor(zoneColor: string, countryColor: string): string {
  const normalize = (c: string) => c.toLowerCase().replace(/\s/g, "");
  const hexToRgb = (hex: string) => {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const distance = (a: number[], b: number[]) =>
    Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  try {
    const zRgb = hexToRgb(normalize(zoneColor));
    const cRgb = hexToRgb(normalize(countryColor));
    if (distance(zRgb, cRgb) < 120) {
      const brightness = (zRgb[0] * 299 + zRgb[1] * 587 + zRgb[2] * 114) / 1000;
      return brightness > 128 ? "#1a1a1a" : "#ffffff";
    }
  } catch { /* ignore */ }
  return zoneColor;
}

const CLICKABLE_LAYERS = [
  "control-zones-fill",
  "control-zones-label",
  "military-sites-circle",
  "military-sites-glow",
  "naval-circle",
  "naval-glow",
  "conflict-events-circle",
  "rocket-targets-core",
  "rocket-targets-pulse",
  "city-circle",
];

export function CountryDetailLayers({
  country,
  countryColor,
  layers,
  showCities = true,
  themeIsAtlas = true,
  onSelectEntity,
}: CountryDetailLayersProps) {
  /* Theme-aware color palette for detail-view paint properties. */
  const cityTextColor = themeIsAtlas ? "#111827" : "#ffffff";
  const cityHaloColor = themeIsAtlas ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.85)";
  const capitalTextColor = themeIsAtlas ? "#8a5a00" : "#ffe066";
  const cityStrokeColor = themeIsAtlas ? "#1f2937" : "#ffffff";
  const provinceTextColor = themeIsAtlas ? "#1f2937" : "#f4f4f5";
  const provinceHaloColor = themeIsAtlas ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)";
  const provinceBorderColor = themeIsAtlas ? "#6b7280" : "#ffffff";
  const provinceBorderOpacity = themeIsAtlas ? 0.55 : 0.18;
  const militarySiteLabelColor = themeIsAtlas ? "#1f2937" : "#e0e0e8";
  const navalLabelColor = themeIsAtlas ? "#0b3a6b" : "#90caf9";
  const rocketLabelColor = themeIsAtlas ? "#7f1d1d" : "#fca5a5";
  const conflictLabelColor = themeIsAtlas ? "#7c2d12" : "#ffab91";
  const labelHaloDark = themeIsAtlas ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.85)";
  const { current: mapInstance } = useMap();
  const data = useMemo(() => getCountryData(country), [country]);
  const [adminData, setAdminData] = useState<GeoJSON.FeatureCollection | null>(null);

  const COUNTRY_ADMIN_FILES: Record<string, string> = {
    Iran: "iran-adm1.geojson",
    Syria: "syria-adm1.geojson",
    Iraq: "iraq-adm1.geojson",
    Yemen: "yemen-adm1.geojson",
    Lebanon: "lebanon-adm1.geojson",
    Israel: "israel-adm1.geojson",
  };

  useEffect(() => {
    const file = COUNTRY_ADMIN_FILES[country];
    if (!file) { setAdminData(null); return; }
    fetch(`/data/admin/${file}`)
      .then((r) => { if (r.ok) return r.json(); throw new Error("not found"); })
      .then((d) => setAdminData(d as GeoJSON.FeatureCollection))
      .catch(() => setAdminData(null));
  }, [country]);

  const rocketArrowheads = useMemo(() => {
    if (!data?.rocketArcs) return null;
    const features: GeoJSON.Feature[] = [];
    for (const feature of data.rocketArcs.features) {
      const coords = (feature.geometry as GeoJSON.LineString).coordinates;
      if (!coords || coords.length < 3) continue;
      const intervals = [Math.floor(coords.length * 0.5), Math.floor(coords.length * 0.8)];
      for (const idx of intervals) {
        const prev = coords[Math.max(0, idx - 1)];
        const curr = coords[idx];
        const bearing = Math.atan2(curr[0] - prev[0], curr[1] - prev[1]) * (180 / Math.PI);
        features.push({
          type: "Feature",
          properties: { bearing },
          geometry: { type: "Point", coordinates: curr },
        });
      }
    }
    return { type: "FeatureCollection" as const, features };
  }, [data]);

  const processedControlZones = useMemo(() => {
    if (!data?.controlZones) return null;
    const processed = JSON.parse(JSON.stringify(data.controlZones));
    for (const feature of processed.features) {
      if (feature.properties?.color) {
        feature.properties.borderColor = contrastBorderColor(feature.properties.color, countryColor);
      }
    }
    return processed;
  }, [data, countryColor]);

  const handleLayerClick = useCallback(
    (e: MapMouseEvent) => {
      if (!mapInstance) return;
      const map = mapInstance.getMap();
      const features = map.queryRenderedFeatures(e.point, {
        layers: CLICKABLE_LAYERS.filter((l) => {
          try { return !!map.getLayer(l); } catch { return false; }
        }),
      });
      if (features?.length) {
        const props = features[0].properties || {};
        onSelectEntity(props as Record<string, unknown>);
      }
    },
    [mapInstance, onSelectEntity]
  );

  useEffect(() => {
    if (!mapInstance) return;
    const map = mapInstance.getMap();
    map.on("click", handleLayerClick);
    return () => { map.off("click", handleLayerClick); };
  }, [mapInstance, handleLayerClick]);

  const adminLabelPoints = useMemo(() => {
    if (!adminData) return null;
    const seen = new Set<string>();
    const features: GeoJSON.Feature[] = [];
    for (const f of adminData.features) {
      const name = f.properties?.shapeName;
      if (!name || seen.has(name)) continue;
      seen.add(name);
      const geom = f.geometry;
      let ring: number[][] | null = null;
      if (geom.type === "Polygon") {
        ring = geom.coordinates[0];
      } else if (geom.type === "MultiPolygon") {
        let maxLen = 0;
        for (const poly of geom.coordinates) {
          if (poly[0].length > maxLen) { maxLen = poly[0].length; ring = poly[0]; }
        }
      }
      if (!ring || ring.length === 0) continue;
      let cx = 0, cy = 0;
      for (const pt of ring) { cx += pt[0]; cy += pt[1]; }
      cx /= ring.length; cy /= ring.length;
      features.push({
        type: "Feature",
        properties: { shapeName: name },
        geometry: { type: "Point", coordinates: [cx, cy] },
      });
    }
    return { type: "FeatureCollection" as const, features };
  }, [adminData]);

  if (!data) return null;

  return (
    <>
      {/* Hillshade topography — subtle, only at country zoom levels */}
      <Source
        id="terrain-dem"
        type="raster-dem"
        tiles={["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"]}
        tileSize={256}
        encoding="terrarium"
      >
        <Layer
          id="hillshade-layer"
          type="hillshade"
          minzoom={5}
          paint={{
            "hillshade-exaggeration": 0.15,
            "hillshade-shadow-color": "rgba(0,0,0,0.3)",
            "hillshade-highlight-color": "rgba(255,255,255,0.12)",
            "hillshade-accent-color": "rgba(50,50,50,0.2)",
            "hillshade-illumination-direction": 315,
          } as Record<string, unknown>}
        />
      </Source>

      {/* Province / Governorate Borders — hairline grey dashed */}
      {adminData && (
        <Source id="provinces" type="geojson" data={adminData}>
          <Layer
            id="province-border"
            type="line"
            paint={{
              "line-color": provinceBorderColor,
              "line-width": 0.6,
              "line-opacity": provinceBorderOpacity,
              "line-dasharray": [3, 3],
            }}
          />
        </Source>
      )}

      {/* Province labels — one per unique name, from centroid points */}
      {adminLabelPoints && (
        <Source id="province-labels-pts" type="geojson" data={adminLabelPoints}>
          <Layer
            id="province-label"
            type="symbol"
            layout={{
              "text-field": ["get", "shapeName"],
              "text-size": 11,
              "text-font": ["Noto Sans Regular"],
              "text-allow-overlap": false,
              "text-ignore-placement": false,
              "text-padding": 40,
              "text-transform": "uppercase",
              "text-letter-spacing": 0.05,
              "symbol-placement": "point",
            }}
            paint={{
              "text-color": provinceTextColor,
              "text-opacity": 0.82,
              "text-halo-color": provinceHaloColor,
              "text-halo-width": 1.5,
            }}
          />
        </Source>
      )}

      {/* Cities */}
      {showCities && data.cities && (
        <Source id="cities" type="geojson" data={data.cities}>
          <Layer
            id="city-circle"
            type="circle"
            paint={{
              "circle-radius": [
                "case",
                ["boolean", ["get", "isCapital"], false],
                7,
                ["step", ["get", "population"], 3, 200000, 4, 500000, 5, 1000000, 6],
              ],
              "circle-color": [
                "case",
                ["boolean", ["get", "isCapital"], false],
                "#ffd700",
                themeIsAtlas ? "#1f2937" : "#ffffff",
              ],
              "circle-stroke-color": cityStrokeColor,
              "circle-stroke-width": [
                "case",
                ["boolean", ["get", "isCapital"], false],
                2,
                1,
              ],
              "circle-opacity": 0.9,
            } as Record<string, unknown>}
          />
          <Layer
            id="city-label"
            type="symbol"
            layout={{
              "text-field": [
                "case",
                ["boolean", ["get", "isCapital"], false],
                ["concat", ["get", "name"], " ★"],
                ["get", "name"],
              ],
              "text-size": [
                "case",
                ["boolean", ["get", "isCapital"], false],
                14,
                ["step", ["get", "population"], 10, 500000, 11, 1000000, 12],
              ],
              "text-font": ["Noto Sans Regular"],
              "text-offset": [0, 1.2],
              "text-anchor": "top",
              "text-allow-overlap": false,
              "text-padding": 8,
            } as Record<string, unknown>}
            paint={{
              "text-color": [
                "case",
                ["boolean", ["get", "isCapital"], false],
                capitalTextColor,
                cityTextColor,
              ],
              "text-halo-color": cityHaloColor,
              "text-halo-width": 2.5,
              "text-halo-blur": 0.5,
            } as Record<string, unknown>}
          />
        </Source>
      )}

      {/* Control Zones */}
      {layers.controlZones && processedControlZones && (
        <Source id="control-zones" type="geojson" data={processedControlZones}>
          <Layer
            id="control-zones-glow"
            type="line"
            paint={{
              "line-color": ["get", "borderColor"],
              "line-width": 10,
              "line-opacity": 0.12,
              "line-blur": 4,
            }}
          />
          <Layer
            id="control-zones-fill"
            type="fill"
            paint={{
              "fill-color": ["get", "color"],
              "fill-opacity": [
                "case",
                ["==", ["get", "status"], "contested"],
                0.2,
                0.3,
              ],
            } as Record<string, unknown>}
          />
          <Layer
            id="control-zones-border"
            type="line"
            paint={{
              "line-color": ["get", "borderColor"],
              "line-width": 2.5,
              "line-opacity": 0.9,
              "line-dasharray": [3, 2],
            }}
          />
          <Layer
            id="control-zones-label"
            type="symbol"
            layout={{
              "icon-image": ["coalesce", ["get", "factionId"], "barracks"],
              "icon-size": 0.72,
              "icon-allow-overlap": false,
              "icon-anchor": "center",
              "icon-padding": 4,
              "text-field": ["concat", ["get", "shortName"], "\n", ["get", "name"]],
              "text-size": 12,
              "text-font": ["Noto Sans Bold"],
              "text-allow-overlap": false,
              "text-line-height": 1.25,
              "text-offset": [0, 1.35],
              "text-anchor": "top",
              "text-optional": false,
              "icon-optional": true,
            } as Record<string, unknown>}
            paint={{
              /* Hezbollah's yellow zone color is too light for dark-text-on-light;
                 force near-white text with a dark halo just for that faction. */
              "text-color": [
                "case",
                ["==", ["get", "factionId"], "hezbollah"],
                "#f8fafc",
                ["get", "borderColor"],
              ],
              "text-opacity": 0.95,
              "text-halo-color": [
                "case",
                ["==", ["get", "factionId"], "hezbollah"],
                "#1f2937",
                themeIsAtlas ? "rgba(255,255,255,0.9)" : "#000000",
              ],
              "text-halo-width": [
                "case",
                ["==", ["get", "factionId"], "hezbollah"],
                1.8,
                1.5,
              ],
            } as Record<string, unknown>}
          />
        </Source>
      )}

      {/* Military Sites - barracks icon */}
      {layers.militarySites && data.militarySites && (
        <Source id="military-sites" type="geojson" data={data.militarySites}>
          <Layer
            id="military-sites-glow"
            type="circle"
            paint={{
              "circle-radius": 14,
              "circle-color": ["get", "color"],
              "circle-opacity": 0.08,
              "circle-blur": 1,
            }}
          />
          <Layer
            id="military-sites-circle"
            type="symbol"
            layout={{
              "icon-image": "barracks",
              "icon-size": 0.85,
              "icon-allow-overlap": true,
            }}
          />
          <Layer
            id="military-sites-label"
            type="symbol"
            layout={{
              "text-field": ["get", "name"],
              "text-size": 11,
              "text-font": ["Noto Sans Regular"],
              "text-offset": [0, 1.6],
              "text-anchor": "top",
              "text-allow-overlap": false,
            }}
            paint={{
              "text-color": militarySiteLabelColor,
              "text-halo-color": labelHaloDark,
              "text-halo-width": 1.5,
            }}
          />
        </Source>
      )}

      {/* Naval Positions - anchor icon */}
      {layers.navalPositions && data.navalPositions && (
        <Source id="naval-positions" type="geojson" data={data.navalPositions}>
          <Layer
            id="naval-glow"
            type="circle"
            paint={{
              "circle-radius": 18,
              "circle-color": "#1565c0",
              "circle-opacity": 0.12,
              "circle-blur": 1,
            }}
          />
          <Layer
            id="naval-circle"
            type="symbol"
            layout={{
              "icon-image": "anchor",
              "icon-size": 1.0,
              "icon-allow-overlap": true,
            }}
          />
          <Layer
            id="naval-label"
            type="symbol"
            layout={{
              "text-field": ["get", "name"],
              "text-size": 12,
              "text-font": ["Noto Sans Regular"],
              "text-offset": [0, 2.0],
              "text-anchor": "top",
              "text-allow-overlap": false,
            }}
            paint={{
              "text-color": navalLabelColor,
              "text-halo-color": labelHaloDark,
              "text-halo-width": 2,
            }}
          />
        </Source>
      )}

      {/* Rocket Attack Arcs - RED bendy arrows */}
      {layers.rocketAttacks && data.rocketArcs && (
        <Source id="rocket-arcs" type="geojson" data={data.rocketArcs}>
          <Layer
            id="rocket-arcs-glow"
            type="line"
            paint={{
              "line-color": "#cc0000",
              "line-width": 8,
              "line-opacity": 0.15,
              "line-blur": 4,
            }}
          />
          <Layer
            id="rocket-arcs-line"
            type="line"
            paint={{
              "line-color": "#ee0000",
              "line-width": 2.5,
              "line-opacity": 0.85,
            }}
          />
        </Source>
      )}
      {layers.rocketAttacks && rocketArrowheads && (
        <Source id="rocket-arrowheads" type="geojson" data={rocketArrowheads}>
          <Layer
            id="rocket-arrowhead-symbol"
            type="symbol"
            layout={{
              "icon-image": "rocket-arrow",
              "icon-size": 0.7,
              "icon-rotate": ["get", "bearing"],
              "icon-rotation-alignment": "map",
              "icon-allow-overlap": true,
            }}
          />
        </Source>
      )}

      {layers.rocketAttacks && data.rocketTargets && (
        <Source id="rocket-targets" type="geojson" data={data.rocketTargets}>
          <Layer
            id="rocket-targets-pulse"
            type="circle"
            paint={{
              "circle-radius": 18,
              "circle-color": "#ee0000",
              "circle-opacity": 0.1,
              "circle-stroke-width": 0,
            }}
          />
          <Layer
            id="rocket-targets-core"
            type="symbol"
            layout={{
              "icon-image": "rocket",
              "icon-size": 0.9,
              "icon-allow-overlap": true,
            }}
          />
          <Layer
            id="rocket-targets-label"
            type="symbol"
            layout={{
              "text-field": ["get", "name"],
              "text-size": 11,
              "text-font": ["Noto Sans Regular"],
              "text-offset": [0, 2.0],
              "text-anchor": "top",
            }}
            paint={{
              "text-color": rocketLabelColor,
              "text-halo-color": labelHaloDark,
              "text-halo-width": 2,
            }}
          />
        </Source>
      )}

      {/* Conflict Events */}
      {layers.conflictEvents && data.conflictEvents && (
        <Source id="conflict-events" type="geojson" data={data.conflictEvents}>
          <Layer
            id="conflict-events-glow"
            type="circle"
            paint={{
              "circle-radius": 16,
              "circle-color": "#ff6b35",
              "circle-opacity": 0.12,
              "circle-blur": 1,
            }}
          />
          <Layer
            id="conflict-events-circle"
            type="circle"
            paint={{
              "circle-radius": 8,
              "circle-color": "#ff6b35",
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 1.5,
              "circle-opacity": 0.9,
            }}
          />
          <Layer
            id="conflict-events-label"
            type="symbol"
            layout={{
              "text-field": ["get", "summary"],
              "text-size": 10,
              "text-font": ["Noto Sans Regular"],
              "text-offset": [0, 1.5],
              "text-anchor": "top",
              "text-max-width": 14,
              "text-allow-overlap": false,
            }}
            paint={{
              "text-color": conflictLabelColor,
              "text-halo-color": labelHaloDark,
              "text-halo-width": 1.5,
            }}
          />
        </Source>
      )}
    </>
  );
}
