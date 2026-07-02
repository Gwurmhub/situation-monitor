/**
 * Curated glossary of acronyms and shorthand used in Middle East reporting.
 *
 * Surfaces a Crusader-Kings-style hover popover when these terms appear in
 * dossier text (summaries, sub-indicator notes, analyst gloss). Keep entries
 * tight: a one-line definition the layman can read in a beat, plus an
 * optional second line for context.
 *
 * Convention:
 *   - `term` is the literal string we match (case-sensitive)
 *   - `aka` lists alternate forms also matched (also case-sensitive)
 *   - Use full org name in `title`; the gloss should not repeat the acronym
 */

export interface GlossaryEntry {
  term: string;
  aka?: string[];
  title: string;
  gloss: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: "IRGC",
    title: "Islamic Revolutionary Guard Corps",
    gloss:
      "Iran's parallel military, reporting to the Supreme Leader. Runs the missile program, foreign proxies, and a major share of the economy.",
  },
  {
    term: "Quds Force",
    aka: ["IRGC-QF", "QF"],
    title: "Quds Force",
    gloss:
      "External operations arm of the IRGC. Trains, funds, and arms allied militias from Lebanon to Yemen.",
  },
  {
    term: "IDF",
    title: "Israel Defense Forces",
    gloss:
      "Israel's combined armed forces. Includes ground, air, and naval branches plus mandatory reserves.",
  },
  {
    term: "Mossad",
    title: "Mossad",
    gloss:
      "Israel's foreign intelligence service. Best known for clandestine operations abroad.",
  },
  {
    term: "Shin Bet",
    aka: ["Shabak"],
    title: "Shin Bet",
    gloss: "Israel's internal security service. Counterterrorism inside Israel and the territories.",
  },
  {
    term: "Hezbollah",
    title: "Hezbollah",
    gloss:
      "Lebanese Shia political party and armed group. Iran's most established proxy; large rocket arsenal.",
  },
  {
    term: "Hamas",
    title: "Hamas",
    gloss:
      "Palestinian Islamist movement governing Gaza since 2007. Designated a terrorist group by the US, EU, UK, Israel.",
  },
  {
    term: "PIJ",
    title: "Palestinian Islamic Jihad",
    gloss:
      "Smaller, more militant Palestinian armed group operating in Gaza and the West Bank, separate from Hamas.",
  },
  {
    term: "Houthis",
    aka: ["Ansar Allah"],
    title: "Houthi movement",
    gloss:
      "Yemeni Zaydi-Shia movement controlling Sanaa. Has launched cross-Red-Sea attacks on shipping since 2023.",
  },
  {
    term: "HTS",
    title: "Hayat Tahrir al-Sham",
    gloss:
      "Sunni Islamist coalition that ruled Idlib and led the December 2024 offensive that toppled Assad. Led by Ahmad al-Sharaa.",
  },
  {
    term: "SDF",
    title: "Syrian Democratic Forces",
    gloss: "Kurdish-led, US-backed coalition holding much of north-east Syria.",
  },
  {
    term: "PKK",
    title: "Kurdistan Workers' Party",
    gloss:
      "Kurdish militant group designated a terrorist organization by Turkey, the US, and EU. Long insurgency inside Turkey.",
  },
  {
    term: "PMF",
    aka: ["Hashd al-Shaabi"],
    title: "Popular Mobilization Forces",
    gloss:
      "Umbrella for Iraqi Shia militias, many tied to Iran. Officially part of Iraqi state forces since 2016.",
  },
  {
    term: "JCPOA",
    title: "Joint Comprehensive Plan of Action",
    gloss:
      "2015 nuclear deal between Iran and the P5+1. The US withdrew in 2018; the deal has been moribund since.",
  },
  {
    term: "IAEA",
    title: "International Atomic Energy Agency",
    gloss:
      "UN nuclear watchdog. Verifies declarations, inspects sites, flags non-cooperation.",
  },
  {
    term: "GCC",
    title: "Gulf Cooperation Council",
    gloss:
      "Political-economic union of Saudi Arabia, UAE, Kuwait, Qatar, Bahrain, and Oman.",
  },
  {
    term: "OPEC+",
    aka: ["OPEC"],
    title: "OPEC+",
    gloss:
      "Cartel of major oil producers, led by Saudi Arabia and Russia, that coordinates output to manage prices.",
  },
  {
    term: "CENTCOM",
    title: "US Central Command",
    gloss:
      "US combatant command responsible for the Middle East, the Levant, and parts of Central Asia.",
  },
  {
    term: "NATO",
    title: "North Atlantic Treaty Organization",
    gloss: "32-member transatlantic military alliance founded in 1949.",
  },
  {
    term: "UNSC",
    title: "UN Security Council",
    gloss:
      "Five permanent + ten elected members; the only UN body that can authorize binding action.",
  },
  {
    term: "UNRWA",
    title: "UN Relief and Works Agency",
    gloss:
      "UN agency providing services to Palestinian refugees in Gaza, the West Bank, Jordan, Lebanon, and Syria.",
  },
  {
    term: "Strait of Hormuz",
    title: "Strait of Hormuz",
    gloss:
      "Narrow chokepoint between Iran and Oman that carries roughly a fifth of global oil shipments.",
  },
  {
    term: "Bab el-Mandeb",
    aka: ["Bab al-Mandab", "Bab al-Mandeb"],
    title: "Bab el-Mandeb",
    gloss:
      "Strait between Yemen and Djibouti linking the Red Sea to the Gulf of Aden — gateway to the Suez route.",
  },
  {
    term: "Suez Canal",
    title: "Suez Canal",
    gloss:
      "Egyptian artificial waterway joining the Mediterranean and Red Sea — ~12% of global trade in normal years.",
  },
  {
    term: "ISR",
    title: "Intelligence, Surveillance, and Reconnaissance",
    gloss:
      "Catch-all term for sensors, satellites, and aircraft that build the picture before kinetic operations.",
  },
  {
    term: "MOIS",
    title: "Iran Ministry of Intelligence and Security",
    gloss:
      "Iran's civilian intelligence service. Runs in parallel with the IRGC's own intelligence organization.",
  },
  {
    term: "Saraya al-Quds",
    title: "Al-Quds Brigades",
    gloss: "Armed wing of Palestinian Islamic Jihad.",
  },
  {
    term: "Kataib Hezbollah",
    aka: ["KH"],
    title: "Kata'ib Hezbollah",
    gloss:
      "Iraqi Shia militia, part of the PMF and tightly aligned with Iran's IRGC. Distinct from Lebanon's Hezbollah.",
  },
];

const TERM_INDEX = (() => {
  const map = new Map<string, GlossaryEntry>();
  for (const entry of GLOSSARY) {
    map.set(entry.term, entry);
    for (const a of entry.aka ?? []) map.set(a, entry);
  }
  return map;
})();

export function getGlossaryEntry(term: string): GlossaryEntry | null {
  return TERM_INDEX.get(term) ?? null;
}

/** All match-strings (term + aka) sorted longest-first so multi-word terms beat
 * single-word ones (e.g. "Quds Force" beats "Quds"). */
export function glossaryMatchStrings(): string[] {
  const out: string[] = [];
  for (const e of GLOSSARY) {
    out.push(e.term);
    if (e.aka) out.push(...e.aka);
  }
  return out.sort((a, b) => b.length - a.length);
}
