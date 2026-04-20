import type { FeatureCollection, Feature, Geometry } from "geojson";

interface CountryData {
  controlZones: FeatureCollection | null;
  militarySites: FeatureCollection | null;
  navalPositions: FeatureCollection | null;
  conflictEvents: FeatureCollection | null;
  rocketArcs: FeatureCollection | null;
  rocketTargets: FeatureCollection | null;
  cities: FeatureCollection | null;
  provinces: FeatureCollection | null;
}

function fc(features: Feature<Geometry>[]): FeatureCollection {
  return { type: "FeatureCollection", features };
}

function chaikinSmooth(ring: number[][], iterations = 2): number[][] {
  let pts = ring;
  for (let i = 0; i < iterations; i++) {
    const next: number[][] = [];
    for (let j = 0; j < pts.length - 1; j++) {
      const p0 = pts[j];
      const p1 = pts[j + 1];
      next.push(
        [0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]],
        [0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]],
      );
    }
    next.push(next[0]);
    pts = next;
  }
  return pts;
}

function zone(
  name: string,
  shortName: string,
  color: string,
  coords: number[][][],
  status: "controlled" | "contested" = "controlled",
  factionId?: string,
): Feature<Geometry> {
  const properties: Record<string, unknown> = { name, shortName, color, status };
  if (factionId) properties.factionId = factionId;
  return {
    type: "Feature",
    properties,
    geometry: { type: "Polygon", coordinates: coords },
  };
}

function smoothZone(
  name: string,
  shortName: string,
  color: string,
  controlPoints: number[][],
  status: "controlled" | "contested" = "controlled",
  iterations = 2,
  factionId?: string,
): Feature<Geometry> {
  const pts = [...controlPoints];
  if (pts[0][0] !== pts[pts.length - 1][0] || pts[0][1] !== pts[pts.length - 1][1]) {
    pts.push([...pts[0]]);
  }
  return zone(name, shortName, color, [chaikinSmooth(pts, iterations)], status, factionId);
}

function point(
  name: string,
  color: string,
  coords: [number, number],
  props: Record<string, unknown> = {}
): Feature<Geometry> {
  return {
    type: "Feature",
    properties: { name, color, ...props },
    geometry: { type: "Point", coordinates: coords },
  };
}

function city(
  name: string,
  coords: [number, number],
  population: number,
  isCapital = false,
): Feature<Geometry> {
  return {
    type: "Feature",
    properties: { name, population, isCapital, popLabel: population > 1000000 ? `${(population / 1000000).toFixed(1)}M` : `${Math.round(population / 1000)}K` },
    geometry: { type: "Point", coordinates: coords },
  };
}

function provinceBorder(
  name: string,
  coords: number[][]
): Feature<Geometry> {
  return {
    type: "Feature",
    properties: { name },
    geometry: { type: "LineString", coordinates: coords },
  };
}

function arc(
  origin: [number, number],
  target: [number, number],
  color: string,
  props: Record<string, unknown> = {}
): Feature<Geometry> {
  const midLng = (origin[0] + target[0]) / 2;
  const midLat = (origin[1] + target[1]) / 2 + 1.5;
  const points: number[][] = [];
  for (let t = 0; t <= 1; t += 0.05) {
    const lng =
      (1 - t) * (1 - t) * origin[0] +
      2 * (1 - t) * t * midLng +
      t * t * target[0];
    const lat =
      (1 - t) * (1 - t) * origin[1] +
      2 * (1 - t) * t * midLat +
      t * t * target[1];
    points.push([lng, lat]);
  }
  return {
    type: "Feature",
    properties: { color, ...props },
    geometry: { type: "LineString", coordinates: points },
  };
}

