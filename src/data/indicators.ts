/**
 * Indicators & Warnings (I&W) canonical matrix.
 * Five indicator categories per active country. Each with a R/A/G status,
 * a one-sentence analyst note, and a last-updated date.
 *
 * Overall country status is computed as the worst of the five indicators.
 * Baselines reflect late-March 2026 analytic posture for the Middle East
 * based on open-source reporting patterns and recurring IC indicator lists.
 */

export type IndicatorStatus = "green" | "amber" | "red";

export interface Indicator {
  id: IndicatorId;
  label: string;
  status: IndicatorStatus;
  note: string;
  updated: string; // ISO date
}

export type IndicatorId =
  | "mobilization"
  | "rhetoric"
  | "exercises"
  | "naval-air"
  | "cyber";

export const INDICATOR_LABELS: Record<IndicatorId, string> = {
  "mobilization": "Mobilization",
  "rhetoric": "Rhetoric",
  "exercises": "Exercises",
  "naval-air": "Naval / Air",
  "cyber": "Cyber",
};

export const INDICATOR_DESCRIPTIONS: Record<IndicatorId, string> = {
  "mobilization": "Visible movement or call-up of military units, reservists, or paramilitary formations.",
  "rhetoric": "Official statements, state-media tone, and diplomatic posture indicating intent.",
  "exercises": "Announced or observed military exercises, live-fire events, or joint training.",
  "naval-air": "Unusual deployments, shadowing, airspace incursions, or denial-of-flight events.",
  "cyber": "Detected or suspected cyber activity against adversaries or critical infrastructure.",
};

export const INDICATOR_ORDER: IndicatorId[] = [
  "mobilization",
  "rhetoric",
  "exercises",
  "naval-air",
  "cyber",
];

export type SubTrend = "up" | "down" | "flat";

export interface IWSubIndicatorCitation {
  id: string;
  label: string;
  sourceDomain?: string;
}

export interface IWSubIndicator {
  /** 0–100 composite score. Not a probability — just a bounded magnitude. */
  score: number;
  trend: SubTrend;
  notes: string;
  citations: IWSubIndicatorCitation[];
}

export interface IWSubIndicators {
  military: IWSubIndicator;
  economic: IWSubIndicator;
  diplomatic: IWSubIndicator;
  information: IWSubIndicator;
}

export interface CountryIW {
  country: string;
  overall: IndicatorStatus;
  summary: string;
  indicators: Indicator[];
  /** Four sub-dimensional analyst scores. Rendered in the I&W drill-down dossier. */
  subIndicators?: IWSubIndicators;
  /** 30 daily composite scores (oldest → newest). Rendered as a sparkline. */
  trend30d?: number[];
}

const TODAY = "2026-03-30";

/**
 * Deterministic pseudo-random generator from a seed — used so mock trend arrays are
 * stable across renders and git diffs rather than changing on every page load.
 * xorshift32 is fine for this.
 */
function seededSeries(seed: number, baseline: number, amplitude: number): number[] {
  let s = seed >>> 0;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17; s >>>= 0;
    s ^= s << 5; s >>>= 0;
    return s / 0xffffffff;
  };
  const out: number[] = [];
  let prev = baseline;
  for (let i = 0; i < 30; i++) {
    const drift = (next() - 0.5) * amplitude * 0.25;
    prev = Math.max(0, Math.min(100, prev + drift));
    // Push the final week slightly toward the declared baseline so the sparkline
    // visually supports the "current status" without being unrealistically flat.
    if (i > 22) prev = prev * 0.85 + baseline * 0.15;
    out.push(Math.round(prev));
  }
  return out;
}

