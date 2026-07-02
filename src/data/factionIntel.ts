export interface Citation {
  id: string;
  label: string;
  url?: string;
  /** Matches a trusted domain in sources.ts so the /sources page can highlight it. */
  sourceDomain?: string;
}

export interface FactionIntel {
  id: string;
  fullName: string;
  shortName: string;
  color: string;
  insigniaUrl: string;
  leaderName: string;
  leaderTitle: string;
  leaderPhotoUrl: string;
  founded: string;
  designation: string;
  allegiance: string;
  estimatedStrength: string;
  keyCapabilities: string[];
  areaOfOperations: string;
  fundingSources: string;
  strategicObjectives: string;
  threatLevel: "CRITICAL" | "HIGH" | "ELEVATED" | "MODERATE" | "LOW";
  recentActivity: string;
  backgroundSummary: string;
  /** Optional footnote citations surfaced in FactionDossier. */
  citations?: Citation[];
}

const FACTIONS: FactionIntel[] = [
  // ────────── IRAN ──────────
  {
    id: "irgc",
    fullName: "Islamic Revolutionary Guard Corps",
    shortName: "IRGC",
    color: "#b71c1c",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Seal_of_the_Army_of_the_Guardians_of_the_Islamic_Revolution.svg/200px-Seal_of_the_Army_of_the_Guardians_of_the_Islamic_Revolution.svg.png",
    leaderName: "Hossein Salami",
    leaderTitle: "Commander-in-Chief",
    leaderPhotoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Hossein_Salami_in_2019.jpg/220px-Hossein_Salami_in_2019.jpg",
    founded: "1979",
    designation: "FTO (US), Military (Iran)",
    allegiance: "Supreme Leader Khamenei",
    estimatedStrength: "190,000 active + 600,000 Basij reserves",
    keyCapabilities: [
      "Ballistic & cruise missile arsenal (3,000+ missiles)",
      "Naval fast-attack craft and anti-ship missiles",
      "Quds Force external operations",
      "Drone warfare (Shahed series)",
      "Proxy network across Middle East",
    ],
    areaOfOperations: "Iran (nationwide), with Quds Force ops in Iraq, Syria, Lebanon, Yemen",
    fundingSources: "Iranian state budget, economic holdings ($20B+ portfolio), oil smuggling",
    strategicObjectives: "Regime preservation, regional deterrence, expansion of Axis of Resistance, nuclear program protection",
    threatLevel: "CRITICAL",
    recentActivity: "Ongoing naval exercises in Strait of Hormuz; drone transfers to Houthi forces; ballistic missile tests in eastern ranges",
    backgroundSummary: "The IRGC is Iran's most powerful military institution, operating parallel to the conventional Artesh. It controls a vast economic empire, oversees Iran's ballistic missile program, and projects power through its Quds Force — directing proxy forces from Hezbollah to the Houthis. Designated a Foreign Terrorist Organization by the United States since 2019.",
    citations: [
      { id: "fto", label: "US State Dept FTO designation (2019)", url: "https://www.state.gov/designation-of-the-islamic-revolutionary-guard-corps/", sourceDomain: "state.gov" },
      { id: "reuters-hormuz", label: "Reuters — Hormuz naval exercises coverage", url: "https://www.reuters.com/world/middle-east/", sourceDomain: "reuters.com" },
      { id: "jane-ob", label: "Janes — IRGC order of battle profile", sourceDomain: "janes.com" },
    ],
  },
  {
    id: "kurdish-iran",
    fullName: "Kurdish Forces (PJAK / KDPI)",
    shortName: "Kurdish",
    color: "#f9a825",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/PJAK_Flag.svg/200px-PJAK_Flag.svg.png",
    leaderName: "Zilan Vejin (PJAK)",
    leaderTitle: "Co-Chair",
    leaderPhotoUrl: "",
    founded: "2004 (PJAK)",
    designation: "Separatist / Insurgent",
    allegiance: "Kurdish autonomy movement, PKK affiliated",
    estimatedStrength: "3,000–5,000 fighters",
    keyCapabilities: [
      "Mountain guerrilla warfare",
      "IED and ambush operations",
      "Cross-border infiltration from Iraq",
      "Social media propaganda",
    ],
    areaOfOperations: "Kurdistan, Kermanshah, West Azerbaijan provinces (Iran-Iraq border region)",
    fundingSources: "Diaspora donations, smuggling networks, PKK resource sharing",
    strategicObjectives: "Kurdish self-determination, democratic confederalism in Iranian Kurdistan",
    threatLevel: "MODERATE",
    recentActivity: "Periodic clashes with IRGC border forces; cross-border incidents from Qandil mountains",
    backgroundSummary: "PJAK (Party for Free Life of Kurdistan) is the Iranian branch of the broader Kurdish insurgency linked to the PKK. Operating from mountain bases along the Iraq-Iran border, they conduct periodic guerrilla operations against IRGC forces. The KDPI, an older party, occasionally conducts armed resistance.",
  },
  {
    id: "baluchi",
    fullName: "Jaish al-Adl",
    shortName: "Jaish al-Adl",
    color: "#2d2d2d",
    insigniaUrl: "",
    leaderName: "Salahuddin Farooqui",
    leaderTitle: "Commander",
    leaderPhotoUrl: "",
    founded: "2012",
    designation: "Terrorist (Iran, some intl.)",
    allegiance: "Sunni Baloch separatism",
    estimatedStrength: "1,000–2,000 fighters",
    keyCapabilities: [
      "Cross-border raids from Pakistan",
      "Kidnapping operations",
      "IED attacks on security convoys",
      "Suicide bombings",
    ],
    areaOfOperations: "Sistan-Baluchestan province, Iran-Pakistan border zone",
    fundingSources: "Drug trafficking, smuggling, foreign donations",
    strategicObjectives: "Baloch autonomy, resistance to Shia governance",
    threatLevel: "ELEVATED",
    recentActivity: "Multiple attacks on IRGC border outposts; kidnapping of security personnel",
    backgroundSummary: "Jaish al-Adl (Army of Justice) is a Sunni Baloch militant group successor to Jundallah. Operating in Iran's remote southeastern Sistan-Baluchestan province, they exploit ethnic Baloch grievances and the porous Pakistan border to stage attacks against Iranian security forces.",
  },

  // ────────── SYRIA ──────────
  {
    id: "hts",
    fullName: "Hay'at Tahrir al-Sham",
    shortName: "HTS",
    color: "#2e7d32",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Coat_of_arms_of_the_Syrian_Salvation_Government.svg/200px-Coat_of_arms_of_the_Syrian_Salvation_Government.svg.png",
    leaderName: "Abu Mohammed al-Julani",
    leaderTitle: "General Commander",
    leaderPhotoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Abu_Mohammed_al-Julani_VOA.png/220px-Abu_Mohammed_al-Julani_VOA.png",
    founded: "2017 (from Jabhat Fateh al-Sham / al-Nusra)",
    designation: "FTO (US, UN), de facto gov. in Idlib",
    allegiance: "Independent Islamist, former al-Qaeda affiliate",
    estimatedStrength: "12,000–15,000 fighters",
    keyCapabilities: [
      "Conventional infantry and armor",
      "Drone reconnaissance and strike",
      "Governance infrastructure (Syrian Salvation Government)",
      "ATGM and MANPADS capability",
    ],
    areaOfOperations: "Idlib province, western Aleppo countryside, northern Hama",
    fundingSources: "Taxation in controlled territory, border crossings, foreign donations",
    strategicObjectives: "Consolidate governance in northwest Syria, gain international legitimacy, eventual nationwide control",
    threatLevel: "HIGH",
    recentActivity: "Continued governance consolidation; periodic skirmishes with SNA; defensive posture against residual regime forces",
    backgroundSummary: "HTS evolved from al-Qaeda's Syrian franchise (Jabhat al-Nusra) into the dominant military and governance force in northwest Syria. Under al-Julani's leadership, it has sought to rebrand from its jihadist origins, establishing civil institutions and courts. Despite remaining on terrorism lists, it administers a population of ~4 million people.",
  },
  {
    id: "sdf",
    fullName: "Syrian Democratic Forces",
    shortName: "SDF",
    color: "#f9a825",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Seal_of_the_Syrian_Democratic_Forces.svg/200px-Seal_of_the_Syrian_Democratic_Forces.svg.png",
    leaderName: "Mazloum Abdi",
    leaderTitle: "General Commander",
    leaderPhotoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Mazloum_Abdi.png/220px-Mazloum_Abdi.png",
    founded: "2015",
    designation: "US partner force; Terrorist (Turkey)",
    allegiance: "AANES (Autonomous Administration), US Coalition",
    estimatedStrength: "100,000+ fighters (incl. YPG/YPJ core)",
    keyCapabilities: [
      "Combined arms operations",
      "Counter-ISIS expertise",
      "US-trained special operations units",
      "Administration of NE Syria oil fields",
    ],
    areaOfOperations: "Northeast Syria (Hasakah, Raqqa, Deir ez-Zor governorates)",
    fundingSources: "Oil revenue from NE Syria fields, US military support, taxation",
    strategicObjectives: "Kurdish autonomy within a federal Syria, counter-ISIS operations, territorial defense against Turkey",
    threatLevel: "LOW",
    recentActivity: "Counter-ISIS operations in Deir ez-Zor desert; defensive deployments against Turkish threats; internal governance reforms",
    backgroundSummary: "The SDF is a multi-ethnic coalition dominated by the Kurdish YPG/YPJ. Formed with US support to fight ISIS, it became the most effective ground force against the caliphate. It now governs ~30% of Syria through the Autonomous Administration (AANES), controls key oil fields, and hosts US military bases, making it a critical node in the regional power balance.",
  },
  {
    id: "sna",
    fullName: "Syrian National Army",
    shortName: "SNA",
    color: "#e65100",
    insigniaUrl: "",
    leaderName: "Multiple faction commanders",
    leaderTitle: "Turkish-directed operations",
    leaderPhotoUrl: "",
    founded: "2017 (rebranded)",
    designation: "Turkish-backed armed opposition",
    allegiance: "Turkey, Syrian Interim Government",
    estimatedStrength: "50,000–80,000 fighters",
    keyCapabilities: [
      "Turkish-supplied armor and artillery",
      "UAV-coordinated operations",
      "Military police formations",
      "Cross-border logistics from Turkey",
    ],
    areaOfOperations: "Northern Aleppo, Afrin, Ras al-Ayn/Tal Abyad corridor",
    fundingSources: "Turkish military support, border trade revenue, taxation",
    strategicObjectives: "Maintain Turkish buffer zone, counter-SDF/YPG, resettle refugees in controlled areas",
    threatLevel: "MODERATE",
    recentActivity: "Periodic shelling exchanges with SDF; internal faction disputes; joint patrols with Turkish military",
    backgroundSummary: "The SNA is an umbrella of Turkey-backed Syrian opposition factions. While nominally unified, it comprises dozens of groups with varying ideologies. Turkey uses the SNA as its primary ground force for operations in northern Syria, creating a buffer zone to prevent Kurdish contiguity along its border.",
  },
  {
    id: "isis-remnant",
    fullName: "Islamic State of Iraq and the Levant",
    shortName: "ISIS",
    color: "#1a1a1a",
    insigniaUrl: "",
    leaderName: "Abu Hafs al-Hashimi al-Qurashi",
    leaderTitle: "Caliph (self-proclaimed)",
    leaderPhotoUrl: "",
    founded: "2013 (as ISIL; roots to 2004)",
    designation: "FTO (Global consensus)",
    allegiance: "None — operates as clandestine insurgency",
    estimatedStrength: "5,000–10,000 fighters (Iraq + Syria combined)",
    keyCapabilities: [
      "Desert guerrilla warfare",
      "IED networks and sleeper cells",
      "Assassination and kidnapping campaigns",
      "Social media recruitment and propaganda",
    ],
    areaOfOperations: "Syrian Badia desert, Deir ez-Zor, Homs desert; Iraqi western Anbar, Diyala, Kirkuk",
    fundingSources: "Extortion networks, smuggling, kidnap-for-ransom, residual financial reserves",
    strategicObjectives: "Reconstitute the caliphate, destabilize governance in liberated areas, global terror attacks",
    threatLevel: "HIGH",
    recentActivity: "Increased ambushes on SDF and ISF convoys; sleeper cell activations in displacement camps; cross-border desert operations",
    backgroundSummary: "Despite losing its territorial caliphate in 2019, ISIS maintains a dangerous insurgent presence across the Iraq-Syria border region. Operating from desert caves and urban sleeper cells, it conducts hundreds of attacks annually — assassinations, IEDs, hit-and-run raids. The group retains significant funds and continues recruiting through encrypted networks.",
  },

  // ────────── IRAQ ──────────
  {
    id: "pmf",
    fullName: "Popular Mobilization Forces (al-Hashd al-Shaabi)",
    shortName: "PMF",
    color: "#2e7d32",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Popular_Mobilization_Forces_Seal.svg/200px-Popular_Mobilization_Forces_Seal.svg.png",
    leaderName: "Falih al-Fayyadh",
    leaderTitle: "Chairman",
    leaderPhotoUrl: "",
    founded: "2014",
    designation: "Iraqi state paramilitary; some factions sanctioned",
    allegiance: "Officially Iraqi state; key factions aligned with Iran/IRGC",
    estimatedStrength: "100,000–160,000 fighters across 60+ brigades",
    keyCapabilities: [
      "Iranian-supplied ballistic missiles and rockets",
      "Drone strike capability (Shahed-type)",
      "Anti-armor and IED expertise",
      "Intelligence networks throughout Iraq",
      "Attacks on US bases and assets",
    ],
    areaOfOperations: "Central Iraq (Diyala, Saladin, Baghdad belts), with influence nationwide",
    fundingSources: "Iraqi government budget, Iranian funding, business interests, checkpoints",
    strategicObjectives: "Expand Iranian influence in Iraq, compel US withdrawal, control economic corridors",
    threatLevel: "CRITICAL",
    recentActivity: "Drone and rocket attacks on US bases; increased presence along Syria border; political maneuvering in Iraqi parliament",
    backgroundSummary: "The PMF is an umbrella of predominantly Shia paramilitary groups formed to fight ISIS. While officially under Iraqi state command, the most powerful factions — Kataib Hezbollah, Asaib Ahl al-Haq, Badr Organization — answer to Iran's IRGC. They represent the most direct Iranian lever of influence inside Iraq and have repeatedly attacked US forces.",
    citations: [
      { id: "treasury-kh", label: "US Treasury sanctions — Kataib Hezbollah", url: "https://home.treasury.gov/", sourceDomain: "treasury.gov" },
      { id: "lwj-pmf", label: "Long War Journal — PMF mapping", sourceDomain: "longwarjournal.org" },
      { id: "almonitor-ambassador", label: "Al-Monitor — Iraqi political balancing analyses", sourceDomain: "al-monitor.com" },
    ],
  },
  {
    id: "peshmerga",
    fullName: "Kurdish Peshmerga Forces",
    shortName: "Peshmerga",
    color: "#f9a825",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Coat_of_arms_of_Kurdistan.svg/200px-Coat_of_arms_of_Kurdistan.svg.png",
    leaderName: "Masrour Barzani (PM, KRG)",
    leaderTitle: "Prime Minister, KRG",
    leaderPhotoUrl: "",
    founded: "1943 (modern form 1961)",
    designation: "Official regional military",
    allegiance: "Kurdistan Regional Government (KRG)",
    estimatedStrength: "150,000–200,000 fighters",
    keyCapabilities: [
      "Mountain and defensive warfare",
      "US/Coalition-trained brigades",
      "Anti-ISIS combat experience",
      "Light infantry operations",
    ],
    areaOfOperations: "Kurdistan Region of Iraq (Erbil, Sulaymaniyah, Duhok, disputed territories)",
    fundingSources: "KRG budget (oil revenue), US security assistance",
    strategicObjectives: "Defend Kurdistan autonomy, secure disputed territories (Kirkuk), counter-ISIS",
    threatLevel: "LOW",
    recentActivity: "Joint counter-ISIS operations with ISF; border security deployments; internal KDP-PUK coordination",
    backgroundSummary: "The Peshmerga are the armed forces of the Kurdistan Regional Government. Divided between KDP (Barzani) and PUK (Talabani) loyalist brigades, they played a crucial role in the war against ISIS. They maintain a tense relationship with Baghdad over disputed territories and oil revenue sharing.",
  },

  // ────────── YEMEN ──────────
  {
    id: "houthis",
    fullName: "Ansar Allah (Houthi Movement)",
    shortName: "Houthis",
    color: "#c62828",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Emblem_of_Ansar_Allah.svg/200px-Emblem_of_Ansar_Allah.svg.png",
    leaderName: "Abdul-Malik al-Houthi",
    leaderTitle: "Leader of Ansar Allah",
    leaderPhotoUrl: "",
    founded: "1992 (armed conflict from 2004)",
    designation: "FTO (US), de facto authority in N. Yemen",
    allegiance: "Iran (arms and advisory support)",
    estimatedStrength: "100,000–200,000 fighters",
    keyCapabilities: [
      "Iranian-supplied ballistic and cruise missiles",
      "Long-range drone strikes (Shahed, Samad)",
      "Anti-ship missiles targeting Red Sea shipping",
      "Naval mines and explosive sea drones",
      "Urban warfare in Yemeni highlands",
    ],
    areaOfOperations: "Northern and western Yemen (Sanaa, Hodeidah, Saada); Red Sea/Gulf of Aden maritime",
    fundingSources: "Iranian arms transfers, taxation in controlled areas, fuel imports, smuggling",
    strategicObjectives: "Consolidate control of northern Yemen, break the blockade, target Israel and Gulf states, dominate Red Sea",
    threatLevel: "CRITICAL",
    recentActivity: "Sustained anti-shipping campaign in Red Sea; ballistic missile launches toward Israel; US/UK retaliatory strikes ongoing",
    backgroundSummary: "The Houthis transformed from a tribal Zaydi Shia revival movement into one of Iran's most capable proxy forces. Controlling Sanaa and most of Yemen's populated northwest, they have developed a formidable missile and drone arsenal that threatens global shipping through the Bab el-Mandeb strait. Their anti-shipping campaign since late 2023 has disrupted 15% of global trade.",
    citations: [
      { id: "reuters-redsea", label: "Reuters — Red Sea shipping disruption coverage", url: "https://www.reuters.com/world/middle-east/", sourceDomain: "reuters.com" },
      { id: "bellingcat-launches", label: "Bellingcat — Houthi missile and drone OSINT", url: "https://www.bellingcat.com/", sourceDomain: "bellingcat.com" },
      { id: "centcom", label: "US CENTCOM operational updates", url: "https://www.centcom.mil/", sourceDomain: "centcom.mil" },
    ],
  },
  {
    id: "stc",
    fullName: "Southern Transitional Council",
    shortName: "STC",
    color: "#00838f",
    insigniaUrl: "",
    leaderName: "Aidarus al-Zoubaidi",
    leaderTitle: "President of the STC",
    leaderPhotoUrl: "",
    founded: "2017",
    designation: "Separatist political-military org",
    allegiance: "UAE",
    estimatedStrength: "40,000–60,000 (Security Belt, Shabwani Elite)",
    keyCapabilities: [
      "UAE-trained and equipped forces",
      "Control of Aden port and airport",
      "Armored and mechanized units",
      "Counter-terrorism forces",
    ],
    areaOfOperations: "Southern Yemen (Aden, Lahij, Abyan, Shabwa, Hadramaut coast)",
    fundingSources: "UAE funding and equipment, Aden port revenue, international aid diversion",
    strategicObjectives: "Re-establish independent South Yemen, control southern ports and resources",
    threatLevel: "MODERATE",
    recentActivity: "Consolidating control over Aden; tensions with government forces; counter-AQAP operations in Shabwa",
    backgroundSummary: "The STC represents southern Yemeni separatist ambitions, seeking to restore the pre-1990 South Yemen state. Backed by the UAE, it has seized control of Aden (the government's nominal capital) and controls key southern territories. Despite being part of the anti-Houthi coalition, the STC has clashed repeatedly with internationally recognized government forces.",
  },
  {
    id: "aqap",
    fullName: "Al-Qaeda in the Arabian Peninsula",
    shortName: "AQAP",
    color: "#1a1a1a",
    insigniaUrl: "",
    leaderName: "Khalid Batarfi",
    leaderTitle: "Emir",
    leaderPhotoUrl: "",
    founded: "2009",
    designation: "FTO (Global consensus)",
    allegiance: "al-Qaeda Central",
    estimatedStrength: "3,000–4,000 fighters",
    keyCapabilities: [
      "Innovative bomb-making (PETN devices)",
      "Recruitment and propaganda (Inspire magazine)",
      "Tribal alliance networks",
      "Assassination campaigns",
    ],
    areaOfOperations: "Central-eastern Yemen (Marib, al-Bayda, Shabwa, Hadramaut interior)",
    fundingSources: "Kidnap-for-ransom, tribal taxation, smuggling, al-Qaeda central funding",
    strategicObjectives: "Establish Islamic emirate in Yemen, attack Western targets, exploit governance vacuums",
    threatLevel: "HIGH",
    recentActivity: "Exploiting chaos between warring Yemeni factions; recruiting in ungoverned zones; periodic assassinations",
    backgroundSummary: "AQAP was once called the most dangerous al-Qaeda affiliate by US intelligence. It pioneered aviation bomb plots and the Inspire propaganda magazine. While weakened by US drone strikes and the chaos of the civil war, it continues to exploit the ungoverned spaces of eastern Yemen, maintaining cells capable of external attack planning.",
  },

  // ────────── LEBANON ──────────
  {
    id: "hezbollah",
    fullName: "Hezbollah (Party of God)",
    shortName: "Hezbollah",
    color: "#fdd835",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Hezbollah_Flag.svg/200px-Hezbollah_Flag.svg.png",
    leaderName: "Naim Qassem",
    leaderTitle: "Secretary General",
    leaderPhotoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Naim_Qassem_01.jpg/220px-Naim_Qassem_01.jpg",
    founded: "1982",
    designation: "FTO (US, EU, Arab League); political party (Lebanon)",
    allegiance: "Iran (IRGC Quds Force)",
    estimatedStrength: "30,000 active fighters + 20,000 reserves; 150,000+ rockets/missiles",
    keyCapabilities: [
      "150,000+ rockets/missiles (incl. precision-guided munitions)",
      "Anti-tank guided missiles (Kornet, Metis)",
      "Drone fleet (surveillance and strike)",
      "Special forces (Radwan Unit)",
      "Tunnel and bunker network in South Lebanon",
      "Political and social infrastructure",
    ],
    areaOfOperations: "South Lebanon, Bekaa Valley, southern Beirut suburbs; expeditionary in Syria",
    fundingSources: "Iranian funding (~$700M/yr), diaspora donations, business enterprises, drug trafficking networks",
    strategicObjectives: "Deter Israel, maintain military autonomy within Lebanon, project Iranian power in the Levant",
    threatLevel: "CRITICAL",
    recentActivity: "Cross-border exchanges with IDF; rebuilding after 2024 escalation; missile resupply from Iran via Syria",
    backgroundSummary: "Hezbollah is Iran's most important and capable proxy, simultaneously a political party, social services provider, and military force stronger than the Lebanese state. Its arsenal of 150,000+ rockets — including precision-guided missiles capable of hitting any point in Israel — makes it the most heavily armed non-state actor in the world. It fought Israel to a stalemate in 2006 and has been in continuous border confrontation since October 2023.",
    citations: [
      { id: "fto-hezb", label: "US State Dept — Hezbollah FTO designation", url: "https://www.state.gov/foreign-terrorist-organizations/", sourceDomain: "state.gov" },
      { id: "mee-bekaa", label: "Middle East Eye — Bekaa and south Lebanon reporting", sourceDomain: "middleeasteye.net" },
      { id: "aljazeera-bluelinee", label: "Al Jazeera — Blue Line and cross-border exchanges", url: "https://www.aljazeera.com/", sourceDomain: "aljazeera.com" },
    ],
  },
  {
    id: "unifil",
    fullName: "United Nations Interim Force in Lebanon",
    shortName: "UNIFIL",
    color: "#4fc3f7",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UNIFIL_Logo.svg/200px-UNIFIL_Logo.svg.png",
    leaderName: "Aroldo Lázaro Sáenz",
    leaderTitle: "Force Commander",
    leaderPhotoUrl: "",
    founded: "1978",
    designation: "UN Peacekeeping Mission (UNSCR 1701)",
    allegiance: "United Nations Security Council",
    estimatedStrength: "10,000 peacekeepers from 50 countries",
    keyCapabilities: [
      "Observation and monitoring patrols",
      "Maritime task force",
      "Liaison with all parties",
      "Humanitarian assistance coordination",
    ],
    areaOfOperations: "South Lebanon (Blue Line to Litani River)",
    fundingSources: "UN assessed contributions",
    strategicObjectives: "Monitor cessation of hostilities, support LAF deployment in south, report UNSCR 1701 violations",
    threatLevel: "LOW",
    recentActivity: "Monitoring cross-border activity; frequent reporting of violations by both sides; personnel safety incidents",
    backgroundSummary: "UNIFIL monitors the Blue Line between Lebanon and Israel under UN Security Council Resolution 1701. Despite its mandate, it has limited ability to prevent Hezbollah from operating south of the Litani River. Its peacekeepers frequently face obstruction and have been caught in crossfire during escalations.",
  },

  // ────────── ISRAEL ──────────
  {
    id: "idf",
    fullName: "Israel Defense Forces",
    shortName: "IDF",
    color: "#1565c0",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Badge_of_the_Israel_Defense_Forces.New.svg/200px-Badge_of_the_Israel_Defense_Forces.New.svg.png",
    leaderName: "Herzi Halevi",
    leaderTitle: "Chief of General Staff",
    leaderPhotoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Herzi_Halevi_2023.jpg/220px-Herzi_Halevi_2023.jpg",
    founded: "1948",
    designation: "National military",
    allegiance: "State of Israel",
    estimatedStrength: "170,000 active + 465,000 reserves; nuclear capability",
    keyCapabilities: [
      "Iron Dome, David's Sling, Arrow missile defense",
      "F-35I stealth fighters (Adir)",
      "Merkava IV tanks and Namer APCs",
      "Satellite and signals intelligence (Unit 8200)",
      "Nuclear deterrent (estimated 90 warheads)",
      "Special forces (Sayeret Matkal, Shayetet 13)",
    ],
    areaOfOperations: "Israel, Gaza, West Bank, Golan Heights; strike capability across Middle East",
    fundingSources: "Israeli defense budget ($24B+), US military aid ($3.8B/yr)",
    strategicObjectives: "Ensure national survival, neutralize Iranian nuclear threat, degrade Hamas/Hezbollah, maintain qualitative military edge",
    threatLevel: "LOW",
    recentActivity: "Ongoing operations in Gaza; northern border posture against Hezbollah; intelligence operations against Iran's nuclear program",
    backgroundSummary: "The IDF is one of the most technologically advanced militaries in the world, built around the doctrine of decisive rapid maneuver and intelligence superiority. It maintains multi-layered missile defense (Iron Dome, David's Sling, Arrow), a potent air force, and an undeclared nuclear arsenal. Since October 2023, it has conducted its largest military operation in decades in Gaza.",
    citations: [
      { id: "idf-spokesman", label: "IDF Spokesperson — daily operational summary", url: "https://www.idf.il/en/", sourceDomain: "idf.il" },
      { id: "haaretz-gaza", label: "Haaretz — Gaza and northern front coverage", url: "https://www.haaretz.com/", sourceDomain: "haaretz.com" },
      { id: "bbc-northern", label: "BBC News — Israel northern front updates", url: "https://www.bbc.com/news/world/middle_east", sourceDomain: "bbc.com" },
    ],
  },
  {
    id: "hamas",
    fullName: "Hamas (Islamic Resistance Movement)",
    shortName: "Hamas",
    color: "#1b5e20",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Emblem_of_Hamas.svg/200px-Emblem_of_Hamas.svg.png",
    leaderName: "Yahya Sinwar (status disputed)",
    leaderTitle: "Head of Political Bureau",
    leaderPhotoUrl: "",
    founded: "1987",
    designation: "FTO (US, EU, UK, others)",
    allegiance: "Iran (military wing); Qatar (political bureau)",
    estimatedStrength: "30,000–40,000 fighters pre-Oct 2023; significantly degraded",
    keyCapabilities: [
      "Tunnel network (~500km under Gaza)",
      "Qassam / M-75 / R-160 rocket arsenal",
      "Anti-tank missiles and RPGs",
      "Naval commando frogmen",
      "Hostage-taking operations",
    ],
    areaOfOperations: "Gaza Strip; cells in West Bank",
    fundingSources: "Iranian funding and arms, Qatari financial aid, taxation in Gaza, cryptocurrency, diaspora",
    strategicObjectives: "Destroy Israel (charter), liberate Palestinian territories, maintain armed resistance, international legitimacy",
    threatLevel: "HIGH",
    recentActivity: "Degraded but still conducting guerrilla operations in Gaza; rocket capability reduced but not eliminated",
    backgroundSummary: "Hamas governs the Gaza Strip and commands the Izz ad-Din al-Qassam Brigades. The October 7, 2023 attack — the deadliest assault on Israel in its history — triggered a massive Israeli military response. While its military capability has been significantly degraded, its tunnel network and guerrilla infrastructure in Gaza's urban terrain continue to present a persistent threat.",
    citations: [
      { id: "reuters-hamas-oct7", label: "Reuters — October 7 and Gaza war coverage", url: "https://www.reuters.com/world/middle-east/", sourceDomain: "reuters.com" },
      { id: "aljazeera-gaza", label: "Al Jazeera — Gaza ground reporting", url: "https://www.aljazeera.com/where/gaza/", sourceDomain: "aljazeera.com" },
      { id: "bellingcat-tunnels", label: "Bellingcat — Gaza tunnel mapping OSINT", sourceDomain: "bellingcat.com" },
    ],
  },
  {
    id: "pa",
    fullName: "Palestinian Authority",
    shortName: "PA",
    color: "#827717",
    insigniaUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Coat_of_arms_of_Palestine.svg/200px-Coat_of_arms_of_Palestine.svg.png",
    leaderName: "Mahmoud Abbas",
    leaderTitle: "President",
    leaderPhotoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Mahmoud_Abbas_May_2017.jpg/220px-Mahmoud_Abbas_May_2017.jpg",
    founded: "1994 (Oslo Accords)",
    designation: "Interim self-government",
    allegiance: "PLO, international community",
    estimatedStrength: "30,000 security forces (Palestinian National Security Forces)",
    keyCapabilities: [
      "Security coordination with Israel",
      "Civil administration in Area A",
      "Diplomatic representation in 140+ countries",
      "Presidential Guard",
    ],
    areaOfOperations: "West Bank (Areas A and B); limited presence in Gaza",
    fundingSources: "International aid, tax revenue (partially collected by Israel), Arab state donations",
    strategicObjectives: "Two-state solution, international recognition, maintain governance in West Bank",
    threatLevel: "LOW",
    recentActivity: "Struggling to maintain authority in West Bank amid IDF operations; aging leadership succession crisis; diplomatic push at UN",
    backgroundSummary: "The Palestinian Authority administers parts of the West Bank under the Oslo framework. Under President Abbas (in power since 2005), it faces a legitimacy crisis — unable to hold elections, losing territory to Israeli settlements, and seen as ineffective by many Palestinians. Its security forces conduct limited counterterrorism but are increasingly challenged by armed groups in northern West Bank.",
  },
];

const LOOKUP = new Map<string, FactionIntel>();
for (const f of FACTIONS) {
  LOOKUP.set(f.id, f);
  LOOKUP.set(f.shortName.toLowerCase(), f);
  LOOKUP.set(f.fullName.toLowerCase(), f);
}

export function getFactionIntel(key: string): FactionIntel | null {
  const k = key.toLowerCase().trim();
  return LOOKUP.get(k) ?? null;
}

/** All factions in the active region, in their declaration order. */
export const factionIntel: FactionIntel[] = FACTIONS;

export function matchFactionByZone(shortName: string): FactionIntel | null {
  const s = shortName.toLowerCase().trim();
  for (const f of FACTIONS) {
    if (f.shortName.toLowerCase() === s) return f;
  }
  for (const f of FACTIONS) {
    if (s.includes(f.shortName.toLowerCase()) || f.shortName.toLowerCase().includes(s)) return f;
  }
  return null;
}
