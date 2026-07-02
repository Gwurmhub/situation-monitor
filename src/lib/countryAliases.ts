export interface CountryAliases {
  iso: string;
  aliases: string[];
  disqualifyingTitlePrefixes?: string[];
}

const ROUNDUP_PREFIXES = [
  "middle east",
  "mideast",
  "regional",
  "weekly briefing",
  "daily briefing",
  "world news",
  "world briefs",
  "world roundup",
  "this week",
  "news in brief",
];

export const COUNTRY_ALIASES: Record<string, CountryAliases> = {
  Iran: {
    iso: "IR",
    aliases: [
      "Iran",
      "Iranian",
      "Iranians",
      "Tehran",
      "Persian",
      "IRGC",
      "Revolutionary Guard",
      "Revolutionary Guards",
      "Quds Force",
      "Khamenei",
      "Pezeshkian",
      "Raisi",
      "Ahmadinejad",
      "Isfahan",
      "Natanz",
      "Fordow",
    ],
    disqualifyingTitlePrefixes: ROUNDUP_PREFIXES,
  },
  Israel: {
    iso: "IL",
    aliases: [
      "Israel",
      "Israeli",
      "Israelis",
      "Tel Aviv",
      "Jerusalem",
      "IDF",
      "Knesset",
      "Netanyahu",
      "Mossad",
      "Shin Bet",
      "Gaza",
      "West Bank",
      "Haifa",
      "Likud",
      "Ben Gvir",
    ],
    disqualifyingTitlePrefixes: ROUNDUP_PREFIXES,
  },
  Iraq: {
    iso: "IQ",
    aliases: [
      "Iraq",
      "Iraqi",
      "Iraqis",
      "Baghdad",
      "Mosul",
      "Basra",
      "Erbil",
      "Sadr",
      "Sudani",
      "PMF",
      "Popular Mobilization",
      "Kataib Hezbollah",
      "Kataib",
      "Hashd",
    ],
    disqualifyingTitlePrefixes: ROUNDUP_PREFIXES,
  },
  Syria: {
    iso: "SY",
    aliases: [
      "Syria",
      "Syrian",
      "Syrians",
      "Damascus",
      "Aleppo",
      "Homs",
      "Idlib",
      "Latakia",
      "Assad",
      "Sharaa",
      "al-Sharaa",
      "SDF",
      "HTS",
      "Hayat Tahrir",
      "Rojava",
    ],
    disqualifyingTitlePrefixes: ROUNDUP_PREFIXES,
  },
  Yemen: {
    iso: "YE",
    aliases: [
      "Yemen",
      "Yemeni",
      "Yemenis",
      "Sanaa",
      "Sana'a",
      "Aden",
      "Houthi",
      "Houthis",
      "Ansar Allah",
      "AnsarAllah",
      "STC",
      "Southern Transitional Council",
      "Hodeidah",
      "Hudaydah",
      "Taiz",
    ],
    disqualifyingTitlePrefixes: ROUNDUP_PREFIXES,
  },
  Lebanon: {
    iso: "LB",
    aliases: [
      "Lebanon",
      "Lebanese",
      "Beirut",
      "Hezbollah",
      "Hizbullah",
      "Hizballah",
      "Nasrallah",
      "Qassem",
      "UNIFIL",
      "Blue Line",
      "Bekaa",
      "Tripoli",
      "Tyre",
      "Sidon",
    ],
    disqualifyingTitlePrefixes: ROUNDUP_PREFIXES,
  },
};

export function getCountryAliases(country: string): CountryAliases | null {
  return COUNTRY_ALIASES[country] ?? null;
}

export function getAllOtherAliases(country: string): Array<{ country: string; aliases: string[] }> {
  const out: Array<{ country: string; aliases: string[] }> = [];
  for (const [name, entry] of Object.entries(COUNTRY_ALIASES)) {
    if (name === country) continue;
    out.push({ country: name, aliases: entry.aliases });
  }
  return out;
}

export function getIsoForCountry(country: string): string | null {
  return COUNTRY_ALIASES[country]?.iso ?? null;
}
