
"use client";

import {
  Globe2,
  MapPin,
  Search,
  X,
  SlidersHorizontal,
} from "lucide-react";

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
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      {/* Search and location filters */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
        {/* Search */}
        <div className="min-w-0">
          <label
            htmlFor="station-search"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
          >
            <Search className="h-4 w-4 text-blue-700" />
            Search truck stops
          </label>

          <div className="relative">
            <input
              id="station-search"
              type="search"
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Station, brand, town or address..."
              autoComplete="off"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="mt-1.5 text-xs text-slate-500">
            Search by station name, brand, town, province or location.
          </p>
        </div>

        {/* Country */}
        <div>
          <label
            htmlFor="country-filter"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
          >
            <Globe2 className="h-4 w-4 text-blue-700" />
            Filter by country
          </label>

          <select
            id="country-filter"
            value={selectedCountry}
            onChange={(event) => onCountryChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All countries</option>

            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        {/* Administrative region */}
        <div>
          <label
            htmlFor="province-filter"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
          >
            <MapPin className="h-4 w-4 text-blue-700" />
            Filter by {regionLabel}
          </label>

          <select
            id="province-filter"
            value={selectedProvince}
            onChange={(event) => onProvinceChange(event.target.value)}
            disabled={!selectedCountry}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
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
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-blue-700" />

            <h2 className="text-sm font-semibold text-slate-800">
              Filter by facilities
            </h2>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {selectedAmenities.length} selected
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {amenityOptions.map((amenity) => {
            const isSelected = selectedAmenities.includes(amenity.key);

            return (
              <label
                key={amenity.key}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition ${
                  isSelected
                    ? "border-blue-300 bg-blue-50"
                    : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onAmenityChange(amenity.key)}
                  className="h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-700 focus:ring-2 focus:ring-blue-200"
                />

                <span
                  className={`min-w-0 ${
                    isSelected
                      ? "font-semibold text-blue-800"
                      : "text-slate-700"
                  }`}
                >
                  {amenity.label}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
}
