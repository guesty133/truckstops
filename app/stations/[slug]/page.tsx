
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  Fuel,
  ShieldCheck,
  ParkingCircle,
  ShowerHead,
  Utensils,
  Wifi,
  Store,
  Wrench,
  Droplets,
  WashingMachine,
  ArrowLeft,
  CheckCircle2,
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
    `Find information about ${station.name}${location ? ` in ${location}` : ""}. View station details, facilities, operating hours and directions on TruckStops SA.`;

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
  { key: "diesel", label: "Diesel", icon: Fuel },
  { key: "secure_parking", label: "Secure parking", icon: ShieldCheck },
  { key: "parking", label: "Truck parking", icon: ParkingCircle },
  { key: "showers", label: "Showers", icon: ShowerHead },
  { key: "toilets", label: "Toilets", icon: CheckCircle2 },
  { key: "restaurant", label: "Restaurant", icon: Utensils },
  { key: "wifi", label: "Wi-Fi", icon: Wifi },
  { key: "shop", label: "Shop", icon: Store },
  { key: "workshop", label: "Workshop", icon: Wrench },
  { key: "truck_wash", label: "Truck wash", icon: Droplets },
  { key: "laundry", label: "Laundry", icon: WashingMachine },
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
        <StationJsonLd station={station} />
        <div className="mb-6">
          <StationVerificationNotice status={station.status} />
        </div>
      <Link
        href="/#stations"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to directory
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-slate-900 px-6 py-10 text-white sm:px-10">
          {station.brand && (
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-300">
              {station.brand}
            </p>
          )}

          <h1 className="text-3xl font-bold sm:text-4xl">
            {station.name}
          </h1>

          <p className="mt-3 flex items-center gap-2 text-slate-300">
            <MapPin className="h-4 w-4 shrink-0" />
            {[station.city, station.province].filter(Boolean).join(", ")}
          </p>

          {station.open_24_7 && (
            <span className="mt-5 inline-flex rounded-full bg-green-500/15 px-3 py-1 text-sm font-semibold text-green-300">
              Open 24 hours
            </span>
          )}
        </div>

        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section>
              <h2 className="text-xl font-bold text-slate-900">
                About this station
              </h2>

              <p className="mt-3 leading-7 text-slate-600">
                {station.description ||
                  `${station.name} is a truck stop located in ${station.city || station.province || "South Africa"}.`}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900">
                Available facilities
              </h2>

              {availableFacilities.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {availableFacilities.map((facility) => {
                    const Icon = facility.icon;

                    return (
                      <div
                        key={facility.key}
                        className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
                      >
                        <Icon className="h-5 w-5 text-blue-700" />
                        <span className="text-sm font-medium text-slate-700">
                          {facility.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  Facility information is not currently available.
                </p>
              )}

              <p className="mt-4 text-xs text-slate-500">
                Only confirmed facilities are displayed.
              </p>
            </section>

            {station.services && (
              <section>
                <h2 className="text-xl font-bold text-slate-900">
                  Services
                </h2>
                <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
                  {station.services}
                </p>
              </section>
            )}

            {station.latitude !== null && station.longitude !== null && (
            <section>
                <h2 className="text-xl font-bold text-slate-900">
                Station location
                </h2>

                <p className="mt-2 mb-4 text-sm text-slate-500">
                Find {station.name} on the map.
                </p>

                <StationDetailMap
                latitude={station.latitude}
                longitude={station.longitude}
                name={station.name}
                />
            </section>
            )}

          </div>

          <aside className="space-y-5">
            <div className="rounded-xl border border-slate-200 p-5">
              <h2 className="text-lg font-bold text-slate-900">
                Station information
              </h2>

              <div className="mt-5 space-y-5">
                {station.address && (
                  <div className="flex gap-3">
                    <MapPin className="h-5 w-5 shrink-0 text-blue-700" />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Address
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {station.address}
                      </p>
                    </div>
                  </div>
                )}

               {/* Primary phone number */}
            {station.phone && (
            <div className="flex gap-3">
                <Phone className="h-5 w-5 shrink-0 text-blue-700" />
                <div>
                <p className="text-sm font-semibold text-slate-800">
                    Primary phone
                </p>
                <a
                    href={`tel:${station.phone.replace(/[^\d+]/g, "")}`}
                    className="mt-1 block text-sm text-blue-700 hover:underline"
                >
                    {station.phone}
                </a>
                </div>
            </div>
            )}

    {/* Additional phone numbers */}
    {additionalContacts && additionalContacts.length > 0 && (
    <div className="flex gap-3">
        <Phone className="h-5 w-5 shrink-0 text-blue-700" />
        <div>
        <p className="text-sm font-semibold text-slate-800">
            Alternative contact numbers
        </p>

        <div className="mt-2 space-y-2">
            {additionalContacts.map((contact) => (
            <a
                key={contact.id}
                href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                className="block text-sm text-blue-700 hover:underline"
            >
                {contact.phone}
            </a>
            ))}
        </div>

        <p className="mt-2 text-xs text-slate-500">
            These additional numbers have not been independently verified.
        </p>
        </div>
    </div>
    )}

                <div className="flex gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-blue-700" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Operating hours
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {station.open_24_7
                        ? "Open 24 hours"
                        : station.hours || "Hours not confirmed"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {station.latitude !== null &&
              station.longitude !== null && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <MapPin className="h-4 w-4" />
                  Get directions
                </a>
              )}
          </aside>
        </div>
      </div>
    </main>
  );
}
