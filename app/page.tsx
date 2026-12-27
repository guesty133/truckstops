
import { Suspense, type ComponentProps } from "react";
import StationExplorer from "@/components/stations/StationExplorer";
import ProvinceDirectory from "@/components/stations/ProvinceDirectory";
import { supabase } from "@/lib/supabase/client";

async function StationData() {
  const { data: stations, error } = await supabase
    .from("stations")
    .select("*")
    .not("latitude", "is", null)
    .not("longitude", "is", null)
    .order("name");

  if (error) {
    return (
      <p className="text-red-600">
        Could not load stations: {error.message}
      </p>
    );
  }

  return (
    <>
      <p className="mb-4 text-lg font-semibold">
        {stations.length} truck stops found
      </p>

     <div id="stations" className="scroll-mt-24">      
        <StationExplorer
          stations={(stations ?? []) as ComponentProps<typeof StationExplorer>["stations"]}
        />

        <ProvinceDirectory />
    </div>
    </>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen p-6">
      <h1 className="mb-4 text-3xl font-bold">
        Find Truck Stops Across South Africa
      </h1>

      <Suspense
        fallback={
          <p className="py-8">Loading truck stops and map...</p>
        }
      >
        <StationData />
      </Suspense>
    </main>
  );
}
