import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const startLat = Number(searchParams.get("startLat"));
  const startLng = Number(searchParams.get("startLng"));
  const endLat = Number(searchParams.get("endLat"));
  const endLng = Number(searchParams.get("endLng"));

  const coordinates = [startLat, startLng, endLat, endLng];

  if (
    coordinates.some((value) => !Number.isFinite(value)) ||
    startLat < -90 ||
    startLat > 90 ||
    endLat < -90 ||
    endLat > 90 ||
    startLng < -180 ||
    startLng > 180 ||
    endLng < -180 ||
    endLng > 180
  ) {
    return NextResponse.json(
      { error: "Invalid coordinates supplied." },
      { status: 400 }
    );
  }

  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${startLng},${startLat};${endLng},${endLat}` +
      `?overview=full&geometries=geojson`;

    const response = await fetch(url, {
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Routing service is unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (data.code !== "Ok" || !data.routes?.length) {
      return NextResponse.json(
        { error: "No driving route could be found." },
        { status: 404 }
      );
    }

    const route = data.routes[0];

    return NextResponse.json({
      distanceKm: Number((route.distance / 1000).toFixed(1)),
      durationMinutes: Math.round(route.duration / 60),
      geometry: route.geometry,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to calculate the route right now." },
      { status: 502 }
    );
  }
}