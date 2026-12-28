
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, Truck } from "lucide-react";

import StationExplorer from "@/components/stations/StationExplorer";
import { supabase } from "@/lib/supabase/client";
import { getProvinceName } from "@/lib/utils/provinces";

export const instant = false;

type Props = {
  params: Promise<{
    province: string;
  }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { province: slug } = await params;
  const province = getProvinceName(slug);

  if (!province) {
    return {
      title: "Province Not Found | TruckStops SA",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `Truck Stops in ${province} | TruckStops SA`;
  const description =
    `Discover truck stops and truck-friendly facilities in ${province}, South Africa. ` +
    `Find fuel stations, secure parking, showers, restaurants and other services along your route.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/${slug}`,
      type: "website",
    },
  };
}

export default async function ProvincePage({ params }: Props) {
  const { province: slug } = await params;
  const province = getProvinceName(slug);

  if (!province) {
    notFound();
  }

  const { data: stations, error } = await supabase
    .from("stations")
    .select("*")
    .eq("province", province)
    .order("name", { ascending: true });

  if (error) {
    console.error("Province station query failed:", error.message);
    throw new Error("Unable to load stations for this province.");
  }

  const stationCount = stations?.length ?? 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-700">
          TruckStops SA / South Africa / {province}
        </p>

        {/* Page heading */}
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Truck Stops in {province}
          </h1>

          <p className="mt-4 text-base leading-7 text-slate-600">
            Explore truck stops and truck-friendly facilities across{" "}
            {province}, South Africa. Discover fuel stations, truck
            parking, secure parking, showers, restaurants and other
            useful services for your journey.
          </p>
        </div>

        {/* Directory statistics */}
        <div className="mt-6 flex flex-wrap gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <Truck className="h-5 w-5 text-blue-700" />

            <div>
              <p className="text-lg font-bold text-slate-900">
                {stationCount}
              </p>
              <p className="text-xs text-slate-500">
                Listed locations
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <MapPin className="h-5 w-5 text-blue-700" />

            <div>
              <p className="text-lg font-bold text-slate-900">
                {stations?.filter(
                  (station) =>
                    station.latitude !== null &&
                    station.longitude !== null
                ).length ?? 0}
              </p>
              <p className="text-xs text-slate-500">
                Mapped locations
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Station discovery */}
      <StationExplorer
        stations={
          (stations ?? []) as Parameters<
            typeof StationExplorer
          >[0]["stations"]
        }
      />
    </main>
  );
}