// ==================== IRAN ====================
function getIranData(): CountryData {
  return {
    controlZones: fc([
      smoothZone("IRGC - Western Command", "IRGC", "#b71c1c", [
        [44.8, 38.4], [45.4, 38.6], [46.2, 38.3], [46.8, 37.5], [47.2, 36.8],
        [47.5, 36.0], [47.6, 35.4], [47.1, 34.8], [46.3, 34.2], [45.5, 34.3],
        [45.0, 34.8], [44.6, 35.5], [44.5, 36.4], [44.6, 37.2], [44.7, 37.8],
      ], "controlled", 2, "irgc"),
      smoothZone("IRGC - Naval (Strait of Hormuz)", "IRGC Navy", "#b71c1c", [
        [54.2, 27.6], [55.0, 27.8], [56.0, 27.5], [56.8, 27.0], [57.0, 26.3],
        [56.8, 25.6], [56.2, 25.1], [55.3, 25.0], [54.5, 25.4], [54.1, 26.0],
        [54.0, 26.8],
      ], "controlled", 2, "irgc"),
      smoothZone("IRGC - Kharg Island", "IRGC", "#b71c1c", [
        [50.20, 29.30], [50.32, 29.32], [50.40, 29.28], [50.38, 29.20],
        [50.28, 29.18], [50.20, 29.22],
      ], "controlled", 1, "irgc"),
      smoothZone("Kurdish Region (PJAK activity)", "Kurdish", "#f9a825", [
        [45.3, 36.6], [45.9, 36.8], [46.5, 36.6], [47.0, 36.1], [47.1, 35.5],
        [46.8, 35.0], [46.2, 34.6], [45.5, 34.5], [45.0, 35.0], [44.9, 35.6],
        [45.0, 36.2],
      ], "contested", 2, "kurdish"),
      smoothZone("Sistan-Baluchestan (Jaish al-Adl)", "Jaish al-Adl", "#2d2d2d", [
        [58.6, 28.4], [59.5, 28.8], [60.5, 28.6], [61.3, 28.0], [61.6, 27.1],
        [61.4, 26.2], [60.8, 25.5], [60.0, 25.2], [59.2, 25.4], [58.6, 26.0],
        [58.4, 27.0],
      ], "contested", 2, "jaish-adl"),
    ]),
    militarySites: fc([
      point("Kharg Island Oil Terminal", "#b71c1c", [50.33, 29.26], { type: "naval_port", faction: "IRGC" }),
      point("Bandar Abbas Naval Base", "#b71c1c", [56.27, 27.18], { type: "naval_port", faction: "IRGC Navy" }),
      point("Bushehr Nuclear Plant", "#1b5e20", [50.88, 28.83], { type: "base", faction: "Artesh" }),
      point("Isfahan Uranium Facility", "#b71c1c", [51.65, 32.65], { type: "base", faction: "IRGC" }),
      point("Natanz Enrichment Site", "#b71c1c", [51.72, 33.72], { type: "base", faction: "IRGC" }),
      point("Fordow Nuclear Facility", "#b71c1c", [51.57, 34.88], { type: "base", faction: "IRGC" }),
      point("Tabriz Air Base", "#1b5e20", [46.25, 38.13], { type: "airbase", faction: "Artesh" }),
      point("Chabahar Naval Port", "#1b5e20", [60.64, 25.30], { type: "naval_port", faction: "Artesh" }),
      point("Parchin Military Complex", "#b71c1c", [51.77, 35.52], { type: "base", faction: "IRGC" }),
      point("Tehran IRGC HQ", "#b71c1c", [51.39, 35.70], { type: "headquarters", faction: "IRGC" }),
    ]),
    navalPositions: fc([
      point("CSG-3 USS Abraham Lincoln", "#1565c0", [60.5, 22.0], { type: "carrier_strike_group", lastUpdated: "2026-03-25" }),
      point("ESG-7 USS Bataan", "#1565c0", [58.0, 20.0], { type: "amphibious_ready_group", lastUpdated: "2026-03-24" }),
    ]),
    conflictEvents: fc([
      point("IRGC exercise near Strait", "#ff6b35", [56.5, 26.8], { type: "buildup", summary: "IRGC naval exercise, 20+ vessels", date: "2026-03-20" }),
      point("Jaish al-Adl attack", "#ff6b35", [60.2, 27.0], { type: "battle", summary: "Militant attack on border post", date: "2026-03-18" }),
    ]),
    rocketArcs: null,
    rocketTargets: null,
    cities: fc([
      city("Tehran", [51.39, 35.69], 9040000, true),
      city("Mashhad", [59.60, 36.30], 3370000),
      city("Isfahan", [51.68, 32.65], 2240000),
      city("Karaj", [50.99, 35.84], 1970000),
      city("Shiraz", [52.53, 29.59], 1870000),
      city("Tabriz", [46.30, 38.08], 1730000),
      city("Ahvaz", [48.68, 31.32], 1300000),
      city("Kermanshah", [47.06, 34.31], 1050000),
      city("Bandar Abbas", [56.27, 27.18], 530000),
      city("Zahedan", [60.86, 29.50], 590000),
    ]),
    provinces: fc([
      provinceBorder("Tehran-Isfahan", [[51.4, 35.0], [51.5, 34.0], [51.7, 33.0], [51.7, 32.7]]),
      provinceBorder("Kurdistan-Kermanshah", [[46.0, 36.0], [46.5, 35.5], [47.0, 35.0], [47.0, 34.3]]),
      provinceBorder("Khuzestan", [[48.0, 32.5], [48.5, 32.0], [49.0, 31.5], [49.5, 31.0], [49.8, 30.5]]),
      provinceBorder("Fars-Kerman", [[52.5, 30.0], [53.5, 30.0], [54.5, 29.5], [55.5, 29.0]]),
      provinceBorder("Sistan-Baluchestan N", [[58.5, 30.0], [59.5, 29.5], [60.5, 28.5], [61.0, 27.5]]),
    ]),
  };
}

