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
} from "lucide-react";
import CorridorStationList from "@/components/corridors/CorridorStationList";
import { getCorridorStations } from "@/lib/data/corridors";
import { getCorridorBySlug } from "@/lib/data/corridors";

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
    description: corridor.description,
  };
}

export default async function CorridorDetailPage({ params }: Props) {
  const { slug } = await params;
  const corridor = await getCorridorBySlug(slug);

  if (!corridor) {
    notFound();
  }

  const stations = await getCorridorStations(corridor.id);
  const imagePath = `/corridors/${corridor.slug}.png`;

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10">
      <Link
        href="/corridors"
        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
      >
        <ArrowLeft className="h-4 w-4" />
        All corridors
      </Link>
        <section className="relative isolate overflow-hidden rounded-2xl bg-slate-200 shadow-sm">
            <div className="absolute inset-0 -z-20">
                <Image
                src={imagePath}
                alt={`${corridor.road_number} - ${corridor.name}`}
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
                <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 backdrop-blur-sm">
                    <MapPin className="h-4 w-4" />
                    {corridor.origin}
                </span>

                <ArrowRight className="h-4 w-4 text-white/70" />

                <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 backdrop-blur-sm">
                    <MapPin className="h-4 w-4" />
                    {corridor.destination}
                </span>
                </div>

                <p className="mt-7 max-w-4xl text-base leading-8 text-slate-200">
                {corridor.description}
                </p>
            </div>
            </section>
  


    <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
            <Truck className="h-6 w-6 text-blue-700" />

            <h2 className="text-2xl font-bold text-slate-900">
                Truck stops along this corridor
            </h2>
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