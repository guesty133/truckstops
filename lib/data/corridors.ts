import { supabase } from "@/lib/supabase/client";

export async function getCorridors() {
  const { data, error } = await supabase
    .from("corridors")
    .select(`
      id,
      name,
      slug,
      road_number,
      description,
      origin,
      destination,
      display_order
    `)
    .eq("status", "active")
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching corridors:", error.message);
    return [];
  }

  return data ?? [];
}

export async function getCorridorBySlug(slug: string) {
  const { data, error } = await supabase
    .from("corridors")
    .select(`
      id,
      name,
      slug,
      road_number,
      description,
      origin,
      destination,
      display_order
    `)
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    console.error("Error fetching corridor:", error.message);
    return null;
  }

  return data;
}

export async function getCorridorStations(corridorId: number) {
  const { data, error } = await supabase
    .from("corridor_stations")
    .select(`
      id,
      sequence_order,
      notes,
      station:stations (
        id,
        name,
        slug,
        brand,
        city,
        country,
        admin_region,
        address,
        latitude,
        longitude,
        diesel,
        parking,
        secure_parking,
        showers,
        toilets,
        restaurant,
        wifi,
        workshop,
        tyres,
        truck_wash,
        phone,
        hours,
        open_24_7
      )
    `)
    .eq("corridor_id", corridorId)
    .order("sequence_order", { ascending: true });

  if (error) {
    console.error("Error fetching corridor stations:", error.message);
    return [];
  }

  return data ?? [];
}