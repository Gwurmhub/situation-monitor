import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const lamin = req.nextUrl.searchParams.get("lamin") || "25";
  const lamax = req.nextUrl.searchParams.get("lamax") || "40";
  const lomin = req.nextUrl.searchParams.get("lomin") || "44";
  const lomax = req.nextUrl.searchParams.get("lomax") || "64";

  try {
    const url = `https://opensky-network.org/api/states/all?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`;
    const response = await fetch(url, { next: { revalidate: 30 } });

    if (!response.ok) {
      return NextResponse.json({ flights: [], error: "OpenSky API unavailable" });
    }

    const data = await response.json();
    const flights = (data.states || []).slice(0, 50).map(
      (s: (string | number | boolean | null)[]) => ({
        icao24: s[0],
        callsign: (s[1] as string)?.trim(),
        origin_country: s[2],
        longitude: s[5],
        latitude: s[6],
        altitude: s[7],
        velocity: s[9],
        heading: s[10],
        on_ground: s[8],
      })
    );

    return NextResponse.json({ flights, timestamp: data.time });
  } catch {
    return NextResponse.json({ flights: [], error: "Failed to fetch flights" });
  }
}
