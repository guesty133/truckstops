
"use client";

import { Globe2, MapPin, Search } from "lucide-react";

export const amenityOptions = [
  { key: "secure_parking", label: "Secure parking" },
  { key: "parking", label: "Truck parking" },
  { key: "showers", label: "Showers" },
  { key: "toilets", label: "Toilets" },
  { key: "restaurant", label: "Restaurant" },
  { key: "diesel", label: "Diesel" },
  { key: "laundry", label: "Laundry" },
  { key: "wifi", label: "Wi-Fi" },
  { key: "workshop", label: "Workshop" },
  { key: "tyres", label: "Tyre services" },
  { key: "truck_wash", label: "Truck wash" },
  { key: "shop", label: "Shop" },
] as const;

export type AmenityKey = (typeof amenityOptions)[number]["key"];

type StationFiltersProps = {
  searchTerm: string;
  onSearchChange: (value: string) => void;

  selectedCountry: string;
  onCountryChange: (value: string) => void;
  countries: string[];

  selectedProvince: string;
  onProvinceChange: (value: string) => void;
  provinces: string[];
regionLabel: string;

  selectedAmenities: AmenityKey[];
  onAmenityChange: (amenity: AmenityKey) => void;
};

export default function StationFilters({
  searchTerm,
  onSearchChange,
  selectedCountry,
  onCountryChange,
  countries,
  selectedProvince,
  onProvinceChange,
  provinces,
  regionLabel,
  selectedAmenities,
  onAmenityChange,
}: StationFiltersProps) {
  return (
    <section className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1fr_220px_220px]">
        {/* Search */}
        <div>
          <label
            htmlFor="station-search"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
          >
            <Search className="h-4 w-4" />
            Search truck stops
          </label>

          <input
            id="station-search"
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Station, town, country or address..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Country */}
        <div>
          <label
            htmlFor="country-filter"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
          >
            <Globe2 className="h-4 w-4" />
            Filter by country
          </label>

          <select
            id="country-filter"
            value={selectedCountry}
            onChange={(event) => onCountryChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All countries</option>

            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        {/* Province / administrative region */}
        <div>
          <label
            htmlFor="province-filter"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
          >
            <MapPin className="h-4 w-4" />
            Filter by {regionLabel}
          </label>

          <select
            id="province-filter"
            value={selectedProvince}
            onChange={(event) => onProvinceChange(event.target.value)}
            disabled={!selectedCountry}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">All {regionLabel}s</option>

            {provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Facilities */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-800">
            Filter by facilities
          </h2>

          <span className="text-xs text-slate-500">
            {selectedAmenities.length} selected
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {amenityOptions.map((amenity) => (
            <label
              key={amenity.key}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm transition hover:border-blue-300 hover:bg-blue-50"
            >
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity.key)}
                onChange={() => onAmenityChange(amenity.key)}
                className="h-4 w-4 rounded border-slate-300 accent-blue-700"
              />

              <span className="text-slate-700">{amenity.label}</span>
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
