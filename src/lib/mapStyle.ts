import type { StyleSpecification } from "maplibre-gl";

const GLYPHS = "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf";

/**
 * Atlas — default theme. Modern analytical cartography:
 * off-white land, slate-blue ocean, low-saturation country fills,
 * subtle graticule added as a GeoJSON layer at runtime.
 */
export const ATLAS_STYLE: StyleSpecification = {
  version: 8,
  name: "Situation Monitor Atlas",
  sources: {
    "ocean": {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [[
            [-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85],
          ]],
        },
      },
    },
    "atlas-labels": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      attribution: "&copy; CARTO &copy; OSM contributors",
    },
  },
  layers: [
    {
      id: "background",
      type: "background",
      paint: { "background-color": "#e7ecf1" },
    },
    {
      id: "ocean-fill",
      type: "fill",
      source: "ocean",
      paint: {
        "fill-color": "#c3d2e3",
        "fill-opacity": 1,
      },
    },
    {
      id: "carto-tiles",
      type: "raster",
      source: "atlas-labels",
      minzoom: 4,
      paint: { "raster-opacity": 0 },
    },
    {
      id: "carto-labels",
      type: "raster",
      source: "atlas-labels",
      minzoom: 4,
      paint: { "raster-opacity": 0 },
    },
  ],
  glyphs: GLYPHS,
};

/**
 * Satellite — secondary theme. Esri world imagery with minimal labels.
 */
export const SATELLITE_STYLE: StyleSpecification = {
  version: 8,
  name: "Satellite",
  sources: {
    "satellite-tiles": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      attribution: "&copy; Esri",
    },
    "atlas-labels": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
    },
  },
  layers: [
    { id: "background", type: "background", paint: { "background-color": "#0a0a0a" } },
    { id: "carto-tiles", type: "raster", source: "satellite-tiles", paint: { "raster-opacity": 0.9 } },
    { id: "carto-labels", type: "raster", source: "atlas-labels", minzoom: 4, paint: { "raster-opacity": 0 } },
  ],
  glyphs: GLYPHS,
};

export type CountryColors = Record<string, { color: string; hoverColor: string }>;

/**
 * Atlas palette — modern analytical cartography. Low-saturation, high-differentiation,
 * designed to work on an off-white canvas without overwhelming pastel-era labels.
 */
export const ATLAS_ACTIVE_COUNTRIES: CountryColors = {
  Iran:    { color: "#c2a97a", hoverColor: "#b29866" },
  Syria:   { color: "#b38a9a", hoverColor: "#a47888" },
  Iraq:    { color: "#a9b89e", hoverColor: "#95a78a" },
  Yemen:   { color: "#c09088", hoverColor: "#b17d75" },
  Lebanon: { color: "#a8b7c9", hoverColor: "#93a4b8" },
  Israel:  { color: "#c8b387", hoverColor: "#b9a373" },
};

/**
 * Satellite palette — slightly punchier, still muted, meant for a dark imagery base.
 */
export const SATELLITE_ACTIVE_COUNTRIES: CountryColors = {
  Iran:    { color: "#e0c088", hoverColor: "#f0d49a" },
  Syria:   { color: "#d097a8", hoverColor: "#e4abbc" },
  Iraq:    { color: "#b8ca9c", hoverColor: "#cbdab0" },
  Yemen:   { color: "#d49688", hoverColor: "#e6a99b" },
  Lebanon: { color: "#a7bdd6", hoverColor: "#bed2e6" },
  Israel:  { color: "#e6c584", hoverColor: "#f4d498" },
};

/** Non-active countries in Atlas theme — soft neutral land. */
export const ATLAS_INACTIVE_COLOR = "#d6dce2";
/** Non-active countries on Satellite theme — low-opacity dim overlay. */
export const SATELLITE_INACTIVE_COLOR = "#1a1a22";

export const COUNTRY_BBOXES: Record<string, [[number, number], [number, number]]> = {
  Iran: [[44.0, 25.0], [63.5, 39.8]],
  Syria: [[35.5, 32.3], [42.4, 37.3]],
  Iraq: [[38.8, 29.0], [48.6, 37.4]],
  Yemen: [[41.8, 12.0], [54.5, 19.0]],
  Lebanon: [[35.1, 33.0], [36.7, 34.7]],
  Israel: [[34.2, 29.4], [35.9, 33.3]],
};

export const INITIAL_VIEW = {
  longitude: 30,
  latitude: 25,
  zoom: 2.2,
  pitch: 0,
  bearing: 0,
};
