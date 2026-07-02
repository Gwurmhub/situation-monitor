export interface NewsSource {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  bias: "left" | "lean-left" | "center" | "lean-right" | "right";
  factuality: "very-high" | "high" | "medium" | "low";
  category: "center" | "regional" | "osint";
  rssUrl?: string;
  description: string;
}

export const NEWS_SOURCES: NewsSource[] = [
  // Wire services & center / least biased
  { id: "reuters", name: "Reuters", country: "United Kingdom", countryCode: "GB", bias: "center", factuality: "very-high", category: "center", rssUrl: "https://www.rss.app/feeds/tsMbVJnlxJQ5Cv1e.xml", description: "Global wire service known for fast, factual, neutral reporting" },
  { id: "ap", name: "Associated Press", country: "United States", countryCode: "US", bias: "center", factuality: "very-high", category: "center", rssUrl: "https://rsshub.app/apnews/topics/world-news", description: "American wire service with global correspondents; reliable baseline" },
  { id: "bbc", name: "BBC News", country: "United Kingdom", countryCode: "GB", bias: "center", factuality: "high", category: "center", rssUrl: "http://feeds.bbci.co.uk/news/world/rss.xml", description: "British public broadcaster with broad international coverage and explainers" },

  // Analytical / geopolitics
  { id: "ft", name: "Financial Times", country: "United Kingdom", countryCode: "GB", bias: "center", factuality: "very-high", category: "center", description: "Geopolitics through an economic and markets lens (mostly paywalled)" },
  { id: "economist", name: "The Economist", country: "United Kingdom", countryCode: "GB", bias: "center", factuality: "very-high", category: "center", rssUrl: "https://www.economist.com/international/rss.xml", description: "Analytical, big-picture geopolitical insight" },

  // US legacy papers
  { id: "nyt", name: "The New York Times", country: "United States", countryCode: "US", bias: "lean-left", factuality: "very-high", category: "center", rssUrl: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml", description: "Deep reporting, investigative pieces, global bureaus" },
  { id: "guardian", name: "The Guardian", country: "United Kingdom", countryCode: "GB", bias: "lean-left", factuality: "high", category: "center", rssUrl: "https://www.theguardian.com/world/rss", description: "Strong on human rights, climate, and global politics" },

  // Regional / Specialist
  { id: "aljazeera", name: "Al Jazeera English", country: "Qatar", countryCode: "QA", bias: "lean-left", factuality: "high", category: "regional", rssUrl: "https://www.aljazeera.com/xml/rss/all.xml", description: "Strong Middle East and Global South perspective" },

  // OSINT / Defense / Risk
  { id: "stratfor", name: "Stratfor", country: "United States", countryCode: "US", bias: "center", factuality: "high", category: "osint", rssUrl: "https://worldview.stratfor.com/rss.xml", description: "OSINT-style forecasting and geopolitical risk analysis" },
  { id: "bellingcat", name: "Bellingcat", country: "Netherlands", countryCode: "NL", bias: "lean-left", factuality: "very-high", category: "osint", rssUrl: "https://www.bellingcat.com/feed/", description: "Gold standard for open-source investigations" },
];

export const BIAS_COLORS: Record<string, string> = {
  "left": "#3b82f6",
  "lean-left": "#60a5fa",
  "center": "#22c55e",
  "lean-right": "#fb923c",
  "right": "#f97316",
};

export const BIAS_LABELS: Record<string, string> = {
  "left": "Left",
  "lean-left": "Lean Left",
  "center": "Center",
  "lean-right": "Lean Right",
  "right": "Right",
};

/**
 * Hostnames allowed for GDELT filtering. These are the ten outlets used as the default
 * trusted source list per the product spec:
 * Reuters, AP, Al Jazeera, BBC, FT, Economist, NYT, Guardian, Stratfor, Bellingcat.
 * BBC is listed with both hostnames since GDELT sometimes tags articles under either.
 */
export const DEFAULT_TRUSTED_DOMAINS: string[] = [
  "reuters.com",
  "apnews.com",
  "aljazeera.com",
  "bbc.com",
  "bbc.co.uk",
  "ft.com",
  "economist.com",
  "nytimes.com",
  "theguardian.com",
  "worldview.stratfor.com",
  "stratfor.com",
  "bellingcat.com",
];

/** Monotonic version of DEFAULT_TRUSTED_DOMAINS; bump when the list changes so existing
 *  localStorage configs auto-migrate on next load. */
export const DEFAULT_DOMAINS_VERSION = 2;

/**
 * Hostnames whose articles are hard-paywalled or aggressively metered. When GDELT
 * returns one of these we surface an extra "via web.archive.org" link next to the
 * article so a reader can still open the piece.
 *
 * Kept generous: covers both outlets in our defaults (FT, Economist, NYT, Stratfor) and
 * common ones a user might add themselves (WSJ, Bloomberg, WaPo, etc.).
 */
export const PAYWALLED_DOMAINS: string[] = [
  "ft.com",
  "economist.com",
  "nytimes.com",
  "wsj.com",
  "bloomberg.com",
  "newyorker.com",
  "washingtonpost.com",
  "foreignaffairs.com",
  "foreignpolicy.com",
  "stratfor.com",
  "worldview.stratfor.com",
  "theatlantic.com",
  "theathletic.com",
];

/** Is the given article URL behind a paywall we know about? */
export function isPaywalled(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return PAYWALLED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

/**
 * Build a Wayback Machine URL for the given article. Wayback's pattern
 * `https://web.archive.org/web/<url>` redirects to the latest captured snapshot,
 * so we don't need to encode the URL or append a timestamp.
 *
 * Returns null for non-http(s) URLs or when the input is empty.
 */
export function buildArchiveUrl(articleUrl: string): string | null {
  if (!articleUrl) return null;
  try {
    const parsed = new URL(articleUrl);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
  } catch {
    return null;
  }
  return `https://web.archive.org/web/${articleUrl}`;
}

/** Default X handles for OSINT search (no @). OSINTDefender first per product requirement. */
export const DEFAULT_X_HANDLES: string[] = [
  "OSINTDefender",
  "sentdefender",
  "IntelCrab",
  "TheStudyofWar",
  "ELINTNews",
];
