
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  Droplets,
  ExternalLink,
  Fuel,
  Gamepad2,
  MapPin,
  Navigation,
  ParkingCircle,
  Phone,
  ShieldCheck,
  ShowerHead,
  Store,
  Truck,
  Utensils,
  WashingMachine,
  Wifi,
  Wrench,
} from "lucide-react";

import { supabase } from "@/lib/supabase/client";
import StationDetailMap from "@/components/map/StationDetailMap";
import StationJsonLd from "@/components/seo/StationJsonLd";
import StationVerificationNotice from "@/components/stations/StationVerificationNotice";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const { data: station } = await supabase
    .from("stations")
    .select("name, description, city, province, brand")
    .eq("slug", slug)
    .maybeSingle();

  if (!station) {
    return {
      title: "Station Not Found | TruckStops SA",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const location = [station.city, station.province]
    .filter(Boolean)
    .join(", ");

  const title = `${station.name} | TruckStops SA`;

  const description =
    station.description?.trim() ||
    `Find information about ${station.name}${
      location ? ` in ${location}` : ""
    }. View station details, facilities, operating hours and directions on TruckStops SA.`;

  const canonicalUrl = `/stations/${slug}`;

  return {
    title,
    description: description.slice(0, 160),

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      title,
      description: description.slice(0, 160),
      type: "website",
      url: canonicalUrl,
      siteName: "TruckStops SA",
    },

    twitter: {
      card: "summary",
      title,
      description: description.slice(0, 160),
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

const facilities = [
  { key: "truck_stop", label: "Truck stop", icon: Truck },
  { key: "fuel", label: "Fuel available", icon: Fuel },
  { key: "diesel", label: "Diesel", icon: Fuel },
  { key: "parking", label: "Truck parking", icon: ParkingCircle },
  { key: "secure_parking", label: "Secure parking", icon: ShieldCheck },
  { key: "overnight_parking", label: "Overnight parking", icon: Clock },
  { key: "showers", label: "Showers", icon: ShowerHead },
  { key: "toilets", label: "Toilets", icon: CheckCircle2 },
  { key: "restaurant", label: "Restaurant", icon: Utensils },
  { key: "food", label: "Food available", icon: Utensils },
  { key: "shop", label: "Shop", icon: Store },
  { key: "wifi", label: "Wi-Fi", icon: Wifi },
  { key: "atm", label: "ATM", icon: Banknote },
  { key: "workshop", label: "Workshop", icon: Wrench },
  { key: "tyres", label: "Tyre services", icon: Wrench },
  { key: "truck_wash", label: "Truck wash", icon: Droplets },
  { key: "laundry", label: "Laundry", icon: WashingMachine },
  { key: "games_room", label: "Games room", icon: Gamepad2 },
  { key: "fence", label: "Fenced premises", icon: ShieldCheck },
];

export default async function StationDetailPage({ params }: Props) {
  const { slug } = await params;

  // Check whether this URL has a replacement slug.
  const { data: redirectRecord, error: redirectError } = await supabase
    .from("station_redirects")
    .select("new_slug")
    .eq("old_slug", slug)
    .maybeSingle();

  if (redirectError) {
    throw new Error("Unable to check station redirects.");
  }

  if (redirectRecord) {
    redirect(`/stations/${redirectRecord.new_slug}`);
  }

  // Load station details.
  const { data: station, error } = await supabase
    .from("stations")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load station details.");
  }

  if (!station) {
    notFound();
  }

  // Fetch additional contact numbers.
  const { data: additionalContacts, error: contactsError } = await supabase
    .from("station_contacts")
    .select("id, phone")
    .eq("station_id", station.id)
    .order("id");

  if (contactsError) {
    throw new Error("Unable to load additional contact numbers.");
  }

  const availableFacilities = facilities.filter(
    (facility) => station[facility.key as keyof typeof station] === true
  );

  const location = [
    station.city,
    station.admin_region,
    station.province,
    station.country,
  ]
    .filter(Boolean)
    .filter(
      (value: string, index: number, values: string[]) =>
        values.indexOf(value) === index
    )
    .join(", ");

  const hasCoordinates =
    station.latitude != null && station.longitude != null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <StationJsonLd station={station} />

      <div className="mb-6">
        <StationVerificationNotice status={station.status} />
      </div>

      <Link
        href="/#stations"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to directory
      </Link>

      {/* Station header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative overflow-hidden bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950" />

          <div className="relative">
            {station.brand && (
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                {station.brand}
              </p>
            )}

            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-3xl">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  {station.name}
                </h1>

                {location && (
                  <p className="mt-4 flex items-center gap-2 text-sm text-slate-300 sm:text-base">
                    <MapPin className="h-5 w-5 shrink-0 text-blue-400" />
                    {location}
                  </p>
                )}
              </div>

              {station.open_24_7 && (
                <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-green-400/30 bg-green-400/10 px-4 py-2 text-sm font-semibold text-green-300">
                  <Clock className="h-4 w-4" />
                  Open 24 hours
                </span>
              )}
            </div>

            {hasCoordinates && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <Navigation className="h-4 w-4" />
                Get directions
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Main content */}
        <div className="grid gap-10 p-5 sm:p-8 lg:grid-cols-3 lg:p-10">
          <div className="min-w-0 space-y-10 lg:col-span-2">
            {/* About */}
            <section>
              <div className="mb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                  Station overview
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  About this station
                </h2>
              </div>

              <p className="whitespace-pre-line text-base leading-8 text-slate-600">
                {station.description ||
                  `${station.name} is a truck stop located in ${
                    location || "South Africa"
                  }.`}
              </p>
            </section>

            {/* Facilities */}
            <section>
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                  What is available
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  Facilities and amenities
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Facilities listed below have been marked as available for
                  this station.
                </p>
              </div>

              {availableFacilities.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {availableFacilities.map((facility) => {
                    const Icon = facility.icon;

                    return (
                      <div
                        key={facility.key}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                          <Icon className="h-5 w-5" />
                        </div>

                        <span className="text-sm font-semibold text-slate-700">
                          {facility.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <p className="text-sm text-slate-500">
                    Facility information is not currently available.
                  </p>
                </div>
              )}

              <p className="mt-4 text-xs text-slate-400">
                Only confirmed facilities are displayed.
              </p>
            </section>

            {/* Additional services */}
            {station.services && (
              <section>
                <div className="mb-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                    More information
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-900">
                    Additional services
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                    {station.services}
                  </p>
                </div>
              </section>
            )}

            {/* Map */}
            {hasCoordinates && (
              <section>
                <div className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                    Find this location
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-900">
                    Station location
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    View the location of {station.name} on the map.
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <StationDetailMap
                    latitude={station.latitude}
                    longitude={station.longitude}
                    name={station.name}
                  />
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            {/* Station information */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Station information
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Contact and location details
                </p>
              </div>

              <div className="mt-5 space-y-6">
                {station.address && (
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <MapPin className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        Street address
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {station.address}
                      </p>
                    </div>
                  </div>
                )}

                {location && (
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <Navigation className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        Area
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {location}
                      </p>
                    </div>
                  </div>
                )}

                {station.phone && (
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <Phone className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        Primary phone
                      </p>
                      <a
                        href={`tel:${station.phone.replace(/[^\d+]/g, "")}`}
                        className="mt-1 block break-all text-sm text-blue-700 hover:underline"
                      >
                        {station.phone}
                      </a>
                    </div>
                  </div>
                )}

                {additionalContacts && additionalContacts.length > 0 && (
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <Phone className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        Alternative contact numbers
                      </p>

                      <div className="mt-2 space-y-2">
                        {additionalContacts.map((contact) => (
                          <a
                            key={contact.id}
                            href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                            className="block break-all text-sm text-blue-700 hover:underline"
                          >
                            {contact.phone}
                          </a>
                        ))}
                      </div>

                      <p className="mt-3 text-xs leading-5 text-slate-400">
                        These additional numbers have not been independently
                        verified.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                    <Clock className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      Operating hours
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {station.open_24_7
                        ? "Open 24 hours"
                        : station.hours || "Hours not confirmed"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Directions */}
            {hasCoordinates && (
              <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <Navigation className="h-5 w-5" />
                </div>

                <h2 className="mt-4 text-base font-bold text-slate-900">
                  Need directions?
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Open the station location in Google Maps to plan your
                  journey.
                </p>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Get directions
                  <ExternalLink className="h-4 w-4" />
                </a>
              </section>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