// ==================== SYRIA ====================
function getSyriaData(): CountryData {
  return {
    controlZones: fc([
      smoothZone("HTS Controlled", "HTS", "#2e7d32", [
        [35.8, 36.7], [36.2, 37.0], [36.8, 37.1], [37.3, 36.8], [37.6, 36.3],
        [37.8, 35.8], [37.6, 35.3], [37.2, 34.9], [36.7, 34.7], [36.1, 34.5],
        [35.85, 34.8], [35.75, 35.4], [35.72, 36.0],
      ], "controlled", 2, "hts"),
      smoothZone("SDF/Kurdish", "SDF", "#f9a825", [
        [38.3, 37.1], [39.2, 37.3], [40.2, 37.2], [41.2, 37.1], [41.8, 36.7],
        [42.0, 36.0], [41.5, 35.5], [40.6, 35.1], [39.8, 34.9], [39.0, 35.2],
        [38.3, 35.8], [38.0, 36.4],
      ], "controlled", 2, "sdf"),
      smoothZone("Turkish-backed SNA", "SNA", "#e65100", [
        [36.6, 37.1], [37.0, 37.2], [37.5, 37.15], [38.0, 37.05], [38.3, 36.7],
        [38.1, 36.5], [37.5, 36.5], [37.0, 36.7], [36.7, 36.9],
      ], "controlled", 2, "sna"),
      smoothZone("Government (remnant)", "SAA", "#616161", [
        [35.82, 34.9], [36.2, 34.8], [36.6, 34.4], [36.9, 33.8], [36.7, 33.3],
        [36.3, 33.0], [35.95, 33.1], [35.82, 33.6], [35.78, 34.2],
      ], "contested", 2, "saa"),
      smoothZone("ISIS Remnants (desert)", "ISIS", "#1a1a1a", [
        [38.2, 35.5], [38.8, 35.6], [39.5, 35.3], [40.0, 34.8], [39.8, 34.2],
        [39.2, 33.9], [38.5, 34.0], [38.0, 34.5], [37.9, 35.0],
      ], "contested", 2, "isis"),
    ]),
    militarySites: fc([
      point("Hmeimim Air Base (Russia)", "#9e9e9e", [35.95, 35.41], { type: "airbase", faction: "Russia" }),
      point("Tartus Naval Base (Russia)", "#9e9e9e", [35.89, 34.89], { type: "naval_port", faction: "Russia" }),
      point("Al-Tanf (US Coalition)", "#1565c0", [38.67, 33.50], { type: "base", faction: "US/Coalition" }),
      point("Qamishli (SDF HQ)", "#f9a825", [40.73, 37.05], { type: "headquarters", faction: "SDF" }),
      point("Idlib (HTS Admin)", "#2e7d32", [36.63, 35.93], { type: "headquarters", faction: "HTS" }),
      point("Raqqa (SDF held)", "#f9a825", [39.01, 35.95], { type: "base", faction: "SDF" }),
    ]),
    navalPositions: null,
    conflictEvents: fc([
      point("Turkish drone strikes", "#ff6b35", [40.5, 36.8], { type: "airstrike", summary: "Turkish drone strikes on SDF positions", date: "2026-03-22" }),
      point("ISIS ambush", "#ff6b35", [39.0, 34.5], { type: "battle", summary: "ISIS ambush on SDF patrol in Deir ez-Zor", date: "2026-03-19" }),
      point("HTS-SNA clashes", "#ff6b35", [37.2, 36.8], { type: "battle", summary: "HTS-SNA skirmishes near Azaz corridor", date: "2026-03-21" }),
    ]),
    rocketArcs: null,
    rocketTargets: null,
    cities: fc([
      city("Damascus", [36.29, 33.51], 2080000, true),
      city("Aleppo", [37.16, 36.20], 1850000),
      city("Homs", [36.72, 34.73], 775000),
      city("Latakia", [35.78, 35.52], 460000),
      city("Raqqa", [39.01, 35.95], 220000),
      city("Deir ez-Zor", [40.14, 35.34], 210000),
      city("Idlib", [36.63, 35.93], 165000),
      city("Qamishli", [40.73, 37.05], 185000),
    ]),
    provinces: fc([
      provinceBorder("Idlib-Aleppo", [[36.5, 36.8], [37.0, 36.5], [37.5, 36.2]]),
      provinceBorder("SDF-Gov", [[38.0, 36.0], [38.5, 35.5], [39.0, 35.0], [39.5, 34.5]]),
      provinceBorder("Homs-Damascus", [[36.5, 34.2], [37.0, 33.8], [37.5, 33.5]]),
    ]),
  };
}

