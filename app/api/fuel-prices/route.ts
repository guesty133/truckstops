
import { NextResponse } from "next/server";

import { supabase } from "@/lib/supabase/client";

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("fuel_prices")
      .select(
        "id, fuel_type, region, price_per_litre, price_type, effective_date, source_name, source_url"
      )
      .order("effective_date", { ascending: false })
      .order("region", { ascending: true })
      .limit(200);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      prices: data ?? [],
    });
  } catch (error) {
    console.error("Fuel prices fetch failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to retrieve fuel prices.",
      },
      { status: 500 }
    );
  }
}
