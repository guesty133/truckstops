import { supabase } from "@/lib/supabase/client";

export async function getStationsForCorridorAssignment() {
  const { data, error } = await supabase
    .from("stations")
    .select(`
      id,
      name,
      slug,
      brand,
      city,
      country,
      admin_region,
      latitude,
      longitude
    `)
    .order("country", { ascending: true })
    .order("city", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching stations:", error.message);
    return [];
  }

  return data ?? [];
}