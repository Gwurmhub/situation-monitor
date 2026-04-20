/**
 * Build a world-wide graticule (lat/lon grid) as a GeoJSON FeatureCollection.
 * Classical cartographic convention: fine lines every `step` degrees, rendered
 * as a single dashed line layer.
 */
export function buildGraticule(step = 10): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = [];

  // Meridians (longitude lines)
  for (let lon = -180; lon <= 180; lon += step) {
    const coords: [number, number][] = [];
    for (let lat = -80; lat <= 80; lat += 2) {
      coords.push([lon, lat]);
    }
    features.push({
      type: "Feature",
      properties: { kind: "meridian", degree: lon },
      geometry: { type: "LineString", coordinates: coords },
    });
  }

  // Parallels (latitude lines)
  for (let lat = -80; lat <= 80; lat += step) {
    const coords: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 4) {
      coords.push([lon, lat]);
    }
    features.push({
      type: "Feature",
      properties: { kind: "parallel", degree: lat },
      geometry: { type: "LineString", coordinates: coords },
    });
  }

  return { type: "FeatureCollection", features };
}