// ==================== IRAQ ====================
function getIraqData(): CountryData {
  return {
    controlZones: fc([
      smoothZone("Kurdish Region (KRG)", "Peshmerga", "#f9a825", [
        [43.2, 37.2], [43.9, 37.35], [44.8, 37.3], [45.5, 37.1], [46.0, 36.7],
        [46.1, 36.0], [45.8, 35.5], [45.2, 35.2], [44.4, 35.0], [43.6, 35.2],
        [43.1, 35.7], [43.0, 36.4],
      ], "controlled", 2, "peshmerga"),
      smoothZone("PMF Stronghold", "PMF", "#2e7d32", [
        [43.6, 34.5], [44.2, 34.7], [44.9, 34.6], [45.4, 34.2], [45.5, 33.5],
        [45.2, 33.0], [44.6, 32.6], [43.9, 32.7], [43.5, 33.2], [43.4, 33.8],
      ], "controlled", 2, "pmf"),
      smoothZone("ISIS Activity Zone", "ISIS", "#1a1a1a", [
        [42.3, 35.4], [42.9, 35.6], [43.5, 35.3], [43.9, 34.8], [43.7, 34.2],
        [43.2, 33.9], [42.5, 34.1], [42.1, 34.6], [42.0, 35.0],
      ], "contested", 2, "isis"),
    ]),
    militarySites: fc([
      point("Al Asad Air Base (US)", "#1565c0", [42.44, 33.78], { type: "airbase", faction: "US/Coalition" }),
      point("Erbil Air Base (US/KRG)", "#1565c0", [44.00, 36.24], { type: "airbase", faction: "US/Coalition" }),
      point("Camp Victory (ISF)", "#558b2f", [44.23, 33.28], { type: "base", faction: "ISF" }),
      point("Balad Air Base (PMF)", "#2e7d32", [44.36, 34.09], { type: "airbase", faction: "PMF" }),
      point("Taji Military Complex", "#558b2f", [44.26, 33.53], { type: "base", faction: "ISF" }),
    ]),
    navalPositions: null,
    conflictEvents: fc([
      point("Drone attack on US base", "#ff6b35", [42.5, 33.8], { type: "shelling", summary: "Militia drone attack on Al Asad", date: "2026-03-23" }),
      point("ISIS sleeper cell raid", "#ff6b35", [43.0, 34.8], { type: "battle", summary: "ISF raid on ISIS hideout in Kirkuk", date: "2026-03-20" }),
    ]),
    rocketArcs: null,
    rocketTargets: null,
    cities: fc([
      city("Baghdad", [44.37, 33.31], 7665000, true),
      city("Basra", [47.78, 30.51], 2750000),
      city("Erbil", [44.01, 36.19], 1750000),
      city("Mosul", [43.12, 36.34], 1740000),
      city("Sulaymaniyah", [45.44, 35.56], 880000),
      city("Kirkuk", [44.39, 35.47], 975000),
      city("Najaf", [44.31, 32.00], 1100000),
      city("Karbala", [44.02, 32.62], 700000),
    ]),
    provinces: fc([
      provinceBorder("KRG boundary", [[43.0, 37.0], [44.0, 36.5], [45.0, 36.0], [45.5, 35.5], [46.0, 35.0]]),
      provinceBorder("Baghdad-Anbar", [[43.5, 34.0], [43.5, 33.5], [43.5, 33.0], [44.0, 32.5]]),
      provinceBorder("South", [[45.0, 32.0], [46.0, 31.5], [47.0, 31.0], [47.5, 30.5]]),
    ]),
  };
}

