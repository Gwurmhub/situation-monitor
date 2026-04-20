export interface CountryConfig {
  id: string;
  name: string;
  code: string;
  color: string;
  active: boolean;
  bbox: [number, number, number, number]; // [west, south, east, north]
  factions?: Faction[];
}

export interface Faction {
  id: string;
  name: string;
  shortName: string;
  color: string;
  type: "military" | "paramilitary" | "militia" | "terrorist" | "cartel" | "gang" | "government" | "coalition" | "separatist";
  country: string;
  description?: string;
}

export interface MilitarySite {
  id: string;
  name: string;
  type: "base" | "naval_port" | "airbase" | "missile_site" | "headquarters" | "checkpoint";
  faction: string;
  coordinates: [number, number];
  description?: string;
}

export interface ConflictEvent {
  id: string;
  type: "battle" | "airstrike" | "shelling" | "capture" | "withdrawal" | "buildup" | "protest" | "violence";
  faction1?: string;
  faction2?: string;
  location: string;
  coordinates: [number, number];
  date: string;
  summary: string;
  source?: string;
  confidence: "high" | "medium" | "low";
}

export interface RocketAttack {
  id: string;
  origin: [number, number];
  target: [number, number];
  originName: string;
  targetName: string;
  faction: string;
  count?: number;
  intercepted?: number;
  date: string;
  source?: string;
}

export interface NavalPosition {
  id: string;
  name: string;
  type: "carrier_strike_group" | "amphibious_ready_group" | "destroyer" | "submarine";
  coordinates: [number, number];
  heading?: number;
  lastUpdated: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  url: string;
  source: string;
  sourceCountry: string;
  sourceBias: "left" | "lean-left" | "center" | "lean-right" | "right";
  sourceFactuality: "very-high" | "high" | "medium" | "low";
  publishedAt: string;
  coordinates?: [number, number];
  relatedFactions?: string[];
  userSubmitted?: boolean;
}

export interface LayerVisibility {
  controlZones: boolean;
  conflictEvents: boolean;
  militarySites: boolean;
  navalPositions: boolean;
  flightPaths: boolean;
  news: boolean;
  rocketAttacks: boolean;
}

export type ActiveView = "world" | "country";
