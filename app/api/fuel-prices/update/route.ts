
import { NextRequest, NextResponse } from "next/server";

import { parseFiaFuelPrices, FIA_SOURCE_URL } from "@/lib/fuel-prices/parser";
import { saveFuelPrices } from "@/lib/fuel-prices/save";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const response = await fetch(FIA_SOURCE_URL, {
      headers: {
        "User-Agent": "TruckStopsSA Fuel Price Monitor",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      throw new Error(
        `FIA request failed with status ${response.status}`
      );
    }

    const html = await response.text();
    const records = parseFiaFuelPrices(html);

    const result = await saveFuelPrices(records);

    return NextResponse.json({
      success: true,
      source: "FIA",
      fetched: records.length,
      inserted: result.inserted,
      latestEffectiveDate: records
        .map((record) => record.effective_date)
        .sort()
        .at(-1),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Fuel price update failed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unknown update error",
      },
      { status: 500 }
    );
  }
}
