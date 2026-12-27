
import { Suspense, type ComponentProps } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Route,
  Search,
  ShieldCheck,
  Truck,
  Fuel,
  Compass,
} from "lucide-react";

import StationExplorer from "@/components/stations/StationExplorer";
import ProvinceDirectory from "@/components/stations/ProvinceDirectory";
import { supabase } from "@/lib/supabase/client";

async function StationData() {
  const [
    { data: stations, error: stationError },
    { data: corridors },
  ] = await Promise.all([
    supabase
      .from("stations")
      .select("*")
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .order("name"),

    supabase
      .from("corridors")
      .select("id, name, slug, road_number, origin, destination")
      .eq("status", "active")
      .order("display_order", { ascending: true })
      .limit(3),
  ]);

  if (stationError) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
        Could not load stations: {stationError.message}
      </p>
    );
  }

  const mappedStations = stations ?? [];

  return (
    <>
      {/* Directory introduction */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
              Explore the directory
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Find truck stops along your route
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Search mapped truck stops by name, location and available
              facilities. Explore the map or browse the station listings
              to find useful places for your journey.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800">
            <MapPin className="h-4 w-4" />
            {mappedStations.length.toLocaleString()} mapped truck stops
          </div>
        </div>

        <div id="stations" className="scroll-mt-28">
          <StationExplorer
            stations={
              mappedStations as ComponentProps<
                typeof StationExplorer
              >["stations"]
            }
          />
        </div>
      </section>

      {/* Featured corridors */}
      {corridors && corridors.length > 0 && (
        <section className="border-y border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
                  Plan your journey
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Explore trucking corridors
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                  Discover truck stops along important road corridors
                  and explore the stations assigned to each route.
                </p>
              </div>

              <Link
                href="/corridors"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900"
              >
                View all corridors
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {corridors.map((corridor) => (
                <Link
                  key={corridor.id}
                  href={`/corridors/${corridor.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:bg-white hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
                    <Route className="h-6 w-6" />
                  </div>

                  <p className="mt-5 text-xs font-bold uppercase tracking-wider text-blue-700">
                    {corridor.road_number || "Truck corridor"}
                  </p>

                  <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                    {corridor.name}
                  </h3>

                  <p className="mt-3 text-sm text-slate-600">
                    {corridor.origin || "Origin"}{" "}
                    <span className="px-1 text-blue-600">→</span>
                    {corridor.destination || "Destination"}
                  </p>

                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700">
                    Explore corridor
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Province directory */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
            Browse by location
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Explore truck stops by province
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Browse the directory by province and discover truck stops
            in different towns and cities across the region.
          </p>
        </div>

        <ProvinceDirectory />
      </section>
    </>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section
        className="relative isolate overflow-hidden bg-slate-950 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(8,25,45,0.95) 0%, rgba(8,25,45,0.82) 48%, rgba(8,25,45,0.40) 100%), url('/images/hero.png')",
        }}
      >
        <div className="mx-auto grid min-h-[540px] max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-blue-100 backdrop-blur">
              <Truck className="h-4 w-4" />
              YOUR SOUTHERN AFRICAN TRUCKING DIRECTORY
            </div>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              The road ahead
              <span className="block text-blue-400">
                starts here.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
              Find truck stops, fuel stations, parking facilities
              and essential services across South Africa and
              Southern Africa. Discover places to stop and explore
              important trucking routes.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#stations"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-blue-500"
              >
                <Search className="h-4 w-4" />
                Find truck stops
              </a>

              <Link
                href="/corridors"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                Explore corridors
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-200">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-400" />
                Location discovery
              </span>

              <span className="flex items-center gap-2">
                <Route className="h-4 w-4 text-blue-400" />
                Route exploration
              </span>

              <span className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-blue-400" />
                Interactive map
              </span>
            </div>
          </div>

          {/* Hero information panel */}
          <div className="hidden lg:flex lg:justify-end">
            <div className="w-full max-w-sm rounded-2xl border border-white/20 bg-slate-950/60 p-7 text-white shadow-2xl backdrop-blur-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600">
                <Truck className="h-8 w-8" />
              </div>

              <h2 className="mt-6 text-2xl font-bold">
                Everything along the way.
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                Explore truck stops and discover useful locations
                for your next journey. Browse by station, province
                or major road corridor.
              </p>

              <div className="mt-6 space-y-4 border-t border-white/15 pt-6">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-blue-400" />
                  <span className="text-sm">Find locations on the map</span>
                </div>

                <div className="flex items-center gap-3">
                  <Fuel className="h-5 w-5 text-blue-400" />
                  <span className="text-sm">Discover fuel stops</span>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-blue-400" />
                  <span className="text-sm">Explore available facilities</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main directory content */}
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
            Loading truck stops, corridors and map...
          </div>
        }
      >
        <StationData />
      </Suspense>
    </div>
  );
}
