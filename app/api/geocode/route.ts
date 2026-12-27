
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const query = new URL(request.url).searchParams.get("q")?.trim();

  if (!query || query.length < 2 || query.length > 120) {
    return NextResponse.json(
      { error: "Please enter a location between 2 and 120 characters." },
      { status: 400 }
    );
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");

    url.searchParams.set("q", query);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "5");
    url.searchParams.set("countrycodes", "za");

    const response = await fetch(url, {
      headers: {
        "User-Agent": "TruckStopsSA/1.0 (location search)",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Location search is temporarily unavailable." },
        { status: 502 }
      );
    }

    const results = await response.json();

    const locations = results.map(
      (result: {
        place_id: number;
        display_name: string;
        lat: string;
        lon: string;
        type: string;
      }) => ({
        id: result.place_id,
        name: result.display_name,
        latitude: Number(result.lat),
        longitude: Number(result.lon),
        type: result.type,
      })
    );

    return NextResponse.json({ locations });
  } catch {
    return NextResponse.json(
      { error: "Unable to search for this location right now." },
      { status: 502 }
    );
  }
}
