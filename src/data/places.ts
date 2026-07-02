/**
 * Curated list of geopolitical places the country geojson doesn't cover — straits,
 * seas, regions, and strategic points. Used by the search bar + scenario presets.
 *
 * Coordinates are [lng, lat] in WGS84. `zoom` is a suggestion for the map flyTo.
 * `aliases` are alternate names the user might type; matched case-insensitively.
 */

export interface Place {
  name: string;
  /** What this place is. Shown as a small caption in the search dropdown. */
  category:
    | "strait"
    | "sea"
    | "ocean"
    | "region"
    | "city"
    | "base"
    | "border"
    | "canal";
  aliases: string[];
  center: [number, number];
  zoom: number;
}

export const PLACES: Place[] = [
  // Straits & chokepoints
  { name: "Strait of Hormuz", category: "strait", aliases: ["hormuz", "hormoz"], center: [56.25, 26.57], zoom: 7 },
  { name: "Bab-el-Mandeb", category: "strait", aliases: ["bab el mandeb", "bab al-mandab", "mandeb"], center: [43.33, 12.58], zoom: 7 },
  { name: "Strait of Malacca", category: "strait", aliases: ["malacca", "melaka"], center: [100.8, 3.0], zoom: 6 },
  { name: "Taiwan Strait", category: "strait", aliases: ["formosa strait"], center: [119.5, 24.5], zoom: 6 },
  { name: "Bosporus Strait", category: "strait", aliases: ["bosphorus", "istanbul strait"], center: [29.08, 41.1], zoom: 9 },
  { name: "Dardanelles", category: "strait", aliases: ["canakkale"], center: [26.4, 40.2], zoom: 9 },
  { name: "Strait of Gibraltar", category: "strait", aliases: ["gibraltar"], center: [-5.35, 35.95], zoom: 7 },
  { name: "Suez Canal", category: "canal", aliases: ["suez"], center: [32.55, 30.7], zoom: 8 },
  { name: "Panama Canal", category: "canal", aliases: ["panama"], center: [-79.7, 9.1], zoom: 8 },
  { name: "Kerch Strait", category: "strait", aliases: ["kerch"], center: [36.5, 45.3], zoom: 8 },

  // Seas & oceans
  { name: "Red Sea", category: "sea", aliases: [], center: [38.5, 20.0], zoom: 5 },
  { name: "Black Sea", category: "sea", aliases: [], center: [34.0, 43.5], zoom: 5 },
  { name: "Caspian Sea", category: "sea", aliases: [], center: [50.5, 41.5], zoom: 5 },
  { name: "Mediterranean Sea", category: "sea", aliases: ["med"], center: [17.0, 37.0], zoom: 4 },
  { name: "Eastern Mediterranean", category: "sea", aliases: ["east med", "levantine sea"], center: [32.5, 34.5], zoom: 6 },
  { name: "Persian Gulf", category: "sea", aliases: ["arabian gulf", "the gulf"], center: [51.5, 27.0], zoom: 6 },
  { name: "Gulf of Oman", category: "sea", aliases: ["oman gulf"], center: [59.0, 24.5], zoom: 6 },
  { name: "Gulf of Aden", category: "sea", aliases: ["aden gulf"], center: [48.5, 13.0], zoom: 6 },
  { name: "South China Sea", category: "sea", aliases: ["scs"], center: [115.0, 15.0], zoom: 4 },
  { name: "East China Sea", category: "sea", aliases: ["ecs"], center: [125.0, 29.0], zoom: 5 },
  { name: "Sea of Japan", category: "sea", aliases: ["east sea"], center: [135.0, 40.0], zoom: 5 },
  { name: "Baltic Sea", category: "sea", aliases: [], center: [20.0, 58.5], zoom: 5 },
  { name: "Arabian Sea", category: "sea", aliases: [], center: [65.0, 15.0], zoom: 4 },
  { name: "Barents Sea", category: "sea", aliases: [], center: [40.0, 74.0], zoom: 4 },
  { name: "North Atlantic", category: "ocean", aliases: [], center: [-30.0, 45.0], zoom: 3 },

  // Regions & flashpoints
  { name: "Donbas", category: "region", aliases: ["donbass"], center: [37.8, 48.3], zoom: 7 },
  { name: "Crimea", category: "region", aliases: [], center: [34.0, 45.2], zoom: 7 },
  { name: "Kashmir", category: "region", aliases: ["jammu and kashmir"], center: [75.5, 34.0], zoom: 7 },
  { name: "West Bank", category: "region", aliases: [], center: [35.3, 32.0], zoom: 9 },
  { name: "Gaza Strip", category: "region", aliases: ["gaza"], center: [34.47, 31.47], zoom: 10 },
  { name: "Golan Heights", category: "region", aliases: ["golan"], center: [35.7, 33.0], zoom: 9 },
  { name: "South Ossetia", category: "region", aliases: [], center: [43.9, 42.3], zoom: 8 },
  { name: "Nagorno-Karabakh", category: "region", aliases: ["karabakh", "artsakh"], center: [46.75, 39.8], zoom: 8 },
  { name: "Transnistria", category: "region", aliases: ["pridnestrovie"], center: [29.3, 46.7], zoom: 8 },
  { name: "Kurdistan", category: "region", aliases: ["iraqi kurdistan", "rojava"], center: [44.0, 36.5], zoom: 6 },
  { name: "Sahel", category: "region", aliases: [], center: [5.0, 14.5], zoom: 4 },
  { name: "Horn of Africa", category: "region", aliases: [], center: [46.0, 8.0], zoom: 5 },
  { name: "Sinai Peninsula", category: "region", aliases: ["sinai"], center: [34.0, 29.5], zoom: 7 },
  { name: "Kaliningrad", category: "region", aliases: [], center: [20.5, 54.7], zoom: 8 },
  { name: "Svalbard", category: "region", aliases: [], center: [17.0, 78.5], zoom: 5 },

  // Strategic cities / capitals not already in-country geojson labels at world zoom
  { name: "Tehran", category: "city", aliases: [], center: [51.39, 35.7], zoom: 9 },
  { name: "Baghdad", category: "city", aliases: [], center: [44.36, 33.31], zoom: 9 },
  { name: "Damascus", category: "city", aliases: [], center: [36.29, 33.51], zoom: 9 },
  { name: "Beirut", category: "city", aliases: [], center: [35.5, 33.89], zoom: 10 },
  { name: "Sanaa", category: "city", aliases: ["sana'a"], center: [44.2, 15.37], zoom: 9 },
  { name: "Tel Aviv", category: "city", aliases: [], center: [34.78, 32.08], zoom: 10 },
  { name: "Jerusalem", category: "city", aliases: [], center: [35.22, 31.78], zoom: 10 },
  { name: "Istanbul", category: "city", aliases: ["constantinople"], center: [28.98, 41.01], zoom: 9 },
  { name: "Ankara", category: "city", aliases: [], center: [32.86, 39.93], zoom: 9 },
  { name: "Moscow", category: "city", aliases: [], center: [37.62, 55.75], zoom: 8 },
  { name: "Kyiv", category: "city", aliases: ["kiev"], center: [30.52, 50.45], zoom: 9 },
  { name: "Beijing", category: "city", aliases: [], center: [116.4, 39.9], zoom: 8 },
  { name: "Taipei", category: "city", aliases: [], center: [121.57, 25.03], zoom: 9 },
  { name: "Pyongyang", category: "city", aliases: [], center: [125.76, 39.04], zoom: 9 },
  { name: "Seoul", category: "city", aliases: [], center: [126.98, 37.57], zoom: 9 },
  { name: "Riyadh", category: "city", aliases: [], center: [46.68, 24.71], zoom: 9 },
  { name: "Doha", category: "city", aliases: [], center: [51.53, 25.29], zoom: 10 },
  { name: "Dubai", category: "city", aliases: [], center: [55.3, 25.3], zoom: 10 },
  { name: "Cairo", category: "city", aliases: [], center: [31.24, 30.04], zoom: 9 },

  // Bases & ports of interest
  { name: "Diego Garcia", category: "base", aliases: [], center: [72.45, -7.32], zoom: 9 },
  { name: "Guam", category: "base", aliases: ["andersen afb"], center: [144.77, 13.44], zoom: 8 },
  { name: "Bandar Abbas", category: "base", aliases: [], center: [56.28, 27.19], zoom: 10 },
  { name: "Hodeidah", category: "base", aliases: ["hudaydah"], center: [42.95, 14.8], zoom: 9 },
  { name: "Ras Isa", category: "base", aliases: [], center: [42.7, 15.2], zoom: 9 },
  { name: "Tartus", category: "base", aliases: ["tartous"], center: [35.89, 34.89], zoom: 10 },
  { name: "Sevastopol", category: "base", aliases: [], center: [33.52, 44.62], zoom: 10 },
  { name: "Djibouti", category: "base", aliases: [], center: [43.15, 11.6], zoom: 9 },
];

/**
 * Substring + prefix-boosted fuzzy match. Returns up to `limit` places, sorted so that
 * names starting with the query come first, then aliases starting with the query, then
 * substring matches. Cheap enough to run on every keystroke.
 */
export function searchPlaces(query: string, limit = 8): Place[] {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return [];

  const scored: { place: Place; score: number }[] = [];
  for (const p of PLACES) {
    const lname = p.name.toLowerCase();
    let score = 0;
    if (lname === q) score = 1000;
    else if (lname.startsWith(q)) score = 500;
    else if (lname.includes(q)) score = 200;
    for (const alias of p.aliases) {
      const la = alias.toLowerCase();
      if (la === q) score = Math.max(score, 950);
      else if (la.startsWith(q)) score = Math.max(score, 450);
      else if (la.includes(q)) score = Math.max(score, 150);
    }
    if (score > 0) scored.push({ place: p, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.place);
}
