
import { supabaseAdmin } from "@/lib/supabase/admin";

import type { FuelPriceRecord } from "./types";

export async function saveFuelPrices(
  records: FuelPriceRecord[]
) {
  if (records.length === 0) {
    return {
      inserted: 0,
      error: null,
    };
  }

  const { data, error } = await supabaseAdmin
    .from("fuel_prices")
    .upsert(records, {
      onConflict:
        "fuel_type,region,price_type,effective_date",
      ignoreDuplicates: true,
    })
    .select("id");

  if (error) {
    throw new Error(
      `Failed to save fuel prices: ${error.message}`
    );
  }

  return {
    inserted: data?.length ?? 0,
    error: null,
  };
}
