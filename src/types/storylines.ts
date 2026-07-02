/**
 * A `Storyline` is the "broader conflict" lens that lets a reader pivot
 * from a single country/event to the larger arc it belongs to. Examples:
 * "Iran's shadow war on shipping", "Post-Assad Syria", "Israel vs Hezbollah".
 *
 * Storylines are deliberately editorial: hand-curated by an analyst, not
 * machine-generated. The map remains the front page; storylines are a
 * side-feature opened from a country dossier chip.
 */

export type StorylineStatus =
  | "active" // ongoing escalation or live operations
  | "watching" // tense but not kinetic
  | "frozen" // stalemate / ceasefire that could re-ignite
  | "resolving"; // de-escalation underway

export interface StorylineCitation {
  id: string;
  label: string;
  url: string;
}

export interface StorylineKeyEvent {
  date: string; // ISO 8601 date
  headline: string;
  /** Short analyst gloss on why this event matters in the arc. */
  gloss?: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface Storyline {
  id: string;
  /** Short, evocative title. Used in chips and panel headers. */
  title: string;
  /** One-line tagline, 60-110 chars. Sets the tone in chips and search. */
  tagline: string;
  status: StorylineStatus;
  /** When the arc started. Display only — used for "since" footer. */
  startedAt: string;
  /** Last time the analyst touched this storyline. */
  lastUpdated: string;
  /** ~3 short paragraphs the layman can read in 30s. */
  summary: string[];
  /** Country names that participate in this arc (must match indicators). */
  countries: string[];
  /** Faction IDs that drive the storyline (must match factionIntel). */
  factionIds: string[];
  /** Up to ~6 inflection points, newest last. */
  keyEvents: StorylineKeyEvent[];
  /** Aggregated sources that informed the storyline page. */
  citations: StorylineCitation[];
}
