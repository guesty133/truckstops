import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Route, MapPin } from "lucide-react";
import { getCorridors } from "@/lib/data/corridors";
export const instant = false;

export const metadata: Metadata = {
  title: "Major Trucking Corridors | TruckStops SA",
  description:
    "Explore major South African freight corridors, including the N1, N2 and N3. Find truck stops along important transport routes.",
};

export default async function CorridorsPage() {
  const corridors = await getCorridors();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10">
      <div className="mb-10">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-700">
          <Route className="h-5 w-5" />
          Freight route directory
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Major Trucking Corridors
        </h1>

        <p className="mt-3 max-w-3xl text-slate-600">
          Explore major freight routes across Southern Africa and discover
          truck stops, fuel stations and facilities along the way.
        </p>
      </div>

      {corridors.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {corridors.map((corridor) => (
            <Link
              key={corridor.id}
              href={`/corridors/${corridor.slug}`}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Route className="h-6 w-6" />
              </div>

              <p className="text-sm font-bold text-blue-700">
                {corridor.road_number}
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {corridor.name}
              </h2>

              <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>
                  {corridor.origin} → {corridor.destination}
                </span>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                {corridor.description}
              </p>

              <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-blue-700">
                Explore corridor
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-lg bg-slate-50 p-6 text-slate-600">
          No active corridors are available yet.
        </p>
      )}
    </main>
  );
}