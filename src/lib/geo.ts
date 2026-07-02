/**
 * Minimal great-circle geometry helpers. Kept tiny on purpose so we don't pull in
 * turf for a couple of formulas.
 *
 * All coordinates are [lng, lat] in WGS84 degrees to match GeoJSON / MapLibre convention.
 */

const EARTH_RADIUS_KM = 6371.0088;
const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

/**
 * Great-circle distance between two lng/lat points, in kilometers.
 * Uses the haversine formula — accurate for typical map scales.
 */
export function haversineKm(a: [number, number], b: [number, number]): number {
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const lat1r = toRad(lat1);
  const lat2r = toRad(lat2);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1r) * Math.cos(lat2r);
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Initial bearing (forward azimuth) from point A to point B, in degrees [0, 360).
 * 0° = north, 90° = east, and so on.
 */
export function bearingDeg(a: [number, number], b: [number, number]): number {
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const lambda = toRad(lng2 - lng1);
  const y = Math.sin(lambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(lambda);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/** Sum pairwise great-circle segments across a chain of points. */
export function pathLengthKm(coords: [number, number][]): number {
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += haversineKm(coords[i - 1], coords[i]);
  }
  return total;
}

/** Format a km distance with a sensible unit (m under 1 km, km otherwise). */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 100) return `${km.toFixed(1)} km`;
  return `${Math.round(km).toLocaleString("en-US")} km`;
}

/** Format a bearing as a 3-digit integer with a degree sign (e.g. 087°). */
export function formatBearing(deg: number): string {
  return `${Math.round(deg).toString().padStart(3, "0")}°`;
}