// ==================== YEMEN ====================
function getYemenData(): CountryData {
  return {
    controlZones: fc([
      smoothZone("Houthi Controlled", "Houthis", "#c62828", [
        [43.2, 17.8], [43.8, 18.0], [44.8, 17.9], [45.6, 17.5], [46.0, 16.8],
        [46.1, 16.0], [45.8, 15.2], [45.3, 14.5], [44.5, 13.8], [43.8, 13.6],
        [43.2, 14.0], [43.0, 15.0], [43.0, 16.2], [43.1, 17.2],
      ], "controlled", 2, "houthis"),
      smoothZone("Government Controlled", "IRG", "#1976d2", [
        [46.2, 17.8], [47.0, 18.0], [48.0, 17.8], [48.8, 17.2], [49.0, 16.3],
        [48.8, 15.5], [48.2, 14.6], [47.4, 14.2], [46.6, 14.4], [46.1, 15.2],
        [46.0, 16.2], [46.0, 17.0],
      ], "controlled", 2, "irg"),
      smoothZone("STC Controlled (South)", "STC", "#00838f", [
        [43.6, 14.0], [44.5, 14.3], [45.5, 14.5], [46.5, 14.3], [47.5, 14.1],
        [48.5, 14.3], [49.5, 14.1], [50.0, 13.6], [49.5, 12.8], [48.5, 12.5],
        [47.0, 12.4], [45.5, 12.5], [44.2, 12.8], [43.5, 13.3],
      ], "controlled", 2, "stc"),
      smoothZone("AQAP Activity", "AQAP", "#1a1a1a", [
        [47.1, 15.4], [47.8, 15.6], [48.6, 15.5], [49.3, 15.2], [49.5, 14.6],
        [49.2, 14.1], [48.4, 13.9], [47.5, 14.0], [47.0, 14.5],
      ], "contested", 2, "aqap"),
    ]),
    militarySites: fc([
      point("Sanaa (Houthi capital)", "#c62828", [44.21, 15.37], { type: "headquarters", faction: "Houthis" }),
      point("Aden (Gov't seat)", "#1976d2", [45.04, 12.79], { type: "headquarters", faction: "IRG" }),
      point("Marib (frontline city)", "#1976d2", [45.32, 15.45], { type: "base", faction: "IRG" }),
      point("Hodeidah Port", "#c62828", [42.95, 14.80], { type: "naval_port", faction: "Houthis" }),
    ]),
    navalPositions: null,
    conflictEvents: fc([
      point("Houthi missile launch", "#ff6b35", [44.0, 16.0], { type: "shelling", summary: "Ballistic missile fired toward Red Sea", date: "2026-03-24" }),
      point("Coalition airstrike", "#ff6b35", [44.5, 15.5], { type: "airstrike", summary: "US/UK strike on Houthi launch site", date: "2026-03-23" }),
    ]),
    rocketArcs: null,
    rocketTargets: null,
    cities: fc([
      city("Sanaa", [44.21, 15.37], 3940000, true),
      city("Aden", [45.04, 12.79], 870000),
      city("Taiz", [44.02, 13.58], 680000),
      city("Hodeidah", [42.95, 14.80], 620000),
      city("Marib", [45.32, 15.45], 170000),
      city("Mukalla", [49.12, 14.54], 260000),
    ]),
    provinces: fc([
      provinceBorder("Houthi-Gov frontline", [[45.5, 16.5], [45.5, 15.5], [46.0, 15.0], [46.5, 14.5]]),
      provinceBorder("South-North", [[43.5, 14.0], [45.0, 14.0], [46.5, 14.5], [48.0, 14.0]]),
    ]),
  };
}

