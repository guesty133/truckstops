
export type FuelRegion = "Inland" | "Coastal";

export type FuelPriceType = "Retail" | "Wholesale";

export type FuelType =
  | "Petrol 93 LRP"
  | "Petrol 93 ULP"
  | "Petrol 95 LRP"
  | "Petrol 95 ULP"
  | "Diesel 0.05%"
  | "Diesel 0.005%";

export type FuelPriceRecord = {
  fuel_type: FuelType;
  region: FuelRegion;
  price_per_litre: number;
  price_type: FuelPriceType;
  effective_date: string;
  source_name: string;
  source_url: string;
};

export type FuelPriceSourceRow = {
  fuelType: FuelType;
  region: FuelRegion;
  centsPerLitre: number;
  priceType: FuelPriceType;
  effectiveDate: string;
};
