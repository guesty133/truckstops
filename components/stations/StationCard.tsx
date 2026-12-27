
"use client";


import {
  MapPin,
  Fuel,
  ShieldCheck,
  ShowerHead,
  Toilet,
  Utensils,
  Wrench,
  Droplets,
  Wifi,
  Store,
  WashingMachine,
  ParkingCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Station } from "@/lib/types/station";

type StationCardProps = {
  station: Station;
};

const facilityIcons: {
  key: keyof Station;
  label: string;
  icon: LucideIcon;
}[] = [
  { key: "secure_parking", label: "Secure parking", icon: ShieldCheck },
  { key: "parking", label: "Truck parking", icon: ParkingCircle },
  { key: "showers", label: "Showers", icon: ShowerHead },
  { key: "toilets", label: "Toilets", icon: Toilet },
  { key: "restaurant", label: "Restaurant", icon: Utensils },
  { key: "diesel", label: "Diesel", icon: Fuel },
  { key: "laundry", label: "Laundry", icon: WashingMachine },
  { key: "wifi", label: "Wi-Fi", icon: Wifi },
  { key: "workshop", label: "Workshop", icon: Wrench },
  { key: "truck_wash", label: "Truck wash", icon: Droplets },
  { key: "shop", label: "Shop", icon: Store },
];

export default function StationCard({ station }: StationCardProps) {
  const availableFacilities = facilityIcons.filter(
    (facility) => station[facility.key] === true
  );

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900">
            {station.name}
          </h3>

          {station.brand && (
            <p className="mt-1 text-sm font-medium text-blue-700">
              {station.brand}
            </p>
          )}
        </div>

        {station.open_24_7 === true && (
          <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
            Open 24/7
          </span>
        )}
      </div>

      <div className="mt-3 space-y-2 text-sm text-slate-600">
        {(station.city || station.province) && (
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {[station.city, station.province]
                .filter(Boolean)
                .join(", ")}
            </span>
          </div>
        )}

        {station.address && (
          <p className="pl-6 text-xs text-slate-500">
            {station.address}
          </p>
        )}

        {station.phone && (
          <p className="pl-6 text-xs">
            {station.phone}
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Confirmed facilities
        </p>

        {availableFacilities.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {availableFacilities.map((facility) => {
              const Icon = facility.icon;

              return (
                <span
                  key={facility.key}
                  title={facility.label}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-800"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {facility.label}
                </span>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            No facilities confirmed in the directory yet.
          </p>
        )}
      </div>

      {station.description && (
        <p className="mt-3 line-clamp-2 text-sm text-slate-600">
          {station.description}
        </p>
      )}
    </article>
  );
}