// ==================== LEBANON ====================
function getLebanonData(): CountryData {
  return {
    controlZones: fc([
      smoothZone("Hezbollah Stronghold (South)", "Hezbollah", "#fdd835", [
        [35.22, 33.50], [35.40, 33.55], [35.60, 33.52], [35.80, 33.45],
        [35.88, 33.30], [35.85, 33.15], [35.70, 33.07], [35.50, 33.05],
        [35.30, 33.08], [35.20, 33.20], [35.18, 33.35],
      ], "controlled", 2, "hezbollah"),
      smoothZone("Hezbollah (Bekaa Valley)", "Hezbollah", "#fdd835", [
        [35.85, 34.18], [36.05, 34.22], [36.25, 34.18], [36.42, 34.05],
        [36.48, 33.85], [36.40, 33.72], [36.20, 33.68], [35.95, 33.70],
        [35.82, 33.82], [35.78, 34.00],
      ], "controlled", 2, "hezbollah"),
      smoothZone("UNIFIL Zone", "UNIFIL", "#4fc3f7", [
        [35.12, 33.28], [35.35, 33.32], [35.60, 33.30], [35.82, 33.25],
        [35.88, 33.14], [35.78, 33.06], [35.55, 33.04], [35.30, 33.05],
        [35.12, 33.10], [35.10, 33.20],
      ], "controlled", 2, "unifil"),
    ]),
    militarySites: fc([
      point("Beirut (LAF HQ)", "#388e3c", [35.50, 33.89], { type: "headquarters", faction: "LAF" }),
      point("Naqoura (UNIFIL HQ)", "#4fc3f7", [35.14, 33.12], { type: "headquarters", faction: "UNIFIL" }),
      point("Baalbek (Hezbollah)", "#fdd835", [36.20, 34.01], { type: "base", faction: "Hezbollah" }),
    ]),
    navalPositions: null,
    conflictEvents: fc([
      point("IDF strike on Hezbollah", "#ff6b35", [35.5, 33.25], { type: "airstrike", summary: "Israeli airstrike on Hezbollah position", date: "2026-03-22" }),
    ]),
    rocketArcs: null,
    rocketTargets: null,
    cities: fc([
      city("Beirut", [35.50, 33.89], 2420000, true),
      city("Tripoli", [35.84, 34.44], 500000),
      city("Sidon", [35.38, 33.56], 165000),
      city("Tyre", [35.20, 33.27], 120000),
      city("Baalbek", [36.20, 34.01], 83000),
      city("Zahle", [35.90, 33.85], 150000),
    ]),
    provinces: fc([
      provinceBorder("Bekaa-Coast", [[35.7, 34.5], [35.7, 34.0], [35.7, 33.5], [35.6, 33.1]]),
      provinceBorder("South Lebanon", [[35.2, 33.4], [35.5, 33.4], [35.9, 33.4]]),
    ]),
  };
}

