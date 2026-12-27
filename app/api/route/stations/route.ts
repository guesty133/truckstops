
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

type Coordinate = [number, number];

type RouteRequest = {
  coordinates: Coordinate[];
};

const MAX_ROUTE_POINTS = 12000;
const MAX_DISTANCE_KM = 10;

// Approximate distance between two geographic coordinates.
function distanceBetween(a: Coordinate, b: Coordinate) {
  const earthRadius = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;

  const lat1 = toRadians(a[1]);
  const lat2 = toRadians(b[1]);
  const deltaLat = toRadians(b[1] - a[1]);
  const deltaLng = toRadians(b[0] - a[0]);

  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLng / 2) ** 2;

  return 2 * earthRadius * Math.asin(Math.sqrt(h));
}

// Finds the nearest point on a route segment to a station.
function distanceToSegment(
  point: Coordinate,
  start: Coordinate,
  end: Coordinate
) {
  const meanLatitude =
    ((point[1] + start[1] + end[1]) / 3) * (Math.PI / 180);

  const metersPerDegree = 111320;

  const project = (coordinate: Coordinate): [number, number] => [
    coordinate[0] * metersPerDegree * Math.cos(meanLatitude),
    coordinate[1] * metersPerDegree,
  ];

  const p = project(point);
  const a = project(start);
  const b = project(end);

  const dx = b[0] - a[0];
  const dy = b[1] - a[1];

  const lengthSquared = dx * dx + dy * dy;

  const t =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) /
              lengthSquared
          )
        );

  const nearestX = a[0] + t * dx;
  const nearestY = a[1] + t * dy;

  const distanceMeters = Math.hypot(
    p[0] - nearestX,
    p[1] - nearestY
  );

  return {
    distanceKm: distanceMeters / 1000,
    position: t,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RouteRequest;
    const coordinates = body.coordinates;

    if (
      !Array.isArray(coordinates) ||
      coordinates.length < 2 ||
      coordinates.length > MAX_ROUTE_POINTS ||
      coordinates.some(
        (coordinate) =>
          !Array.isArray(coordinate) ||
          coordinate.length !== 2 ||
          !Number.isFinite(coordinate[0]) ||
          !Number.isFinite(coordinate[1]) ||
          coordinate[0] < -180 ||
          coordinate[0] > 180 ||
          coordinate[1] < -90 ||
          coordinate[1] > 90
      )
    ) {
      return NextResponse.json(
        { error: "Invalid route geometry supplied." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase environment variables are missing.");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: stations, error } = await supabase
      .from("stations")
      .select(
        `
          id,
          name,
          slug,
          brand,
          city,
          province,
          address,
          latitude,
          longitude,
          site_type,
          truck_stop,
          fuel,
          diesel,
          parking,
          secure_parking,
          showers,
          restaurant,
          food,
          shop,
          status
        `
      )
      .not("latitude", "is", null)
      .not("longitude", "is", null);

    if (error) {
      throw new Error("Unable to retrieve station records.");
    }

    // Calculate cumulative route distances for journey ordering.
    const cumulativeDistances = [0];

    for (let i = 1; i < coordinates.length; i++) {
      cumulativeDistances.push(
        cumulativeDistances[i - 1] +
          distanceBetween(coordinates[i - 1], coordinates[i])
      );
    }

    const matchingStations = (stations ?? [])
      .map((station) => {
        const point: Coordinate = [
          Number(station.longitude),
          Number(station.latitude),
        ];

        let nearestDistance = Infinity;
        let routePosition = 0;

        for (let i = 0; i < coordinates.length - 1; i++) {
          const nearest = distanceToSegment(
            point,
            coordinates[i],
            coordinates[i + 1]
          );

          if (nearest.distanceKm < nearestDistance) {
            nearestDistance = nearest.distanceKm;

            const segmentLength =
              cumulativeDistances[i + 1] - cumulativeDistances[i];

            routePosition =
              cumulativeDistances[i] +
              nearest.position * segmentLength;
          }
        }

        return {
          ...station,
          distanceFromRouteKm: Number(nearestDistance.toFixed(1)),
          routePositionKm: Number(routePosition.toFixed(1)),
        };
      })
      .filter(
        (station) => station.distanceFromRouteKm <= MAX_DISTANCE_KM
      )
      .sort((a, b) => a.routePositionKm - b.routePositionKm);

    return NextResponse.json({
      stations: matchingStations,
      total: matchingStations.length,
      searchRadiusKm: MAX_DISTANCE_KM,
    });
  } catch (error) {
    console.error("Route station search error:", error);

    return NextResponse.json(
      { error: "Unable to find stations along this route." },
      { status: 500 }
    );
  }
}
