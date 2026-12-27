"use client";

import { useEffect, useRef, useState } from "react";
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Source,Popup,
} from "react-map-gl/maplibre";
import { setWorkerUrl } from "maplibre-gl";
import {
  MapPin,
  MapPinned,
  Navigation,
  Search,
  Route,
  Clock,
  AlertCircle,
  LoaderCircle,
  X,
} from "lucide-react";
import Link from "next/link";

import "maplibre-gl/dist/maplibre-gl.css";

type LocationResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  type: string;
};

type Location = {
  name: string;
  latitude: number;
  longitude: number;
};

type RouteResult = {
  distanceKm: number;
  durationMinutes: number;
  geometry: {
    type: "LineString";
    coordinates: [number, number][];
  };
};

type NearbyStation = {
  id: number;
  name: string;
  slug: string;
  brand: string | null;
  city: string | null;
  province: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  site_type: string | null;
  truck_stop: boolean | null;
  fuel: boolean | null;
  diesel: boolean | null;
  parking: boolean | null;
  secure_parking: boolean | null;
  showers: boolean | null;
  restaurant: boolean | null;
  food: boolean | null;
  shop: boolean | null;
  status: string | null;
  distanceFromRouteKm: number;
  routePositionKm: number;
};

type LocationField = "start" | "destination";

export default function DistanceCalculator() {
  const [startQuery, setStartQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");
  const [start, setStart] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [startResults, setStartResults] = useState<LocationResult[]>([]);
  const [destinationResults, setDestinationResults] = useState<LocationResult[]>([]);
  const [pickingFor, setPickingFor] = useState<LocationField | null>(null);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [nearbyStations, setNearbyStations] = useState<NearbyStation[]>([]);
  const [nearbyError, setNearbyError] = useState("");
  const [searching, setSearching] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState("");
  const [selectedStation, setSelectedStation] = useState<NearbyStation | null>(null);
  const mapRef = useRef<import("react-map-gl/maplibre").MapRef>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    setWorkerUrl(
      new URL(
        "maplibre-gl/dist/maplibre-gl-worker.mjs",
        import.meta.url
      ).toString()
    );
  }, []);

  function resetRoute() {
    setRoute(null);
    setNearbyStations([]);
    setNearbyError("");
  }

  async function searchLocation(field: LocationField) {
    const query = field === "start" ? startQuery : destinationQuery;

    if (!query.trim()) {
      setError("Please enter a location to search.");
      return;
    }

    setSearching(true);
    setError("");

    try {
      const response = await fetch(
        `/api/geocode?q=${encodeURIComponent(query.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Location search failed.");
      }

      if (!data.locations?.length) {
        throw new Error("No matching locations found.");
      }

      if (field === "start") {
        setStartResults(data.locations);
        setDestinationResults([]);
      } else {
        setDestinationResults(data.locations);
        setStartResults([]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to search for location."
      );
    } finally {
      setSearching(false);
    }
  }

  function selectLocation(
    result: LocationResult,
    field: LocationField
  ) {
    const location: Location = {
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
    };

    if (field === "start") {
      setStart(location);
      setStartQuery(result.name);
      setStartResults([]);
    } else {
      setDestination(location);
      setDestinationQuery(result.name);
      setDestinationResults([]);
    }

    resetRoute();
    setError("");
    setPickingFor(null);
  }

  function handleMapClick(event: {
    lngLat: { lng: number; lat: number };
  }) {
    if (!pickingFor) return;

    const { lng, lat } = event.lngLat;

    const location: Location = {
      name: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      latitude: lat,
      longitude: lng,
    };

    if (pickingFor === "start") {
      setStart(location);
      setStartQuery(location.name);
    } else {
      setDestination(location);
      setDestinationQuery(location.name);
    }

    resetRoute();
    setError("");
    setPickingFor(null);
  }

 async function calculateRoute() {
  if (!start || !destination) {
    setError("Please select both a starting point and destination.");
    return;
  }

  setCalculating(true);
  setError("");
  resetRoute();

  try {
    const params = new URLSearchParams({
      startLat: String(start.latitude),
      startLng: String(start.longitude),
      endLat: String(destination.latitude),
      endLng: String(destination.longitude),
    });

    const response = await fetch(`/api/route?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Route calculation failed.");
    }

    setRoute(data);

    // Find truck stops and filling stations along the route.
    try {
      const stationsResponse = await fetch("/api/route/stations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          coordinates: data.geometry.coordinates,
        }),
      });

      const stationsData = await stationsResponse.json();

      if (!stationsResponse.ok) {
        throw new Error(
          stationsData.error || "Unable to find nearby stations."
        );
      }

      setNearbyStations(stationsData.stations ?? []);
    } catch (stationErr) {
      setNearbyError(
        stationErr instanceof Error
          ? stationErr.message
          : "Unable to find nearby stations."
      );
    }
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Unable to calculate route."
    );
  } finally {
    setCalculating(false);
  }
}

  function clearLocation(field: LocationField) {
    if (field === "start") {
      setStart(null);
      setStartQuery("");
      setStartResults([]);
    } else {
      setDestination(null);
      setDestinationQuery("");
      setDestinationResults([]);
    }

    resetRoute();
    setError("");
  }

  const routeFeature = route
    ? {
        type: "Feature" as const,
        properties: {},
        geometry: route.geometry,
      }
    : null;

