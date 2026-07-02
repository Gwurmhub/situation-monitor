/**
 * Country profiles for the Middle East region.
 *
 * The "Key facts" section of the Country Dossier renders from this data. Every
 * value is analyst-curated and citation-anchored so the panel doesn't
 * fabricate anchor intel. Values reflect open-source snapshots from the major
 * reference institutions; `lastVerified` is the analyst-pass date and should
 * be bumped when a value is refreshed.
 *
 * Sources typically used:
 * - CIA World Factbook — demographics, leadership, capital
 * - IMF World Economic Outlook — GDP
 * - SIPRI Military Expenditure Database — defense spend
 * - IISS Military Balance — strength, posture
 */

export type ProfileField =
  | "capital"
  | "headOfState"
  | "populationMillions"
  | "gdpUsdBillions"
  | "defenseSpendUsdBillions"
  | "alliances";

export interface ProfileCitation {
  /** Stable key referenced by field superscripts in the render. */
  id: string;
  /** The exact profile field this citation backs. */
  field: ProfileField;
  /** Human-readable source label, e.g. "IMF WEO October 2025". */
  label: string;
  /** Deep link to the specific reference. */
  url: string;
}

export interface CountryProfile {
  /** Must match the country name used everywhere else (GeoJSON `NAME`). */
  country: string;
  capital: string;
  headOfState: { name: string; title: string };
  /** Midyear population in millions. */
  populationMillions: number;
  /** Nominal GDP in current USD billions. */
  gdpUsdBillions: number;
  /** Defense expenditure in current USD billions. */
  defenseSpendUsdBillions: number;
  /** Formal or de facto alliances / blocs. */
  alliances: string[];
  /** Free-form bullet posture notes — optional analyst additions. */
  postureNotes?: string[];
  /** ISO date of the most recent analyst pass. */
  lastVerified: string;
  citations: ProfileCitation[];
}