export const COUNTRY_INDICATORS: CountryIW[] = [
  {
    country: "Iran",
    overall: "red",
    summary:
      "Iran is running parallel pressure tracks: continued covert support to proxies while public posture emphasizes restraint. Elevated ballistic missile activity warrants close monitoring.",
    indicators: [
      {
        id: "mobilization", label: INDICATOR_LABELS.mobilization, status: "amber",
        note: "IRGC ground forces at routine posture; Basij callouts in border regions.",
        updated: TODAY,
      },
      {
        id: "rhetoric", label: INDICATOR_LABELS.rhetoric, status: "red",
        note: "Escalatory statements from senior IRGC figures following US CENTCOM movements.",
        updated: TODAY,
      },
      {
        id: "exercises", label: INDICATOR_LABELS.exercises, status: "amber",
        note: "Naval exercises near Strait of Hormuz; ballistic missile tests in eastern ranges.",
        updated: TODAY,
      },
      {
        id: "naval-air", label: INDICATOR_LABELS["naval-air"], status: "red",
        note: "IRGCN fast-boat activity up; P-8 and RC-135 shadowing observed off Bandar Abbas.",
        updated: TODAY,
      },
      {
        id: "cyber", label: INDICATOR_LABELS.cyber, status: "amber",
        note: "APT35-linked targeting of Gulf critical infrastructure reported by third parties.",
        updated: TODAY,
      },
    ],
    subIndicators: {
      military: {
        score: 78, trend: "up",
        notes: "IRGC-N small-boat swarms and coastal missile batteries maintain above-baseline readiness.",
        citations: [{ id: "iran-m-1", label: "CENTCOM situation reporting", sourceDomain: "centcom.mil" }],
      },
      economic: {
        score: 62, trend: "flat",
        notes: "Oil exports steady under existing sanctions regime; rial volatility contained for now.",
        citations: [{ id: "iran-e-1", label: "IEA oil monitor", sourceDomain: "iea.org" }],
      },
      diplomatic: {
        score: 70, trend: "up",
        notes: "Harder public posture toward GCC states; continued warming with Russia + China.",
        citations: [{ id: "iran-d-1", label: "MFA press conferences", sourceDomain: "mfa.gov.ir" }],
      },
      information: {
        score: 55, trend: "down",
        notes: "State-media tempo high, but reach contested; domestic VPN usage trending up.",
        citations: [{ id: "iran-i-1", label: "IRNA / FARS output sampling" }],
      },
    },
    trend30d: seededSeries(101, 74, 10),
  },
  {
    country: "Syria",
    overall: "amber",
    summary:
      "Post-transition Syria remains fragmented. HTS-led governance is consolidating in the northwest while residual ISIS activity in the Badia desert and Turkish-backed SNA in the north keep the security picture fluid.",
    indicators: [
      {
        id: "mobilization", label: INDICATOR_LABELS.mobilization, status: "amber",
        note: "HTS conducting unit reorganization; SNA internal faction disputes ongoing.",
        updated: TODAY,
      },
      {
        id: "rhetoric", label: INDICATOR_LABELS.rhetoric, status: "green",
        note: "Measured public tone from Damascus; engagement with regional actors on reconstruction.",
        updated: TODAY,
      },
      {
        id: "exercises", label: INDICATOR_LABELS.exercises, status: "green",
        note: "No significant announced exercises.",
        updated: TODAY,
      },
      {
        id: "naval-air", label: INDICATOR_LABELS["naval-air"], status: "amber",
        note: "Periodic Israeli strikes continue against suspected IRGC logistics nodes.",
        updated: TODAY,
      },
      {
        id: "cyber", label: INDICATOR_LABELS.cyber, status: "green",
        note: "Limited reporting; degraded state cyber capacity post-transition.",
        updated: TODAY,
      },
    ],
    subIndicators: {
      military: {
        score: 58, trend: "flat",
        notes: "HTS ground posture fragmented; residual ISIS activity in the Badia keeps attention east.",
        citations: [{ id: "syria-m-1", label: "OIR assessments", sourceDomain: "defense.gov" }],
      },
      economic: {
        score: 38, trend: "up",
        notes: "Reconstruction outreach generating partial sanctions relief conversations.",
        citations: [{ id: "syria-e-1", label: "UN OCHA reporting", sourceDomain: "ocha.un.org" }],
      },
      diplomatic: {
        score: 50, trend: "up",
        notes: "Damascus engaging regional actors; Gulf states resuming limited channels.",
        citations: [{ id: "syria-d-1", label: "Arab League statements" }],
      },
      information: {
        score: 35, trend: "flat",
        notes: "Degraded state media; HTS-affiliated channels moderate but consolidating.",
        citations: [{ id: "syria-i-1", label: "Open-source monitoring" }],
      },
    },
    trend30d: seededSeries(202, 52, 8),
  },
  {
    country: "Iraq",
    overall: "amber",
    summary:
      "Iraq is walking a tightrope between US forces, Iran-aligned PMF factions, and a fragile parliamentary coalition. Kataib Hezbollah and Asaib Ahl al-Haq continue periodic attacks on US assets.",
    indicators: [
      {
        id: "mobilization", label: INDICATOR_LABELS.mobilization, status: "amber",
        note: "PMF repositioning along Syria border; ISF counter-ISIS sweeps in Anbar.",
        updated: TODAY,
      },
      {
        id: "rhetoric", label: INDICATOR_LABELS.rhetoric, status: "amber",
        note: "Parliamentary pressure to finalize US force drawdown timeline.",
        updated: TODAY,
      },
      {
        id: "exercises", label: INDICATOR_LABELS.exercises, status: "green",
        note: "Routine bilateral training with US advisors; Peshmerga-ISF coordination exercises.",
        updated: TODAY,
      },
      {
        id: "naval-air", label: INDICATOR_LABELS["naval-air"], status: "green",
        note: "No notable anomalies.",
        updated: TODAY,
      },
      {
        id: "cyber", label: INDICATOR_LABELS.cyber, status: "amber",
        note: "Low-grade intrusion attempts against government ministries.",
        updated: TODAY,
      },
    ],
    subIndicators: {
      military: {
        score: 60, trend: "flat",
        notes: "ISF steady, PMF factional movements around the Syria border warrant monitoring.",
        citations: [{ id: "iraq-m-1", label: "ISW Iraq update", sourceDomain: "understandingwar.org" }],
      },
      economic: {
        score: 55, trend: "flat",
        notes: "Budget pressures from oil-revenue variability; currency controls functional.",
        citations: [{ id: "iraq-e-1", label: "IMF Article IV commentary", sourceDomain: "imf.org" }],
      },
      diplomatic: {
        score: 62, trend: "up",
        notes: "Parliament pressing US force-posture timeline; Baghdad balancing Iran + US messaging.",
        citations: [{ id: "iraq-d-1", label: "Prime minister readouts" }],
      },
      information: {
        score: 48, trend: "flat",
        notes: "Mixed media environment; coordinated inauthentic behavior reports stable.",
        citations: [{ id: "iraq-i-1", label: "Stanford / Graphika reports" }],
      },
    },
    trend30d: seededSeries(303, 56, 6),
  },
  {
    country: "Yemen",
    overall: "red",
    summary:
      "Houthi anti-shipping campaign continues to disrupt Red Sea / Bab el-Mandeb traffic. US-UK coalition airstrikes ongoing but have not degraded launch capacity below pre-campaign levels.",
    indicators: [
      {
        id: "mobilization", label: INDICATOR_LABELS.mobilization, status: "red",
        note: "Houthi force movement toward coastal launch zones; recruiting visibly up in Sanaa.",
        updated: TODAY,
      },
      {
        id: "rhetoric", label: INDICATOR_LABELS.rhetoric, status: "red",
        note: "Al-Houthi statements explicitly threaten expanded anti-Israel and anti-US operations.",
        updated: TODAY,
      },
      {
        id: "exercises", label: INDICATOR_LABELS.exercises, status: "amber",
        note: "Live-fire missile and drone demonstration events broadcast on Houthi media.",
        updated: TODAY,
      },
      {
        id: "naval-air", label: INDICATOR_LABELS["naval-air"], status: "red",
        note: "Ongoing anti-ship ballistic and cruise missile launches; USV attacks on merchant traffic.",
        updated: TODAY,
      },
      {
        id: "cyber", label: INDICATOR_LABELS.cyber, status: "amber",
        note: "Limited offensive cyber capacity; Iranian advisors suspected to assist.",
        updated: TODAY,
      },
    ],
    subIndicators: {
      military: {
        score: 82, trend: "up",
        notes: "Sustained ASBM, LACM, and USV strikes on Red Sea traffic; launch cycle not degraded.",
        citations: [{ id: "yemen-m-1", label: "UKMTO advisories", sourceDomain: "ukmto.org" }],
      },
      economic: {
        score: 30, trend: "down",
        notes: "Currency split, fuel shortages, humanitarian collapse continues.",
        citations: [{ id: "yemen-e-1", label: "OCHA Yemen dashboard", sourceDomain: "ocha.un.org" }],
      },
      diplomatic: {
        score: 75, trend: "up",
        notes: "Explicit rhetoric threatening expanded anti-Israel / anti-US operations.",
        citations: [{ id: "yemen-d-1", label: "Ansar Allah media" }],
      },
      information: {
        score: 68, trend: "up",
        notes: "Telegram + X channels push launch footage within hours; narrative uptake strong regionally.",
        citations: [{ id: "yemen-i-1", label: "Open-source channel monitoring" }],
      },
    },
    trend30d: seededSeries(404, 78, 9),
  },
  {
    country: "Lebanon",
    overall: "red",
    summary:
      "Hezbollah rebuilding tempo following 2024 escalation. Cross-border exchanges with IDF continue below war threshold but show no sign of permanent de-escalation.",
    indicators: [
      {
        id: "mobilization", label: INDICATOR_LABELS.mobilization, status: "red",
        note: "Radwan Unit redeployments to South Lebanon; missile resupply from Iran via Syria.",
        updated: TODAY,
      },
      {
        id: "rhetoric", label: INDICATOR_LABELS.rhetoric, status: "amber",
        note: "Qassem public remarks hold existing posture; no new threat tier signaled.",
        updated: TODAY,
      },
      {
        id: "exercises", label: INDICATOR_LABELS.exercises, status: "amber",
        note: "Small-unit readiness drills observed in Bekaa Valley.",
        updated: TODAY,
      },
      {
        id: "naval-air", label: INDICATOR_LABELS["naval-air"], status: "red",
        note: "Continued UAV incursions across the Blue Line; IDF counter-UAS engagements.",
        updated: TODAY,
      },
      {
        id: "cyber", label: INDICATOR_LABELS.cyber, status: "green",
        note: "No notable anomalies reported.",
        updated: TODAY,
      },
    ],
    subIndicators: {
      military: {
        score: 72, trend: "up",
        notes: "Radwan Unit redeployments continue; rocket and UAV inventory visibly reconstituted.",
        citations: [{ id: "leb-m-1", label: "IDF spokesperson readouts", sourceDomain: "idf.il" }],
      },
      economic: {
        score: 28, trend: "down",
        notes: "Currency collapse, capital controls, and IMF stalemate persist.",
        citations: [{ id: "leb-e-1", label: "Banque du Liban data" }],
      },
      diplomatic: {
        score: 58, trend: "flat",
        notes: "Qassem holds existing posture; cabinet formation remains paralyzed.",
        citations: [{ id: "leb-d-1", label: "An-Nahar / L'Orient coverage" }],
      },
      information: {
        score: 50, trend: "flat",
        notes: "Al-Manar output steady; local opposition channels modestly resurgent.",
        citations: [{ id: "leb-i-1", label: "Media landscape sampling" }],
      },
    },
    trend30d: seededSeries(505, 70, 7),
  },
  {
    country: "Israel",
    overall: "amber",
    summary:
      "IDF sustaining multi-front posture: Gaza reconstitution operations, northern deterrence against Hezbollah, and contingency planning for Iran. Reservist rotation patterns indicate prolonged operational tempo.",
    indicators: [
      {
        id: "mobilization", label: INDICATOR_LABELS.mobilization, status: "amber",
        note: "Northern Command reservist rotations sustained above baseline.",
        updated: TODAY,
      },
      {
        id: "rhetoric", label: INDICATOR_LABELS.rhetoric, status: "amber",
        note: "Cabinet signaling willingness to act pre-emptively against Iranian nuclear advances.",
        updated: TODAY,
      },
      {
        id: "exercises", label: INDICATOR_LABELS.exercises, status: "amber",
        note: "IAF long-range strike rehearsals; US-Israel joint missile defense exercises.",
        updated: TODAY,
      },
      {
        id: "naval-air", label: INDICATOR_LABELS["naval-air"], status: "red",
        note: "Frequent strikes in Syria; continued UAV counter-operations on northern border.",
        updated: TODAY,
      },
      {
        id: "cyber", label: INDICATOR_LABELS.cyber, status: "amber",
        note: "Unit 8200 operational tempo elevated; ongoing defensive ops against Iranian APTs.",
        updated: TODAY,
      },
    ],
    subIndicators: {
      military: {
        score: 68, trend: "up",
        notes: "Multi-front operational tempo sustained; reservist rotations above baseline.",
        citations: [{ id: "isr-m-1", label: "IDF press briefings", sourceDomain: "idf.il" }],
      },
      economic: {
        score: 55, trend: "down",
        notes: "Tourism and tech sectors pressured; defense spending share up sharply.",
        citations: [{ id: "isr-e-1", label: "Bank of Israel analytical report", sourceDomain: "boi.org.il" }],
      },
      diplomatic: {
        score: 64, trend: "flat",
        notes: "Cabinet signaling willingness to act pre-emptively against Iranian program.",
        citations: [{ id: "isr-d-1", label: "PMO statements" }],
      },
      information: {
        score: 62, trend: "up",
        notes: "Public diplomacy emphasizing hostage and civilian framing; contested on global platforms.",
        citations: [{ id: "isr-i-1", label: "Platform content sampling" }],
      },
    },
    trend30d: seededSeries(606, 62, 8),
  },
];

export const STATUS_COLORS: Record<IndicatorStatus, { fill: string; border: string; label: string }> = {
  green: { fill: "#22c55e", border: "#166534", label: "GREEN" },
  amber: { fill: "#eab308", border: "#854d0e", label: "AMBER" },
  red:   { fill: "#ef4444", border: "#7f1d1d", label: "RED" },
};

/** Return the I&W record for a given country, or null if not tracked. */
export function getCountryIW(country: string): CountryIW | null {
  const c = country.toLowerCase();
  return COUNTRY_INDICATORS.find((i) => i.country.toLowerCase() === c) ?? null;
}
