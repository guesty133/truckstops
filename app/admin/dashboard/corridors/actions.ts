"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ActionResult = {
  success: boolean;
  error?: string;
};

async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { supabase, authorized: false };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return { supabase, authorized: false };
  }

  return { supabase, authorized: true };
}

export async function addStationToCorridor(
  corridorId: number,
  stationId: number
): Promise<ActionResult> {
  if (
    !Number.isSafeInteger(corridorId) ||
    corridorId <= 0 ||
    !Number.isSafeInteger(stationId) ||
    stationId <= 0
  ) {
    return {
      success: false,
      error: "Invalid corridor or station.",
    };
  }

  const { supabase, authorized } = await verifyAdmin();

  if (!authorized) {
    return {
      success: false,
      error: "Administrator access required.",
    };
  }

  const { data: corridor, error: corridorError } = await supabase
    .from("corridors")
    .select("id, slug")
    .eq("id", corridorId)
    .maybeSingle();

  if (corridorError || !corridor) {
    return {
      success: false,
      error: "Corridor not found.",
    };
  }

  const { data: station, error: stationError } = await supabase
    .from("stations")
    .select("id")
    .eq("id", stationId)
    .maybeSingle();

  if (stationError || !station) {
    return {
      success: false,
      error: "Station not found.",
    };
  }

  const { data: existing } = await supabase
    .from("corridor_stations")
    .select("id")
    .eq("corridor_id", corridorId)
    .eq("station_id", stationId)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: "This station is already assigned to this corridor.",
    };
  }

  const { data: lastStation, error: orderError } = await supabase
    .from("corridor_stations")
    .select("sequence_order")
    .eq("corridor_id", corridorId)
    .order("sequence_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (orderError) {
    return {
      success: false,
      error: "Could not determine the next station position.",
    };
  }

  const nextOrder = (lastStation?.sequence_order ?? 0) + 1;

  const { error: insertError } = await supabase
    .from("corridor_stations")
    .insert({
      corridor_id: corridorId,
      station_id: stationId,
      sequence_order: nextOrder,
    });

  if (insertError) {
    console.error("Corridor station insert failed:", insertError.message);

    return {
      success: false,
      error: "Could not add station. Please check whether it is already assigned.",
    };
  }

  revalidatePath("/admin/dashboard/corridors");
  revalidatePath(`/corridors/${corridor.slug}`);

  return { success: true };
}

export async function removeStationFromCorridor(
  corridorId: number,
  stationId: number
): Promise<ActionResult> {
  if (
    !Number.isSafeInteger(corridorId) ||
    corridorId <= 0 ||
    !Number.isSafeInteger(stationId) ||
    stationId <= 0
  ) {
    return {
      success: false,
      error: "Invalid corridor or station.",
    };
  }

  const { supabase, authorized } = await verifyAdmin();

  if (!authorized) {
    return {
      success: false,
      error: "Administrator access required.",
    };
  }

  const { data: corridor, error: corridorError } = await supabase
    .from("corridors")
    .select("id, slug")
    .eq("id", corridorId)
    .maybeSingle();

  if (corridorError || !corridor) {
    return {
      success: false,
      error: "Corridor not found.",
    };
  }

  const { error: deleteError } = await supabase
    .from("corridor_stations")
    .delete()
    .eq("corridor_id", corridorId)
    .eq("station_id", stationId);

  if (deleteError) {
    console.error("Corridor station removal failed:", deleteError.message);

    return {
      success: false,
      error: "Could not remove station.",
    };
  }

  revalidatePath("/admin/dashboard/corridors");
  revalidatePath(`/corridors/${corridor.slug}`);

  return { success: true };
}

export async function reorderCorridorStations(
  corridorId: number,
  stationIds: number[]
): Promise<ActionResult> {
  if (
    !Number.isSafeInteger(corridorId) ||
    corridorId <= 0 ||
    !Array.isArray(stationIds) ||
    stationIds.some(
      (id) => !Number.isSafeInteger(id) || id <= 0
    ) ||
    new Set(stationIds).size !== stationIds.length
  ) {
    return { success: false, error: "Invalid station order." };
  }

  const { supabase, authorized } = await verifyAdmin();

  if (!authorized) {
    return { success: false, error: "Unauthorized." };
  }

  const { data: corridor, error: corridorError } = await supabase
    .from("corridors")
    .select("id, slug")
    .eq("id", corridorId)
    .maybeSingle();

  if (corridorError || !corridor) {
    return { success: false, error: "Corridor not found." };
  }

  const { error } = await supabase.rpc("reorder_corridor_stations", {
    p_corridor_id: corridorId,
    p_station_ids: stationIds,
  });

  if (error) {
    console.error("Corridor reorder error:", error);

    return {
      success: false,
      error: "Could not save station order. Please refresh and try again.",
    };
  }

  revalidatePath("/admin/dashboard/corridors");
  revalidatePath(`/corridors/${corridor.slug}`);

  return { success: true };
}