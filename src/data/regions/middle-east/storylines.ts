import type { Storyline } from "@/types/storylines";

/**
 * Curated narrative arcs covering the Middle East region. Each storyline
 * threads together countries, factions, and a thin timeline of inflection
 * points so a reader can pivot from a single dossier to the broader arc.
 *
 * Editorial guidelines for adding entries:
 *   - 5–7 storylines max per region. Past that, the chip section becomes
 *     a wall and the layer loses its narrative weight.
 *   - Tagline must read like a magazine subhead, not a wire-headline.
 *   - keyEvents: newest event last; cap at ~6.
 *   - Country and faction lists must reference real entries in the
 *     region's data files (case-sensitive country names).
 */
export const MIDDLE_EAST_STORYLINES: Storyline[] = [
  {
    id: "iran-shadow-war",
    title: "Iran's shadow war on shipping",
    tagline:
      "From the Strait of Hormuz to the Bab el-Mandeb, Tehran and its proxies pressure the world's oil arteries.",
    status: "active",
    startedAt: "2023-11-19",
    lastUpdated: "2026-04-15",
    summary: [
      "Iran has spent years building a deniable maritime pressure campaign that runs from its own Gulf coastline to Yemen's Red Sea ports. The IRGC's Quds Force trains the operators; the Houthis deliver the strikes; Tehran keeps the receipts ambiguous.",
      "The Houthi anti-shipping campaign that began in late 2023 forced major shipping lines off the Suez route, rerouted oil tankers around Africa, and drew in US, UK, and EU naval task forces. A US-Houthi ceasefire in 2025 cooled the Red Sea, but harassment in the Gulf has continued.",
      "What to watch: Hormuz incidents involving IRGC fast boats, Houthi missile and drone batches, and any sign Iran is willing to escalate beyond plausible deniability if its own infrastructure is hit.",
    ],
    countries: ["Iran", "Yemen"],
    factionIds: ["irgc", "houthis"],
    keyEvents: [
      {
        date: "2023-11-19",
        headline: "Houthis seize the Galaxy Leader in the Red Sea",
        gloss:
          "Opening move of the Houthi anti-shipping campaign in solidarity with Hamas.",
        sourceLabel: "Reuters",
        sourceUrl: "https://www.reuters.com/world/middle-east/",
      },
      {
        date: "2024-01-12",
        headline: "First US/UK strikes on Houthi targets in Yemen",
        gloss:
          "Western coalition transitions from defense to deterrence; Houthis respond with deeper strikes.",
        sourceLabel: "BBC News",
        sourceUrl: "https://www.bbc.com/news/world/middle_east",
      },
      {
        date: "2025-05-06",
        headline: "US-Houthi ceasefire announced",
        gloss:
          "Red Sea traffic begins to recover but harassment of Israeli-linked shipping continues.",
      },
      {
        date: "2026-02-10",
        headline: "Hormuz tanker incident blamed on IRGC fast boats",
        gloss: "Suggests Tehran is testing escalation thresholds in its own backyard.",
      },
    ],
    citations: [
      {
        id: "reuters-redsea-coverage",
        label: "Reuters — Red Sea shipping coverage",
        url: "https://www.reuters.com/world/middle-east/",
      },
      {
        id: "centcom",
        label: "US CENTCOM operational updates",
        url: "https://www.centcom.mil/",
      },
      {
        id: "bellingcat-houthi",
        label: "Bellingcat — Houthi missile and drone OSINT",
        url: "https://www.bellingcat.com/",
      },
    ],
  },
  {
    id: "post-assad-syria",
    title: "Post-Assad Syria",
    tagline:
      "After 54 years of Assad rule, an HTS-led coalition runs Damascus — and every regional power is recalculating.",
    status: "active",
    startedAt: "2024-12-08",
    lastUpdated: "2026-03-22",
    summary: [
      "The HTS-led offensive of late 2024 collapsed the Assad government in days. Ahmad al-Sharaa's interim government has tried to project moderation while inheriting a country split between HTS-controlled centre, SDF-controlled north-east, and SNA-influenced north-west.",
      "Iran's land bridge to Lebanon, which ran through Syria for over a decade, is broken. IRGC and Hezbollah personnel withdrew under fire; Russian assets at Hmeimim and Tartus pulled back to a minimal footprint.",
      "What to watch: HTS treatment of minorities, the SDF/Turkey friction in the north, whether Western capitals lift sanctions on Damascus, and any move by Iran to rebuild its supply lines through alternative routes.",
    ],
    countries: ["Syria", "Iran", "Lebanon"],
    factionIds: ["hts", "sdf", "sna", "irgc", "hezbollah"],
    keyEvents: [
      {
        date: "2024-11-27",
        headline: "HTS launches Operation Deterrence of Aggression from Idlib",
        gloss: "Begins the offensive that would reach Aleppo within days.",
      },
      {
        date: "2024-12-08",
        headline: "Assad flees; HTS enters Damascus",
        gloss:
          "End of 54 years of Assad family rule. Hezbollah and IRGC withdraw from Syrian territory.",
      },
      {
        date: "2025-01-29",
        headline: "Al-Sharaa named interim president",
        gloss: "HTS pivots from insurgent posture to governance project.",
      },
      {
        date: "2025-09-10",
        headline: "First UN-monitored elections promised within four years",
      },
      {
        date: "2026-02-04",
        headline: "Turkish-SDF clashes resume around Manbij",
        gloss:
          "Tests whether the new Damascus government can contain the Kurdish question.",
      },
    ],
    citations: [
      {
        id: "isw-syria",
        label: "Institute for the Study of War — Syria coverage",
        url: "https://www.understandingwar.org/",
      },
      {
        id: "bbc-syria",
        label: "BBC News — Syria coverage",
        url: "https://www.bbc.com/news/world/middle_east",
      },
      {
        id: "almonitor-syria",
        label: "Al-Monitor — Damascus political analysis",
        url: "https://www.al-monitor.com/",
      },
    ],
  },
  {
    id: "northern-front",
    title: "Israel's northern front",
    tagline:
      "The 2024 Israel–Hezbollah war, the ceasefire, and the question of what Hezbollah looks like after Nasrallah.",
    status: "watching",
    startedAt: "2023-10-08",
    lastUpdated: "2026-04-12",
    summary: [
      "What started as cross-border exchanges in solidarity with Hamas escalated into a full Israel–Hezbollah war by autumn 2024. Israeli air and ground operations decapitated Hezbollah's senior leadership; Hezbollah's southern Lebanon arsenal was significantly degraded.",
      "A US-brokered ceasefire in late 2024 created a 60-day buffer along the Litani policed by an enlarged Lebanese Armed Forces presence and UNIFIL. The Lebanese government has been pressing Hezbollah to disarm, with mixed results.",
      "What to watch: any Hezbollah reconstitution in the Bekaa, Israeli strikes against rebuilding shipments, the new Lebanese government's leverage over Hezbollah, and whether the ceasefire holds without new monitoring.",
    ],
    countries: ["Israel", "Lebanon"],
    factionIds: ["idf", "hezbollah", "unifil"],
    keyEvents: [
      {
        date: "2023-10-08",
        headline: "Hezbollah opens supporting front from south Lebanon",
      },
      {
        date: "2024-09-27",
        headline: "Hassan Nasrallah killed in Beirut strike",
        gloss:
          "Decapitation of Hezbollah's senior leadership shifts the strategic balance.",
      },
      {
        date: "2024-10-01",
        headline: "Israeli ground operation into south Lebanon begins",
      },
      {
        date: "2024-11-27",
        headline: "Israel–Hezbollah ceasefire takes effect",
      },
      {
        date: "2025-08-05",
        headline: "Lebanese cabinet approves disarmament plan",
        gloss: "Tests whether a non-Hezbollah government can enforce Resolution 1701.",
      },
    ],
    citations: [
      {
        id: "idf-spokesman",
        label: "IDF Spokesperson",
        url: "https://www.idf.il/en/",
      },
      {
        id: "haaretz-northern",
        label: "Haaretz — northern front coverage",
        url: "https://www.haaretz.com/",
      },
      {
        id: "reuters-lebanon",
        label: "Reuters — Lebanon political coverage",
        url: "https://www.reuters.com/world/middle-east/",
      },
    ],
  },
  {
    id: "gaza-war",
    title: "Gaza war and aftermath",
    tagline:
      "Eighteen months that re-drew Israeli politics, Palestinian governance, and the regional alignment around the Saudi normalization track.",
    status: "frozen",
    startedAt: "2023-10-07",
    lastUpdated: "2026-03-30",
    summary: [
      "The October 7, 2023 Hamas attack and Israel's subsequent campaign in Gaza reshaped almost every other arc on this board. The war's casualties, hostage diplomacy, and infrastructure destruction are the dominant facts shaping the region.",
      "A phased hostage-and-ceasefire deal in 2025 paused the heaviest fighting. Reconstruction is contested between a weakened Hamas, a discredited PA, and a parade of regional and Western proposals. Saudi-Israeli normalization talks remain on ice pending a credible Palestinian political track.",
      "What to watch: ceasefire durability, who actually administers Gaza, Israeli coalition stability, and whether the Saudi-Israeli normalization track resumes.",
    ],
    countries: ["Israel"],
    factionIds: ["idf", "hamas", "pa"],
    keyEvents: [
      {
        date: "2023-10-07",
        headline: "Hamas-led attack on southern Israel",
      },
      {
        date: "2023-10-27",
        headline: "Israeli ground operation in Gaza begins",
      },
      {
        date: "2024-05-06",
        headline: "Israeli operations in Rafah",
      },
      {
        date: "2025-01-19",
        headline: "Phase-one ceasefire and hostage deal takes effect",
      },
      {
        date: "2025-10-08",
        headline: "Comprehensive hostage-release framework announced",
      },
    ],
    citations: [
      {
        id: "icj-sa-israel",
        label: "ICJ — South Africa v. Israel filings",
        url: "https://www.icj-cij.org/",
      },
      {
        id: "ohchr-gaza",
        label: "OHCHR — Gaza casualty reporting",
        url: "https://www.ohchr.org/",
      },
      {
        id: "haaretz-gaza",
        label: "Haaretz — Gaza coverage",
        url: "https://www.haaretz.com/",
      },
    ],
  },
  {
    id: "iraq-balancing",
    title: "Iraq's tightrope between Washington and Tehran",
    tagline:
      "Sudani's government tries to keep US troops, manage the PMF, and avoid being a battleground for someone else's war.",
    status: "watching",
    startedAt: "2023-10-15",
    lastUpdated: "2026-04-02",
    summary: [
      "Iraq sits at the seam between US Central Command's regional posture and Iran's Axis of Resistance. PMF factions tied to Tehran have repeatedly attacked US bases since 2023; US strikes have answered in kind. The Sudani government's job is to keep both patrons engaged without letting Iraq become the kinetic theatre.",
      "The collapse of Assad in Syria broke a key Iranian supply route through Iraq, recalibrating the political math inside Baghdad. Kurdish-Baghdad tensions over budget and oil exports continue to flare in parallel.",
      "What to watch: status of US troops, attacks on US bases, the Federal Court budget rulings on the KRG, and any move by Sudani's coalition to formally absorb or constrain the PMF.",
    ],
    countries: ["Iraq", "Iran"],
    factionIds: ["pmf", "irgc", "peshmerga"],
    keyEvents: [
      {
        date: "2024-01-28",
        headline: "Tower 22 drone strike kills three US troops",
        gloss:
          "Largest US loss in the Iraq–Jordan border area since 2020, attributed to PMF-aligned actors.",
      },
      {
        date: "2024-09-27",
        headline: "Joint US–Iraqi statement on phased force-posture transition",
      },
      {
        date: "2025-02-12",
        headline: "Federal court rejects KRG independent oil export framework",
      },
      {
        date: "2026-02-18",
        headline: "Sudani government coalition reshuffles after Iran fallout",
      },
    ],
    citations: [
      {
        id: "lwj-iraq",
        label: "Long War Journal — Iraq attacks tracking",
        url: "https://www.longwarjournal.org/",
      },
      {
        id: "almonitor-iraq",
        label: "Al-Monitor — Iraq political analysis",
        url: "https://www.al-monitor.com/",
      },
      {
        id: "reuters-iraq",
        label: "Reuters — Iraq coverage",
        url: "https://www.reuters.com/world/middle-east/",
      },
    ],
  },
];

export function getStoryline(id: string): Storyline | null {
  return MIDDLE_EAST_STORYLINES.find((s) => s.id === id) ?? null;
}

export function storylinesForCountry(country: string): Storyline[] {
  const lower = country.toLowerCase();
  return MIDDLE_EAST_STORYLINES.filter((s) =>
    s.countries.some((c) => c.toLowerCase() === lower),
  );
}
