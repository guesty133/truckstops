
"use client";

import { useMemo, useState } from "react";
import { MapPin, List, Map as MapIcon } from "lucide-react";
import StationMap from "@/components/map/StationMap";
import StationCard from "./StationCard";
import StationFilters from "./StationFilters";
import type { AmenityKey } from "./StationFilters";
import { Station } from "@/lib/types/station";

type StationExplorerProps = {
  stations: Station[];
};

export default function StationExplorer({
  stations,
}: StationExplorerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<AmenityKey[]>([]);
  const [selectedStationId, setSelectedStationId] =
    useState<number | null>(null);

  const countries = useMemo(() => {
    return Array.from(
      new Set(
        stations
          .map((station) => station.country)
          .filter((country): country is string =>
            Boolean(country?.trim())
          )
      )
    ).sort();
  }, [stations]);

 const administrativeRegions = useMemo(() => {
  if (!selectedCountry) return [];

  return Array.from(
    new Set(
      stations
        .filter((station) => station.country === selectedCountry)
        .map((station) => station.admin_region)
        .filter((region): region is string =>
          Boolean(region?.trim())
        )
    )
  ).sort();
}, [stations, selectedCountry]);

const regionLabel =
  selectedCountry === "South Africa"
    ? "province"
    : "administrative region";

  function handleCountryChange(country: string) {
    setSelectedCountry(country);
    setSelectedProvince("");
  }

  function toggleAmenity(amenity: AmenityKey) {
    setSelectedAmenities((current) =>
      current.includes(amenity)
        ? current.filter((item) => item !== amenity)
        : [...current, amenity]
    );
  }

  const filteredStations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return stations.filter((station) => {
      const matchesCountry =
        !selectedCountry || station.country === selectedCountry;

      const matchesProvince =
        !selectedProvince ||
        station.admin_region === selectedProvince;

      const searchableText = [
        station.name,
        station.city,
        station.country,
        station.admin_region,
        station.province,
        station.brand,
        station.address,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesAmenities = selectedAmenities.every(
        (amenity) =>
          (station as Partial<Record<AmenityKey, boolean>>)[amenity] === true
      );

      return (
        matchesCountry &&
        matchesProvince &&
        matchesSearch &&
        matchesAmenities
      );
    });
  }, [
    stations,
    searchTerm,
    selectedCountry,
    selectedProvince,
    selectedAmenities,
  ]);

  const mapStations = useMemo(
    () =>
      filteredStations.filter(
        (station): station is typeof station & {
          latitude: number;
          longitude: number;
        } => station.latitude !== null && station.longitude !== null
      ),
    [filteredStations]
  );

  const hasActiveFilters =
    Boolean(
      searchTerm ||
      selectedCountry ||
      selectedProvince ||
      selectedAmenities.length
    );

  function clearFilters() {
    setSearchTerm("");
    setSelectedCountry("");
    setSelectedProvince("");
    setSelectedAmenities([]);
  }

  return (
    <section>
      <StationFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCountry={selectedCountry}
        onCountryChange={handleCountryChange}
        countries={countries}
        selectedProvince={selectedProvince}
        onProvinceChange={setSelectedProvince}
        provinces={administrativeRegions}
        regionLabel={regionLabel}
        selectedAmenities={selectedAmenities}
        onAmenityChange={toggleAmenity}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Truck stops directory
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Showing {filteredStations.length} of {stations.length} stations
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-blue-700 hover:text-blue-900"
          >
            Clear all filters
          </button>
        )}
      </div>

      {filteredStations.length > 0 ? (
        <div className="grid min-w-0 gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* Station cards */}
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <List className="h-4 w-4" />
              Station listings
            </div>

            <div className="grid gap-3 lg:max-h-[720px] lg:overflow-y-auto lg:pr-2">
              {filteredStations.map((station) => (
                <StationCard
                  key={station.id}
                  station={station}
                />
              ))}
            </div>
          </div>

          {/* Interactive map */}
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <MapIcon className="h-4 w-4" />
              Station map
            </div>

            <div className="lg:sticky lg:top-24">
              <StationMap
                stations={mapStations}
                selectedStationId={selectedStationId}
                onStationSelect={setSelectedStationId}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <MapPin className="mx-auto h-10 w-10 text-slate-300" />

          <h2 className="mt-3 text-lg font-semibold text-slate-800">
            No truck stops found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try changing your search or removing some facility filters.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