useEffect(() => {
  if (
    !mapLoaded ||
    !route?.geometry?.coordinates?.length ||
    !mapRef.current
  ) {
    return;
  }

  const coordinates = route.geometry.coordinates;

  const longitudes = coordinates.map(([lng]) => lng);
  const latitudes = coordinates.map(([, lat]) => lat);

  const west = Math.min(...longitudes);
  const east = Math.max(...longitudes);
  const south = Math.min(...latitudes);
  const north = Math.max(...latitudes);

  mapRef.current.fitBounds(
    [
      [west, south],
      [east, north],
    ],
    {
      padding: 70,
      duration: 1200,
      maxZoom: 12,
    }
  );
}, [route, mapLoaded]);

  return (
    <div className="space-y-6">
        {/* How to use the calculator */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <MapPinned className="h-5 w-5 text-blue-700" />
          How to use the route calculator
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          Follow these three steps to plan your journey.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 font-bold text-white">
              1
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Enter your locations
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Type your starting location and destination into the text
                boxes. Click the search icon and select the correct location
                from the results.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 font-bold text-white">
              2
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Or select locations on the map
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Click the map-pin icon beside a location field, then click
                your chosen point on the map. Repeat for the other location.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 font-bold text-white">
              3
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Calculate your route
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Once both locations are selected, click Calculate Route to
                view the driving distance, estimated travel time and route.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Truck Route Distance Calculator
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Find driving distances and travel times between locations.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Starting point */}
          <div className="relative">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Starting point
            </label>

            <div className="flex gap-2">
              <input
                value={startQuery}
                onChange={(event) => {
                  setStartQuery(event.target.value);
                  setStart(null);
                  resetRoute();
                  setStartResults([]);
                }}
                onClick={() => {
                    setPickingFor("start");
                    }}
                placeholder="Enter starting location"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                onClick={() => searchLocation("start")}
                disabled={searching}
                aria-label="Search starting location"
                className="rounded-lg bg-blue-700 px-3 text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <Search className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setPickingFor("start");
                }}
                aria-label="Choose starting point on map"
                className={`rounded-lg border px-3 ${
                  pickingFor === "start"
                    ? "border-blue-700 bg-blue-50 text-blue-700"
                    : "border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <MapPin className="h-5 w-5" />
              </button>
            </div>

            {startResults.length > 0 && (
              <div className="absolute z-20 mt-2 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                {startResults.map((result) => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => selectLocation(result, "start")}
                    className="block w-full border-b border-slate-100 px-4 py-3 text-left text-sm hover:bg-blue-50"
                  >
                    {result.name}
                  </button>
                ))}
              </div>
            )}

      
            {start && (
              <button
                type="button"
                onClick={() => clearLocation("start")}
                className="mt-2 flex items-center gap-1 text-xs text-slate-500 hover:text-red-600"
              >
                <X className="h-3 w-3" />
                Clear starting point
              </button>
            )}
          </div>

          {/* Destination */}
          <div className="relative">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Destination
            </label>

            <div className="flex gap-2">
              <input
                value={destinationQuery}
                onChange={(event) => {
                  setDestinationQuery(event.target.value);
                  setDestination(null);
                  resetRoute();
                  setDestinationResults([]);
                }}
                onClick={() => {
                    setPickingFor("destination");
                    }}
                placeholder="Enter destination"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                onClick={() => searchLocation("destination")}
                disabled={searching}
                aria-label="Search destination"
                className="rounded-lg bg-blue-700 px-3 text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <Search className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setPickingFor("destination");
                }}
                aria-label="Choose destination on map"
                className={`rounded-lg border px-3 ${
                  pickingFor === "destination"
                    ? "border-blue-700 bg-blue-50 text-blue-700"
                    : "border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <MapPin className="h-5 w-5" />
              </button>
            </div>

            {destinationResults.length > 0 && (
              <div className="absolute z-20 mt-2 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                {destinationResults.map((result) => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => selectLocation(result, "destination")}
                    className="block w-full border-b border-slate-100 px-4 py-3 text-left text-sm hover:bg-blue-50"
                  >
                    {result.name}
                  </button>
                ))}
              </div>
            )}

            {destination && (
              <button
                type="button"
                onClick={() => clearLocation("destination")}
                className="mt-2 flex items-center gap-1 text-xs text-slate-500 hover:text-red-600"
              >
                <X className="h-3 w-3" />
                Clear destination
              </button>
            )}
          </div>
        </div>

        {searching && (
          <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Searching for location...
          </p>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={calculateRoute}
            disabled={!start || !destination || calculating}
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {calculating ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Route className="h-4 w-4" />
            )}
            {calculating ? "Calculating..." : "Calculate Route"}
          </button>

          {pickingFor && (
            <span className="flex items-center gap-2 text-sm text-blue-700">
              <MapPinned className="h-4 w-4" />
              Click the map to choose your{" "}
              {pickingFor === "start" ? "starting point" : "destination"}.
            </span>
          )}
        </div>
      </div>

      {/* Route results */}
      {route && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
              <Route className="h-5 w-5" />
              Driving distance
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {route.distanceKm} km
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Clock className="h-5 w-5" />
              Estimated driving time
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {Math.floor(route.durationMinutes / 60)}h{" "}
              {route.durationMinutes % 60}m
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Routing estimate, excluding stops and delays.
            </p>
          </div>
        </div>
      )}

        {/* Stations along route */}
      

                  {/* Routing information */}
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                <div>
                <h3 className="text-sm font-semibold text-amber-900">
                    Important routing information
                </h3>
                <p className="mt-1 text-sm leading-6 text-amber-800">
                    Routes and travel times are general driving estimates. They are
                    not specifically designed for heavy vehicles and may not account
                    for truck height, weight, road restrictions or vehicle-specific
                    limitations. Always verify your route before travelling.
                </p>
                </div>
            </div>

      {/* Map */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Navigation className="h-4 w-4 text-blue-700" />
            Select locations and view your route
          </h3>
        </div>

        <div className="relative h-[450px] w-full">
          <Map
            ref={mapRef}
            onLoad={() => setMapLoaded(true)}
            initialViewState={{
              latitude: -28.4793,
              longitude: 24.6727,
              zoom: 5,
            }}
            mapStyle="https://tiles.openfreemap.org/styles/liberty"
            onClick={handleMapClick}
            cursor={pickingFor ? "crosshair" : "grab"}
          >
            <NavigationControl position="top-right" />

          {nearbyStations.map((station) => (
            <Marker
                key={station.id}
                latitude={station.latitude}
                longitude={station.longitude}
                anchor="bottom"
            >
                <button
                type="button"
                onClick={() => setSelectedStation(station)}
                aria-label={`View ${station.name}`}
                className="cursor-pointer"
                >
                <MapPin className="h-6 w-6 fill-orange-100 text-orange-600" />
                </button>
            </Marker>
            ))}

            {start && (
              <Marker
                latitude={start.latitude}
                longitude={start.longitude}
                anchor="bottom"
                color="#16a34a"
              >
                <MapPin className="h-8 w-8 fill-green-100 text-green-700" />
              </Marker>
            )}

            {destination && (
              <Marker
                latitude={destination.latitude}
                longitude={destination.longitude}
                anchor="bottom"
                color="#dc2626"
              >
                <MapPin className="h-8 w-8 fill-red-100 text-red-700" />
              </Marker>
            )}

            {routeFeature && (
              <Source id="calculated-route" type="geojson" data={routeFeature}>
                <Layer
                  id="calculated-route-line"
                  type="line"
                  paint={{
                    "line-color": "#2563eb",
                    "line-width": 5,
                    "line-opacity": 0.85,
                  }}
                  layout={{
                    "line-cap": "round",
                    "line-join": "round",
                  }}
                />
              </Source>
            )}
            {selectedStation && (
            <Popup
                latitude={selectedStation.latitude}
                longitude={selectedStation.longitude}
                anchor="bottom"
                onClose={() => setSelectedStation(null)}
                closeOnClick={false}
            >
                <div className="min-w-48 p-1">
                <h3 className="font-semibold text-gray-900">
                    {selectedStation.name}
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                    {selectedStation.city}, {selectedStation.province}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                    {selectedStation.distanceFromRouteKm.toFixed(1)} km from route
                </p>

                <Link
                    href={`/stations/${selectedStation.slug}`}
                    className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline"
                >
                    View station details →
                </Link>
                </div>
            </Popup>
            )}
          </Map>
        </div>

        <div className="flex flex-wrap gap-4 border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-green-600" />
            Starting point
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-600" />
            Destination
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-orange-600" />
            Truck stop or filling station
          </span>
          <span className="flex items-center gap-2">
            <span className="h-1 w-5 rounded bg-blue-600" />
            Driving route
          </span>
        </div>
      </div>
      {route && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Truck stops and filling stations
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Locations within 10 km of your calculated route.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
              {nearbyStations.length} found
            </span>
          </div>

          {nearbyError && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {nearbyError}
            </p>
          )}

          {!nearbyError && nearbyStations.length === 0 && (
            <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              No stations were found within 10 km of this route.
            </p>
          )}

          <div className="mt-5 divide-y divide-slate-100">
            {nearbyStations.map((station, index) => {
              const facilities = [
                station.diesel === true ? "Diesel" : null,
                station.secure_parking === true ? "Secure parking" : null,
                station.showers === true ? "Showers" : null,
                station.restaurant === true ? "Restaurant" : null,
                station.shop === true ? "Shop" : null,
              ].filter((facility): facility is string => facility !== null);

              return (
                <div key={station.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                      {index + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {station.name}
                        </h3>

                        {station.truck_stop === true ? (
                          <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                            Truck stop
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                            Filling station
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {[station.city, station.province]
                          .filter(Boolean)
                          .join(", ")}
                      </p>

                      <p className="mt-2 text-xs text-slate-600">
                        {station.distanceFromRouteKm} km from route
                        <span className="mx-2">·</span>
                        {station.routePositionKm} km along route
                      </p>

                      {facilities.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {facilities.map((facility) => (
                            <span
                              key={facility}
                              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                            >
                              {facility}
                            </span>
                          ))}
                        </div>
                      )}

                      {station.status === "needs_verification" && (
                        <p className="mt-2 text-xs text-amber-700">
                          Some station details need verification.
                        </p>
                      )}

                      <Link
                        href={`/stations/${station.slug}`}
                        className="mt-3 inline-flex items-center text-sm font-semibold text-blue-700 hover:text-blue-900"
                      >
                        View station details
                        <span className="ml-1">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}