// ==================== ISRAEL ====================
function getIsraelData(): CountryData {
  const rocketArcs = fc([
    arc([34.45, 31.5], [34.78, 32.08], "#1b5e20", { faction: "Hamas", originName: "Gaza", targetName: "Tel Aviv" }),
    arc([34.40, 31.4], [34.85, 31.25], "#1b5e20", { faction: "Hamas", originName: "Gaza", targetName: "Beer Sheva" }),
    arc([34.42, 31.5], [35.23, 31.77], "#1a1a1a", { faction: "PIJ", originName: "Gaza", targetName: "Jerusalem" }),
    arc([35.50, 33.25], [35.00, 32.80], "#fdd835", { faction: "Hezbollah", originName: "S. Lebanon", targetName: "Haifa" }),
    arc([35.60, 33.30], [34.78, 32.08], "#fdd835", { faction: "Hezbollah", originName: "S. Lebanon", targetName: "Tel Aviv" }),
    arc([44.0, 16.0], [34.78, 32.08], "#c62828", { faction: "Houthis", originName: "Yemen", targetName: "Tel Aviv" }),
    arc([44.0, 16.0], [35.23, 31.77], "#c62828", { faction: "Houthis", originName: "Yemen", targetName: "Jerusalem" }),
    arc([43.5, 33.5], [35.23, 31.77], "#2e7d32", { faction: "Iraqi Militia", originName: "Iraq", targetName: "Jerusalem" }),
  ]);

  const rocketTargets = fc([
    point("Tel Aviv", "#ef4444", [34.78, 32.08], { attacks: 145, recentAttacks: "12 in last 7 days" }),
    point("Jerusalem", "#ef4444", [35.23, 31.77], { attacks: 89, recentAttacks: "5 in last 7 days" }),
    point("Haifa", "#ef4444", [35.00, 32.80], { attacks: 67, recentAttacks: "8 in last 7 days" }),
    point("Beer Sheva", "#ef4444", [34.85, 31.25], { attacks: 52, recentAttacks: "3 in last 7 days" }),
    point("Ashkelon", "#ef4444", [34.56, 31.67], { attacks: 98, recentAttacks: "15 in last 7 days" }),
    point("Sderot", "#ef4444", [34.59, 31.52], { attacks: 203, recentAttacks: "22 in last 7 days" }),
  ]);

  return {
    controlZones: fc([
      smoothZone("IDF Controlled", "IDF", "#1565c0", [
        [34.30, 33.25], [34.70, 33.30], [35.20, 33.28], [35.65, 33.15],
        [35.80, 32.70], [35.65, 32.10], [35.50, 31.50], [35.30, 30.80],
        [35.10, 30.20], [34.90, 29.60], [34.55, 29.50], [34.30, 29.70],
        [34.28, 30.50], [34.27, 31.20], [34.28, 32.00], [34.28, 32.70],
      ], "controlled", 2, "idf"),
      smoothZone("Gaza (Hamas)", "Hamas", "#1b5e20", [
        [34.23, 31.59], [34.35, 31.60], [34.50, 31.58], [34.55, 31.48],
        [34.54, 31.35], [34.50, 31.24], [34.38, 31.22], [34.25, 31.25],
        [34.22, 31.38], [34.22, 31.50],
      ], "controlled", 1, "hamas"),
      smoothZone("West Bank (PA / contested)", "PA", "#827717", [
        [34.92, 32.52], [35.10, 32.56], [35.30, 32.52], [35.48, 32.35],
        [35.55, 32.05], [35.52, 31.70], [35.42, 31.42], [35.25, 31.35],
        [35.05, 31.40], [34.92, 31.60], [34.88, 31.90], [34.88, 32.20],
      ], "contested", 2, "pa"),
      smoothZone("Golan Heights (IDF occupied)", "IDF", "#1565c0", [
        [35.72, 33.28], [35.82, 33.30], [35.90, 33.18], [35.92, 33.00],
        [35.88, 32.78], [35.78, 32.70], [35.70, 32.80], [35.68, 33.00],
        [35.70, 33.15],
      ], "controlled", 1, "idf"),
    ]),
    militarySites: fc([
      point("IDF Northern Command", "#1565c0", [35.30, 32.97], { type: "headquarters", faction: "IDF" }),
      point("IDF Southern Command", "#1565c0", [34.79, 31.25], { type: "headquarters", faction: "IDF" }),
      point("Haifa Naval Base", "#1565c0", [35.00, 32.82], { type: "naval_port", faction: "IDF Navy" }),
      point("Nevatim Air Base", "#1565c0", [34.93, 31.21], { type: "airbase", faction: "IAF" }),
      point("Ramon Air Base", "#1565c0", [34.67, 30.78], { type: "airbase", faction: "IAF" }),
      point("Dimona (Nuclear)", "#1565c0", [35.14, 31.00], { type: "base", faction: "IDF" }),
      point("Iron Dome Battery - Tel Aviv", "#1565c0", [34.78, 32.05], { type: "missile_site", faction: "IAF" }),
      point("Iron Dome Battery - Haifa", "#1565c0", [35.01, 32.78], { type: "missile_site", faction: "IAF" }),
    ]),
    navalPositions: fc([
      point("CSG-2 USS Eisenhower", "#1565c0", [34.0, 32.5], { type: "carrier_strike_group", lastUpdated: "2026-03-25" }),
    ]),
    conflictEvents: fc([
      point("IDF operation in Rafah", "#ff6b35", [34.25, 31.30], { type: "battle", summary: "IDF ground operation in southern Gaza", date: "2026-03-25" }),
      point("Hezbollah rocket barrage", "#ff6b35", [35.05, 33.10], { type: "shelling", summary: "Hezbollah rockets hit northern Israel", date: "2026-03-24" }),
      point("West Bank raid", "#ff6b35", [35.20, 32.20], { type: "battle", summary: "IDF raid in Nablus", date: "2026-03-23" }),
    ]),
    rocketArcs,
    rocketTargets,
    cities: fc([
      city("Jerusalem", [35.23, 31.77], 970000, true),
      city("Tel Aviv", [34.78, 32.08], 4340000),
      city("Haifa", [35.00, 32.82], 1100000),
      city("Beer Sheva", [34.79, 31.25], 210000),
      city("Eilat", [34.95, 29.56], 52000),
      city("Netanya", [34.85, 32.33], 230000),
      city("Ashdod", [34.65, 31.80], 225000),
    ]),
    provinces: fc([
      provinceBorder("West Bank boundary", [[34.9, 32.55], [35.2, 32.4], [35.4, 32.0], [35.5, 31.5], [35.2, 31.35], [34.9, 31.5]]),
      provinceBorder("Gaza boundary", [[34.22, 31.60], [34.56, 31.60], [34.56, 31.22], [34.22, 31.22]]),
      provinceBorder("Golan boundary", [[35.7, 33.3], [35.9, 33.1], [35.9, 32.7], [35.7, 32.7]]),
    ]),
  };
}

export function getCountryData(country: string): CountryData | null {
  switch (country) {
    case "Iran":
      return getIranData();
    case "Syria":
      return getSyriaData();
    case "Iraq":
      return getIraqData();
    case "Yemen":
      return getYemenData();
    case "Lebanon":
      return getLebanonData();
    case "Israel":
      return getIsraelData();
    default:
      return null;
  }
}
