
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  MapPin,
  Route,
  Truck,
  Milestone,
} from "lucide-react";
import { getCorridors } from "@/lib/data/corridors";

export const instant = false;

export const metadata: Metadata = {
  title: "Major Trucking Corridors | TruckStops SA",
  description:
    "Explore major South African freight corridors, their routes, key towns and truck stops. Plan journeys along important transport routes.",
};

export default async function CorridorsPage() {
  const corridors = await getCorridors();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10">
      <section className="mb-10">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-700">
          <Route className="h-5 w-5" />
          Freight route directory
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
          Major Trucking Corridors
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
          Explore important freight routes across South Africa. Discover
          major roads, key towns and truck stops along the way.
        </p>

        <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-blue-700" />
            Freight routes
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-700" />
            Key destinations
          </div>
          <div className="flex items-center gap-2">
            <Milestone className="h-4 w-4 text-blue-700" />
            Truck stops along the way
          </div>
        </div>
      </section>

      {corridors.length > 0 ? (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {corridors.map((corridor) => {
            const imagePath = `/corridors/${corridor.slug}.webp`;

            return (
              <Link
                key={corridor.id}
                href={`/corridors/${corridor.slug}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                <div className="relative h-52 overflow-hidden bg-slate-200">
                  <Image
                    src={imagePath}
                    alt={
                      corridor.image_alt ||
                      `${corridor.road_number} - ${corridor.name}`
                    }
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                  <span className="absolute bottom-4 left-4 rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-bold text-white shadow">
                    {corridor.road_number}
                  </span>
                </div>

                <div className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 transition group-hover:text-blue-700">
                    {corridor.name}
                  </h2>

                  <div className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                    <span>
                      {corridor.origin} → {corridor.destination}
                    </span>
                  </div>

                  {corridor.distance_km && (
                    <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <Route className="h-4 w-4 text-blue-700" />
                      Approximately {corridor.distance_km.toLocaleString()} km
                    </div>
                  )}

                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {corridor.description ||
                      "Explore this freight corridor and discover truck stops along the route."}
                  </p>

                  {corridor.key_towns && corridor.key_towns.length > 0 && (
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Key towns
                      </p>
                      <p className="text-sm leading-6 text-slate-600">
                        {corridor.key_towns.slice(0, 3).join(" · ")}
                        {corridor.key_towns.length > 3 && " · ..."}
                      </p>
                    </div>
                  )}

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-sm font-semibold text-blue-700">
                      Explore corridor
                    </span>
                    <ArrowRight className="h-4 w-4 text-blue-700 transition group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
          <Route className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No active corridors yet
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Check back soon as more freight routes are added.
          </p>
        </div>
      )}
    </main>
  );
}
