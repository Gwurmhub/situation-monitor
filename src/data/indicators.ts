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

export interface CountryIW {
  country: string;
  overall: IndicatorStatus;
  summary: string;
  indicators: Indicator[];
}

const TODAY = "2026-03-30";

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
