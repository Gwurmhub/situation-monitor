import { NextResponse } from "next/server";

const NAVAL_POSITIONS = [
  {
    id: "csg3",
    name: "CSG-3 USS Abraham Lincoln",
    type: "carrier_strike_group",
    coordinates: [57.5, 23.5],
    heading: 270,
    lastUpdated: "2026-03-25",
    notes: "Operating in Arabian Sea / Gulf of Oman",
  },
  {
    id: "csg2",
    name: "CSG-2 USS Eisenhower",
    type: "carrier_strike_group",
    coordinates: [34.0, 32.5],
    heading: 180,
    lastUpdated: "2026-03-25",
    notes: "Eastern Mediterranean",
  },
  {
    id: "esg7",
    name: "ESG-7 USS Bataan",
    type: "amphibious_ready_group",
    coordinates: [53.0, 22.0],
    heading: 90,
    lastUpdated: "2026-03-24",
    notes: "Arabian Sea",
  },
  {
    id: "ddg-arleigh",
    name: "USS Carney (DDG-64)",
    type: "destroyer",
    coordinates: [42.5, 13.5],
    heading: 0,
    lastUpdated: "2026-03-25",
    notes: "Red Sea - Houthi intercept operations",
  },
];

export async function GET() {
  return NextResponse.json({ positions: NAVAL_POSITIONS });
}
