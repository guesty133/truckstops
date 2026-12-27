
"use client";

import { useMemo, useState } from "react";
import {
  MapPin,
  List,
  Map as MapIcon,
  SlidersHorizontal,
} from "lucide-react";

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

  const hasActiveFilters = Boolean(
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
    setSelectedStationId(null);
  }

  return (
    <section className="space-y-6">
      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-blue-700" />

          <h2 className="font-bold text-slate-900">
            Find a truck stop
          </h2>
        </div>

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
      </div>

      {/* Results heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Truck stops directory
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredStations.length}
            </span>{" "}
            of {stations.length} truck stops
            {mapStations.length !== filteredStations.length && (
              <span className="text-slate-400">
                {" "}· {mapStations.length} mapped
              </span>
            )}
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-50"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Results */}
      {filteredStations.length > 0 ? (
        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">

          {/* Station listings */}
          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
              <div className="flex items-center gap-2">
                <List className="h-5 w-5 text-blue-700" />

                <h3 className="font-bold text-slate-900">
                  Station listings
                </h3>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {filteredStations.length} results
              </span>
            </div>

            <div className="grid gap-3 p-3 sm:p-4 xl:max-h-[760px] xl:overflow-y-auto">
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
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapIcon className="h-5 w-5 text-blue-700" />

                <h3 className="font-bold text-slate-900">
                  Explore the map
                </h3>
              </div>

              <span className="text-xs font-medium text-slate-500">
                {mapStations.length} locations
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-24">
              {mapStations.length > 0 ? (
                <StationMap
                  stations={mapStations}
                  selectedStationId={selectedStationId}
                  onStationSelect={setSelectedStationId}
                />
              ) : (
                <div className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
                  <MapPin className="h-10 w-10 text-slate-300" />

                  <h3 className="mt-3 font-semibold text-slate-800">
                    No mapped locations
                  </h3>

                  <p className="mt-2 max-w-sm text-sm text-slate-500">
                    The matching truck stops do not currently have
                    coordinates available for display on the map.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* No results */
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <MapPin className="mx-auto h-12 w-12 text-slate-300" />

          <h3 className="mt-4 text-lg font-bold text-slate-900">
            No truck stops found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            We couldn't find any truck stops matching your search.
            Try changing your search or removing some facility filters.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
