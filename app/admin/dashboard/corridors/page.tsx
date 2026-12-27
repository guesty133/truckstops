
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import CorridorManager from "@/components/admin/corridors/CorridorManager";

export default function CorridorsAdminPage() {
  return (
    <Suspense
      fallback={
        <main className="p-6">
          <p className="text-sm text-slate-500">
            Loading corridor management...
          </p>
        </main>
      }
    >
      <CorridorsAdminContent />
    </Suspense>
  );
}

async function CorridorsAdminContent() {
  // Defer authenticated and time-dependent operations until request time.
  await io();

  const supabase = await createClient();

  // Verify authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  // Verify administrator permissions
  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=unauthorized");
  }

  // Load corridors
  const { data: corridors, error: corridorError } = await supabase
    .from("corridors")
    .select("*")
    .order("display_order", { ascending: true });

  if (corridorError) {
    throw new Error("Failed to load corridors.");
  }

  // Load stations
  const { data: stations, error: stationError } = await supabase
    .from("stations")
    .select(`
      id,
      name,
      slug,
      brand,
      city,
      country,
      admin_region
    `)
    .order("country", { ascending: true })
    .order("city", { ascending: true })
    .order("name", { ascending: true });

  if (stationError) {
    throw new Error("Failed to load stations.");
  }

  // Load existing corridor assignments
  const { data: assignments, error: assignmentError } = await supabase
    .from("corridor_stations")
    .select(`
      id,
      corridor_id,
      station_id,
      sequence_order,
      notes,
      station:stations (
        id,
        name,
        brand,
        city,
        country
      )
    `)
    .order("sequence_order", { ascending: true });

  if (assignmentError) {
    throw new Error("Failed to load corridor assignments.");
  }

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">
          Corridor Management
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage routes and assign truck stops to each corridor.
        </p>
      </div>

      <CorridorManager
        corridors={corridors ?? []}
        stations={stations ?? []}
        assignments={assignments ?? []}
      />
    </main>
  );
}
