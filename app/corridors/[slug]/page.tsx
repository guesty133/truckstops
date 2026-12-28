
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Route,
  Truck,
  Milestone,
  Navigation,
  Info,
} from "lucide-react";

import CorridorStationList from "@/components/corridors/CorridorStationList";
import {
  getCorridorBySlug,
  getCorridorStations,
} from "@/lib/data/corridors";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const corridor = await getCorridorBySlug(slug);

  if (!corridor) {
    return {
      title: "Corridor Not Found | TruckStops SA",
    };
  }

  return {
    title: `${corridor.road_number} Trucking Corridor | TruckStops SA`,
    description:
      corridor.description ||
      `Explore the ${corridor.road_number} freight corridor, including key towns and truck stops along the route.`,
  };
}

export default async function CorridorDetailPage({ params }: Props) {
  const { slug } = await params;
  const corridor = await getCorridorBySlug(slug);

  if (!corridor) {
    notFound();
  }

  const stations = await getCorridorStations(corridor.id);
  const imagePath = `/corridors/${corridor.slug}.webp`;

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10">
      <Link
        href="/corridors"
        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900"
      >
        <ArrowLeft className="h-4 w-4" />
        All corridors
      </Link>

      {/* Corridor hero */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-slate-900 shadow-sm">
        <div className="absolute inset-0 -z-20">
          <Image
            src={imagePath}
            alt={
              corridor.image_alt ||
              `${corridor.road_number} - ${corridor.name}`
            }
            fill
            priority
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 1200px"
          />
        </div>

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/30" />

        <div className="relative px-6 py-12 md:px-10 md:py-16">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm">
            <Route className="h-7 w-7" />
          </div>

          <p className="font-bold text-blue-300">
            {corridor.road_number}
          </p>

          <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">
            {corridor.name}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white">
            {corridor.origin && (
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 backdrop-blur-sm">
                <MapPin className="h-4 w-4" />
                {corridor.origin}
              </span>
            )}

            {corridor.origin && corridor.destination && (
              <ArrowRight className="h-4 w-4 text-white/70" />
            )}

            {corridor.destination && (
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 backdrop-blur-sm">
                <MapPin className="h-4 w-4" />
                {corridor.destination}
              </span>
            )}
          </div>

          {corridor.description && (
            <p className="mt-7 max-w-4xl text-base leading-8 text-slate-200">
              {corridor.description}
            </p>
          )}

          {corridor.distance_km && (
            <div className="mt-7 inline-flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white backdrop-blur-sm">
              <Route className="h-5 w-5 text-blue-300" />
              <div>
                <p className="text-xs text-slate-300">
                  Approximate corridor distance
                </p>
                <p className="text-lg font-bold">
                  {corridor.distance_km.toLocaleString()} km
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Route overview */}
      {corridor.route_summary && (
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Navigation className="h-5 w-5" />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Route overview
            </h2>
          </div>

          <p className="max-w-5xl text-sm leading-7 text-slate-600 md:text-base">
            {corridor.route_summary}
          </p>
        </section>
      )}

      {/* Key towns */}
      {corridor.key_towns && corridor.key_towns.length > 0 && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <MapPin className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Key towns along the route
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Important towns and locations along this corridor.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {corridor.key_towns.map((town: string, index: number) => (
              <div
                key={`${town}-${index}`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
              >
                <MapPin className="h-4 w-4 text-blue-700" />
                {town}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Corridor highlights */}
      {corridor.highlights && corridor.highlights.length > 0 && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Milestone className="h-5 w-5" />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Corridor highlights
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {corridor.highlights.map((highlight: string, index: number) => (
              <div
                key={`${highlight}-${index}`}
                className="flex items-start gap-3 rounded-xl bg-slate-50 p-4"
              >
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                <p className="text-sm leading-6 text-slate-700">
                  {highlight}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Truck stops */}
      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <Truck className="h-6 w-6 text-blue-700" />

              <h2 className="text-2xl font-bold text-slate-900">
                Truck stops along this corridor
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Find fuel, parking and facilities along this route.
            </p>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
            {stations.length} stops
          </span>
        </div>

        <CorridorStationList stations={stations} />
      </section>
    </main>
  );
}
