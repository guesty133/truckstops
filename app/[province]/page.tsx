
import type { Metadata } from "next";
import { notFound } from "next/navigation";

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
    };
  }

  return {
    title: `Truck Stops in ${province} | TruckStops SA`,
    description: `Find truck stops, fuel stations, secure parking, showers and other facilities in ${province}, South Africa.`,
    alternates: {
      canonical: `/${slug}`,
    },
    openGraph: {
      title: `Truck Stops in ${province}`,
      description: `Explore truck stops and facilities across ${province}, South Africa.`,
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
    .not("latitude", "is", null)
    .not("longitude", "is", null)
    .order("name");

  if (error) {
    throw new Error("Unable to load stations for this province.");
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-700">
          TruckStops SA / {province}
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Truck Stops in {province}
        </h1>

        <p className="mt-3 max-w-3xl text-slate-600">
          Find truck stops, fuel stations, parking facilities and other
          services for truck drivers travelling through {province},
          South Africa.
        </p>

        <p className="mt-4 text-sm font-medium text-slate-500">
          {stations?.length ?? 0} truck stop locations listed
        </p>
      </div>

      <StationExplorer
        stations={(stations ?? []) as Parameters<typeof StationExplorer>[0]["stations"]}
      />
    </main>
  );
}
