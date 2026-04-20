import { NextRequest, NextResponse } from "next/server";

const ACLED_API_KEY = process.env.ACLED_API_KEY || "";

export async function GET(req: NextRequest) {
  const country = req.nextUrl.searchParams.get("country") || "Iran";
  const limit = req.nextUrl.searchParams.get("limit") || "50";

  if (!ACLED_API_KEY) {
    return NextResponse.json({
      events: [],
      error: "ACLED API key not configured. Add ACLED_API_KEY to .env.local",
    });
  }

  try {
    const url = `https://api.acleddata.com/acled/read?key=${ACLED_API_KEY}&country=${encodeURIComponent(
      country
    )}&limit=${limit}&fields=event_id_cnty|event_date|event_type|sub_event_type|actor1|actor2|location|latitude|longitude|fatalities|notes`;

    const response = await fetch(url, { next: { revalidate: 3600 } });

    if (!response.ok) {
      return NextResponse.json({ events: [], error: "ACLED API unavailable" });
    }

    const data = await response.json();
    const events = (data.data || []).map(
      (e: Record<string, string | number>) => ({
        id: e.event_id_cnty,
        date: e.event_date,
        type: e.event_type,
        subType: e.sub_event_type,
        actor1: e.actor1,
        actor2: e.actor2,
        location: e.location,
        latitude: parseFloat(e.latitude as string),
        longitude: parseFloat(e.longitude as string),
        fatalities: e.fatalities,
        notes: e.notes,
      })
    );

    return NextResponse.json({ events, source: "acled" });
  } catch {
    return NextResponse.json({ events: [], error: "Failed to fetch conflict data" });
  }
}
