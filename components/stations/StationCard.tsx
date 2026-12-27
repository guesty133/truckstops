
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
  Phone,
  Clock,
} from "lucide-react";
import Link from "next/link";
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

  const location = [
    station.city,
    station.admin_region || station.province,
    station.country,
  ]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");

 
  return (
    <article className="group rounded-xl border border-slate-200 bg-white p-4 transition duration-200 hover:border-blue-300 hover:shadow-md sm:p-5">
      <Link
        href={station.slug ? `/stations/${station.slug}` : "#"}
        className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        aria-label={`View details for ${station.name}`}
        onClick={(event) => {
          if (!station.slug) event.preventDefault();
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {station.brand && (
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                {station.brand}
              </p>
            )}

            <h3 className="text-base font-bold leading-snug text-slate-900 transition group-hover:text-blue-800 sm:text-lg">
              {station.name}
            </h3>
          </div>

          {station.open_24_7 === true && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
              <Clock className="h-3.5 w-3.5" />
              24/7
            </span>
          )}
        </div>

        <div className="mt-3 space-y-2">
          {location && (
            <div className="flex items-start gap-2 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <span>{location}</span>
            </div>
          )}

          {station.address && (
            <p className="pl-6 text-xs leading-relaxed text-slate-500">
              {station.address}
            </p>
          )}
        </div>
      </Link>

      {station.phone && (
        <a
          href={`tel:${station.phone.replace(/[^\d+]/g, "")}`}
          className="mt-2 inline-flex items-center gap-2 pl-6 text-sm font-medium text-blue-700 transition hover:text-blue-900"
          aria-label={`Call ${station.name}`}
        >
          <Phone className="h-3.5 w-3.5" />
          {station.phone}
        </a>
      )}

      <div className="mt-4 border-t border-slate-100 pt-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Confirmed facilities
          </h4>

          {availableFacilities.length > 0 && (
            <span className="text-xs text-slate-400">
              {availableFacilities.length} available
            </span>
          )}
        </div>

        {availableFacilities.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {availableFacilities.map((facility) => {
              const Icon = facility.icon;

              return (
                <span
                  key={facility.key}
                  title={facility.label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-1.5 text-xs font-medium text-blue-800"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {facility.label}
                </span>
              );
            })}
          </div>
        ) : (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
            No facilities confirmed in the directory yet.
          </p>
        )}
      </div>

      {station.description && (
        <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {station.description}
        </p>
      )}
    </article>
  );

}