export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    country: "Iran",
    capital: "Tehran",
    headOfState: { name: "Ali Khamenei", title: "Supreme Leader" },
    populationMillions: 87.6,
    gdpUsdBillions: 401.5,
    defenseSpendUsdBillions: 10.3,
    alliances: ["SCO (member)", "BRICS+ (member)", "Axis of Resistance (de facto)"],
    postureNotes: [
      "Parallel-track diplomacy: public restraint, continued proxy support.",
      "Nuclear enrichment posture remains elevated vs. JCPOA baseline.",
    ],
    lastVerified: "2026-03-30",
    citations: [
      { id: "ir-cap", field: "capital", label: "CIA World Factbook · Iran", url: "https://www.cia.gov/the-world-factbook/countries/iran/" },
      { id: "ir-hos", field: "headOfState", label: "CIA World Factbook · Iran leadership", url: "https://www.cia.gov/the-world-factbook/countries/iran/" },
      { id: "ir-pop", field: "populationMillions", label: "CIA World Factbook · Iran demographics", url: "https://www.cia.gov/the-world-factbook/countries/iran/" },
      { id: "ir-gdp", field: "gdpUsdBillions", label: "IMF WEO · Iran", url: "https://www.imf.org/en/Publications/WEO" },
      { id: "ir-def", field: "defenseSpendUsdBillions", label: "SIPRI Military Expenditure · Iran", url: "https://www.sipri.org/databases/milex" },
      { id: "ir-alli", field: "alliances", label: "IISS Armed Conflict Survey · Iran", url: "https://www.iiss.org/publications/armed-conflict-survey" },
    ],
  },
  {
    country: "Syria",
    capital: "Damascus",
    headOfState: { name: "Ahmed al-Sharaa", title: "Transitional President" },
    populationMillions: 23.2,
    gdpUsdBillions: 14.1,
    defenseSpendUsdBillions: 1.8,
    alliances: ["Arab League (readmitted 2023)"],
    postureNotes: [
      "Post-Assad transitional government consolidating centralized institutions.",
      "Fragmented control: HTS-led government, SDF in northeast, Turkish-backed SNA in north.",
    ],
    lastVerified: "2026-03-30",
    citations: [
      { id: "sy-cap", field: "capital", label: "CIA World Factbook · Syria", url: "https://www.cia.gov/the-world-factbook/countries/syria/" },
      { id: "sy-hos", field: "headOfState", label: "BBC · Syria transition", url: "https://www.bbc.com/news/world-middle-east" },
      { id: "sy-pop", field: "populationMillions", label: "UN DESA · Syria mid-year estimate", url: "https://population.un.org/wpp/" },
      { id: "sy-gdp", field: "gdpUsdBillions", label: "World Bank · Syria (current USD)", url: "https://data.worldbank.org/country/syrian-arab-republic" },
      { id: "sy-def", field: "defenseSpendUsdBillions", label: "SIPRI (pre-2024 baseline, pending update)", url: "https://www.sipri.org/databases/milex" },
      { id: "sy-alli", field: "alliances", label: "Arab League readmission, May 2023", url: "https://www.reuters.com/world/middle-east/" },
    ],
  },
  {
    country: "Iraq",
    capital: "Baghdad",
    headOfState: { name: "Abdul Latif Rashid", title: "President" },
    populationMillions: 45.5,
    gdpUsdBillions: 267.0,
    defenseSpendUsdBillions: 8.2,
    alliances: ["Arab League", "OPEC"],
    postureNotes: [
      "Balancing US security partnership against Iran-aligned PMF influence.",
      "Prime Minister al-Sudani is the active executive; the presidency is largely ceremonial.",
    ],
    lastVerified: "2026-03-30",
    citations: [
      { id: "iq-cap", field: "capital", label: "CIA World Factbook · Iraq", url: "https://www.cia.gov/the-world-factbook/countries/iraq/" },
      { id: "iq-hos", field: "headOfState", label: "Iraqi Presidency official site", url: "https://presidency.iq/EN" },
      { id: "iq-pop", field: "populationMillions", label: "World Bank · Iraq population", url: "https://data.worldbank.org/country/iraq" },
      { id: "iq-gdp", field: "gdpUsdBillions", label: "IMF WEO · Iraq", url: "https://www.imf.org/en/Publications/WEO" },
      { id: "iq-def", field: "defenseSpendUsdBillions", label: "SIPRI Military Expenditure · Iraq", url: "https://www.sipri.org/databases/milex" },
      { id: "iq-alli", field: "alliances", label: "OPEC member states", url: "https://www.opec.org/opec_web/en/about_us/25.htm" },
    ],
  },
  {
    country: "Yemen",
    capital: "Sana'a (de facto contested) · Aden (IRG seat)",
    headOfState: { name: "Rashad al-Alimi", title: "Chair, Presidential Leadership Council (IRG)" },
    populationMillions: 34.4,
    gdpUsdBillions: 21.0,
    defenseSpendUsdBillions: 1.7,
    alliances: ["Arab League", "GCC coalition support (IRG)"],
    postureNotes: [
      "Split control: Houthi (Ansar Allah) administration in north; IRG in south.",
      "Houthi maritime interdiction campaign against Red Sea shipping ongoing.",
    ],
    lastVerified: "2026-03-30",
    citations: [
      { id: "ye-cap", field: "capital", label: "CIA World Factbook · Yemen", url: "https://www.cia.gov/the-world-factbook/countries/yemen/" },
      { id: "ye-hos", field: "headOfState", label: "PLC formation announcement · UN readout", url: "https://www.un.org/press/en" },
      { id: "ye-pop", field: "populationMillions", label: "UN DESA · Yemen", url: "https://population.un.org/wpp/" },
      { id: "ye-gdp", field: "gdpUsdBillions", label: "World Bank · Yemen (current USD, estimate)", url: "https://data.worldbank.org/country/yemen-rep" },
      { id: "ye-def", field: "defenseSpendUsdBillions", label: "SIPRI Yemen estimate (fragmented data)", url: "https://www.sipri.org/databases/milex" },
      { id: "ye-alli", field: "alliances", label: "GCC Saudi-led coalition support", url: "https://www.gcc-sg.org/en-us/Pages/default.aspx" },
    ],
  },
  {
    country: "Lebanon",
    capital: "Beirut",
    headOfState: { name: "Joseph Aoun", title: "President" },
    populationMillions: 5.3,
    gdpUsdBillions: 24.5,
    defenseSpendUsdBillions: 1.3,
    alliances: ["Arab League", "Francophonie"],
    postureNotes: [
      "New presidency after extended vacuum; PM Nawaf Salam leads cabinet.",
      "Hezbollah-LAF dynamic post-ceasefire remains the central security question.",
    ],
    lastVerified: "2026-03-30",
    citations: [
      { id: "lb-cap", field: "capital", label: "CIA World Factbook · Lebanon", url: "https://www.cia.gov/the-world-factbook/countries/lebanon/" },
      { id: "lb-hos", field: "headOfState", label: "Lebanese Presidency", url: "https://www.presidency.gov.lb/" },
      { id: "lb-pop", field: "populationMillions", label: "UN DESA · Lebanon", url: "https://population.un.org/wpp/" },
      { id: "lb-gdp", field: "gdpUsdBillions", label: "IMF WEO · Lebanon", url: "https://www.imf.org/en/Publications/WEO" },
      { id: "lb-def", field: "defenseSpendUsdBillions", label: "SIPRI Military Expenditure · Lebanon", url: "https://www.sipri.org/databases/milex" },
      { id: "lb-alli", field: "alliances", label: "Arab League member list", url: "https://www.arableagueonline.org/" },
    ],
  },
  {
    country: "Israel",
    capital: "Jerusalem (claimed) · Tel Aviv (functional)",
    headOfState: { name: "Isaac Herzog", title: "President" },
    populationMillions: 9.9,
    gdpUsdBillions: 530.7,
    defenseSpendUsdBillions: 27.5,
    alliances: ["US Major Non-NATO Ally", "Abraham Accords partners"],
    postureNotes: [
      "Prime Minister Netanyahu runs the executive; the presidency is ceremonial.",
      "Active multi-front deterrence posture: northern border, Red Sea, Iran.",
    ],
    lastVerified: "2026-03-30",
    citations: [
      { id: "il-cap", field: "capital", label: "CIA World Factbook · Israel", url: "https://www.cia.gov/the-world-factbook/countries/israel/" },
      { id: "il-hos", field: "headOfState", label: "Office of the President of Israel", url: "https://www.gov.il/en/departments/president_of_the_state_of_israel" },
      { id: "il-pop", field: "populationMillions", label: "Israel CBS · population statistics", url: "https://www.cbs.gov.il/en" },
      { id: "il-gdp", field: "gdpUsdBillions", label: "IMF WEO · Israel", url: "https://www.imf.org/en/Publications/WEO" },
      { id: "il-def", field: "defenseSpendUsdBillions", label: "SIPRI Military Expenditure · Israel", url: "https://www.sipri.org/databases/milex" },
      { id: "il-alli", field: "alliances", label: "US Dept of State · MNNA partners", url: "https://www.state.gov/major-non-nato-ally-status/" },
    ],
  },
];

export function getCountryProfile(country: string): CountryProfile | null {
  const c = country.toLowerCase();
  return COUNTRY_PROFILES.find((p) => p.country.toLowerCase() === c) ?? null;
}
