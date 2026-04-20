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
  // Center / Least Biased
  { id: "reuters", name: "Reuters", country: "United Kingdom", countryCode: "GB", bias: "center", factuality: "very-high", category: "center", rssUrl: "https://www.rss.app/feeds/tsMbVJnlxJQ5Cv1e.xml", description: "Global wire service known for factual, neutral reporting" },
  { id: "ap", name: "Associated Press", country: "United States", countryCode: "US", bias: "center", factuality: "very-high", category: "center", rssUrl: "https://rsshub.app/apnews/topics/world-news", description: "American wire service with global correspondents" },
  { id: "france24", name: "France 24", country: "France", countryCode: "FR", bias: "center", factuality: "very-high", category: "center", rssUrl: "https://www.france24.com/en/middle-east/rss", description: "French international news network" },
  { id: "dw", name: "Deutsche Welle", country: "Germany", countryCode: "DE", bias: "center", factuality: "high", category: "center", rssUrl: "https://rss.dw.com/xml/rss-en-world", description: "German public international broadcaster" },
  { id: "bbc", name: "BBC World Service", country: "United Kingdom", countryCode: "GB", bias: "center", factuality: "high", category: "center", rssUrl: "http://feeds.bbci.co.uk/news/world/middle_east/rss.xml", description: "British public broadcaster with extensive global coverage" },
  { id: "nhk", name: "NHK World", country: "Japan", countryCode: "JP", bias: "center", factuality: "high", category: "center", description: "Japanese public broadcaster's international service" },
  { id: "abc-au", name: "ABC News Australia", country: "Australia", countryCode: "AU", bias: "center", factuality: "high", category: "center", description: "Australian public broadcaster" },
  { id: "swissinfo", name: "SwissInfo", country: "Switzerland", countryCode: "CH", bias: "center", factuality: "high", category: "center", description: "Swiss public broadcaster's international service" },

  // Regional / Specialist
  { id: "aljazeera", name: "Al Jazeera English", country: "Qatar", countryCode: "QA", bias: "lean-left", factuality: "high", category: "regional", rssUrl: "https://www.aljazeera.com/xml/rss/all.xml", description: "Qatari state-funded network, essential Middle East perspective" },
  { id: "almonitor", name: "Al-Monitor", country: "United States", countryCode: "US", bias: "lean-left", factuality: "high", category: "regional", rssUrl: "https://www.al-monitor.com/rss", description: "US-based Middle East policy and security analysis" },
  { id: "mee", name: "Middle East Eye", country: "United Kingdom", countryCode: "GB", bias: "lean-left", factuality: "high", category: "regional", description: "UK-based Middle East regional journalism" },
  { id: "haaretz", name: "Haaretz", country: "Israel", countryCode: "IL", bias: "left", factuality: "high", category: "regional", description: "Israeli daily newspaper, liberal editorial stance" },
  { id: "national-ae", name: "The National", country: "UAE", countryCode: "AE", bias: "lean-right", factuality: "high", category: "regional", description: "UAE state-affiliated, Gulf perspective" },
  { id: "anadolu", name: "Anadolu Agency", country: "Turkey", countryCode: "TR", bias: "right", factuality: "medium", category: "regional", description: "Turkish state news agency" },
  { id: "tehran-times", name: "Tehran Times", country: "Iran", countryCode: "IR", bias: "right", factuality: "low", category: "regional", description: "Iranian state-affiliated English daily — read critically" },

  // OSINT / Defense
  { id: "bellingcat", name: "Bellingcat", country: "Netherlands", countryCode: "NL", bias: "lean-left", factuality: "very-high", category: "osint", rssUrl: "https://www.bellingcat.com/feed/", description: "Open source investigations collective" },
  { id: "warzone", name: "The War Zone", country: "United States", countryCode: "US", bias: "center", factuality: "high", category: "osint", description: "Military and defense analysis" },
  { id: "janes", name: "Janes", country: "United Kingdom", countryCode: "GB", bias: "center", factuality: "very-high", category: "osint", description: "Defense intelligence and analysis" },
  { id: "liveuamap", name: "Liveuamap", country: "Ukraine", countryCode: "UA", bias: "center", factuality: "high", category: "osint", description: "Real-time conflict mapping platform" },
  { id: "lwj", name: "Long War Journal", country: "United States", countryCode: "US", bias: "center", factuality: "high", category: "osint", rssUrl: "https://www.longwarjournal.org/feed", description: "Counterterrorism tracking and analysis" },
  { id: "syria-direct", name: "Syria Direct", country: "United States", countryCode: "US", bias: "center", factuality: "high", category: "osint", description: "On-the-ground Syria reporting with local correspondents" },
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

/** Hostnames allowed for GDELT filtering (admin panel seeds from this; max 10 for a tight default list). */
export const DEFAULT_TRUSTED_DOMAINS: string[] = [
  "reuters.com",
  "apnews.com",
  "bbc.co.uk",
  "bbc.com",
  "aljazeera.com",
  "france24.com",
  "dw.com",
  "middleeasteye.net",
  "haaretz.com",
  "bellingcat.com",
];

/** Default X handles for OSINT search (no @). OSINTDefender first per product requirement. */
export const DEFAULT_X_HANDLES: string[] = [
  "OSINTDefender",
  "sentdefender",
  "IntelCrab",
  "TheStudyofWar",
  "ELINTNews",
];
