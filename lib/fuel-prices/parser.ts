
import * as cheerio from "cheerio";

import type {
  FuelPriceRecord,
  FuelRegion,
  FuelType,
} from "./types";

export const FIA_SOURCE_URL =
  "https://fuelsindustry.org.za/consumer-information/fuel-prices-current-past/";

const SOURCE_NAME = "Fuels Industry Association of South Africa";

const fuelLabels: Record<string, FuelType> = {
  "95 lrp": "Petrol 95 LRP",
  "95 ulp": "Petrol 95 ULP",
  "93 lrp": "Petrol 93 LRP",
  "93 ulp": "Petrol 93 ULP",
  "diesel 0.05%": "Diesel 0.05%",
  "diesel 0.005%": "Diesel 0.005%",
};

const regions: FuelRegion[] = ["Coastal", "Inland"];

function parsePrice(value: string): number | null {
  const normalized = value
    .replace(/\s/g, "")
    .replace(/,/g, ".");

  const cents = Number(normalized);

  if (!Number.isFinite(cents) || cents <= 0) {
    return null;
  }

  return cents;
}

function parseEffectiveDate(value: string): string | null {
  const match = value.match(
    /^(\d{1,2})-([A-Za-z]{3})-(\d{2})$/
  );

  if (!match) return null;

  const [, day, month, shortYear] = match;

  const months: Record<string, string> = {
    Jan: "01",
    Feb: "02",
    Mar: "03",
    Apr: "04",
    May: "05",
    Jun: "06",
    Jul: "07",
    Aug: "08",
    Sep: "09",
    Oct: "10",
    Nov: "11",
    Dec: "12",
  };

  const monthNumber =
    months[month.charAt(0).toUpperCase() + month.slice(1).toLowerCase()];

  if (!monthNumber) return null;

  const year = Number(shortYear) + 2000;

  return `${year}-${monthNumber}-${day.padStart(2, "0")}`;
}

function normalizeProductLabel(value: string): string {
  return value
    .replace(/\(.*?\)/g, "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function parseFiaFuelPrices(
  html: string
): FuelPriceRecord[] {
  const $ = cheerio.load(html);

  const currentYearTables: Array<{
    table: ReturnType<typeof $>;
    dates: string[];
    region: FuelRegion;
  }> = [];

  $("table").each((_, element) => {
    const table = $(element);
    const headerCells = table
      .find("tr")
      .first()
      .find("th, td");

    const headers = headerCells
      .map((_, cell) => $(cell).text().trim())
      .get();

    if (
      headers.length < 2 ||
      headers[0].toLowerCase() !== "products"
    ) {
      return;
    }

    const dates = headers
      .slice(1)
      .map(parseEffectiveDate);

    if (dates.length === 0 || dates.some((date) => date === null)) {
      return;
    }

    currentYearTables.push({
      table,
      dates: dates as string[],
      region: "Coastal",
    });
  });

  if (currentYearTables.length !== 2) {
    throw new Error(
      `Expected 2 current FIA price tables, found ${currentYearTables.length}.`
    );
  }

  const records: FuelPriceRecord[] = [];

  currentYearTables.forEach(({ table, dates }, tableIndex) => {
    const region = regions[tableIndex];

    table.find("tr").slice(1).each((_, row) => {
      const cells = $(row)
        .find("th, td")
        .map((_, cell) => $(cell).text().trim())
        .get();

      if (cells.length < 2) return;

      const productLabel = normalizeProductLabel(cells[0]);
      const fuelType = fuelLabels[productLabel];

      if (!fuelType) return;

      const priceType = fuelType.startsWith("Diesel")
        ? "Wholesale"
        : "Retail";

      cells.slice(1).forEach((value, index) => {
        const effectiveDate = dates[index];

        if (!effectiveDate) return;

        const centsPerLitre = parsePrice(value);

        if (centsPerLitre === null) return;

        records.push({
          fuel_type: fuelType,
          region,
          price_per_litre: Number(
            (centsPerLitre / 100).toFixed(4)
          ),
          price_type: priceType,
          effective_date: effectiveDate,
          source_name: SOURCE_NAME,
          source_url: FIA_SOURCE_URL,
        });
      });
    });
  });

  if (records.length === 0) {
    throw new Error("No fuel price records were extracted from FIA.");
  }

  return records;
}
