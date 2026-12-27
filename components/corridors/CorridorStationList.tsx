import Link from "next/link";
import {
  MapPin,
  Fuel,
  ParkingCircle,
  ShowerHead,
  Utensils,
  Wifi,
  Wrench,
  ArrowRight,
} from "lucide-react";

import type { getCorridorStations } from "@/lib/data/corridors";

type CorridorStations = Awaited<
  ReturnType<typeof getCorridorStations>
>;

type Props = {
  stations: CorridorStations;
};

const facilityOptions = [
  { key: "diesel", label: "Diesel", icon: Fuel },
  { key: "parking", label: "Truck parking", icon: ParkingCircle },
  { key: "showers", label: "Showers", icon: ShowerHead },
  { key: "restaurant", label: "Restaurant", icon: Utensils },
  { key: "wifi", label: "Wi-Fi", icon: Wifi },
  { key: "workshop", label: "Workshop", icon: Wrench },
] as const;

export default function CorridorStationList({ stations }: Props) {
  if (stations.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        <MapPin className="mx-auto h-9 w-9 text-slate-400" />

        <h3 className="mt-3 font-semibold text-slate-800">
          No truck stops assigned yet
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Station listings will appear here once they have been added to this corridor.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {stations.map((item) => {
        const station = Array.isArray(item.station)
          ? item.station[0]
          : item.station;

        if (!station) return null;

        const facilities = facilityOptions.filter(
          (facility) =>
            station[facility.key as keyof typeof station] === true
        );

        return (
          <article
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded-md bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  Stop {item.sequence_order}
                </span>

                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {station.name}
                </h3>

                {station.brand && (
                  <p className="mt-1 text-sm text-slate-500">
                    {station.brand}
                  </p>
                )}
              </div>

              <Link
                href={`/stations/${station.slug}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                View details
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-4 flex items-start gap-2 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

              <span>
                {[station.city, station.admin_region, station.country]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </div>

            {station.address && (
              <p className="mt-2 text-sm text-slate-500">
                {station.address}
              </p>
            )}

            {facilities.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {facilities.map((facility) => {
                  const Icon = facility.icon;

                  return (
                    <span
                      key={facility.key}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {facility.label}
                    </span>
                  );
                })}
              </div>
            )}

            {item.notes && (
              <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-600">
                {item.notes}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}