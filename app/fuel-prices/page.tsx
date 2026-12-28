import { Suspense } from "react";
import { io } from "next/cache";
import {
  Fuel,
  MapPin,
  CalendarDays,
  Info,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

import { supabase } from "@/lib/supabase/client";

type FuelPrice = {
  id: number;
  fuel_type: string;
  region: "Inland" | "Coastal";
  price_per_litre: number;
  price_type: "Retail" | "Wholesale";
  effective_date: string;
  source_name: string;
  source_url: string;
};

function formatPrice(price: number) {
  return `R${Number(price).toFixed(4)}`;
}

function PriceMovement({
  current,
  previous,
}: {
  current: number;
  previous?: number;
}) {
  if (previous === undefined) {
    return (
      <p className="mt-2 text-xs text-slate-500">
        No previous price available
      </p>
    );
  }

  const difference = current - previous;
  const percentage =
    previous !== 0 ? (difference / previous) * 100 : 0;

  if (difference === 0) {
    return (
      <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-slate-500">
        <Minus className="h-4 w-4" />
        No change
      </p>
    );
  }

  const increased = difference > 0;

  return (
    <p
      className={`mt-2 flex flex-wrap items-center gap-1 text-xs font-semibold ${
        increased ? "text-red-600" : "text-emerald-600"
      }`}
    >
      {increased ? (
        <TrendingUp className="h-4 w-4 text-red-600" />
      ) : (
        <TrendingDown className="h-4 w-4 text-emerald-600" />
      )}

      {increased ? "+" : ""}
      {difference.toFixed(4)} per litre
      {" · "}
      {increased ? "+" : ""}
      {percentage.toFixed(2)}%
    </p>
  );
}

function PriceCard({
  price,
  previousPrice,
}: {
  price: FuelPrice;
  previousPrice?: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">
            {price.fuel_type}
          </p>

          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {formatPrice(price.price_per_litre)}
            <span className="ml-1 text-sm font-semibold text-slate-500">
              / litre
            </span>
          </p>
          <PriceMovement
            current={Number(price.price_per_litre)}
            previous={previousPrice}
            />
        </div>

        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
          <Fuel className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            price.price_type === "Retail"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {price.price_type}
        </span>

        <span className="text-xs text-slate-500">
          {price.region}
        </span>
      </div>
    </div>
  );
}

async function FuelPricesContent() {
  await io();

  const { data, error } = await supabase
    .from("fuel_prices")
    .select("*")
    .order("effective_date", { ascending: false })
    .order("region", { ascending: true })
    .order("fuel_type", { ascending: true })
    .limit(200);

 const prices = (data ?? []) as FuelPrice[];

const latestDate = prices[0]?.effective_date ?? null;

const latestPrices = latestDate
  ? prices.filter(
      (price) => price.effective_date === latestDate
    )
  : [];

function getPreviousPrice(price: FuelPrice) {
  const previous = prices.find(
    (item) =>
      item.fuel_type === price.fuel_type &&
      item.region === price.region &&
      item.price_type === price.price_type &&
      item.effective_date < price.effective_date
  );

  return previous
    ? Number(previous.price_per_litre)
    : undefined;
}

const inlandPrices = latestPrices.filter(
  (price) => price.region === "Inland"
);

const coastalPrices = latestPrices.filter(
  (price) => price.region === "Coastal"
);

const petrolPrices = latestPrices.filter(
  (price) => price.price_type === "Retail"
);

const dieselPrices = latestPrices.filter(
  (price) => price.price_type === "Wholesale"
);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page introduction */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                <Fuel className="h-4 w-4" />
                South African fuel prices
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Fuel price information
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                View the latest available petrol and diesel price
                information for South Africa, including Inland
                and Coastal regions.
              </p>
            </div>

            {latestDate && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:min-w-56">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                  <CalendarDays className="h-4 w-4" />
                  Effective date
                </div>

                <p className="mt-2 text-xl font-extrabold text-slate-900">
                  {new Date(
                    `${latestDate}T00:00:00`
                  ).toLocaleDateString("en-ZA", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            Unable to load fuel prices: {error.message}
          </div>
        ) : prices.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <Fuel className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No fuel prices available
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Fuel price information will appear here once records
              have been collected.
            </p>
          </div>
        ) : (
          <>
            {/* Regional comparison */}
            <section>
              <div className="mb-6">
                <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
                  Regional comparison
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  Compare Inland and Coastal prices
                </h2>

                <p className="mt-2 text-sm text-slate-600">
                  Prices shown are per litre.
                </p>
              </div>

              <div className="grid gap-8 lg:grid-cols-2">
                {[
                  {
                    name: "Inland",
                    icon: MapPin,
                    items: inlandPrices,
                  },
                  {
                    name: "Coastal",
                    icon: MapPin,
                    items: coastalPrices,
                  },
                ].map((region) => {
                  const RegionIcon = region.icon;

                  return (
                    <div
                      key={region.name}
                      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                    >
                      <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                          <RegionIcon className="h-5 w-5" />
                        </div>

                        <h3 className="text-xl font-extrabold text-slate-900">
                          {region.name}
                        </h3>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {region.items.map((price) => (
                          <PriceCard
                            key={price.id}
                            price={price}
                            previousPrice={getPreviousPrice(price)}
                            />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Petrol */}
            <section>
              <div className="mb-6">
                <p className="text-sm font-bold uppercase tracking-wider text-emerald-700">
                  Retail prices
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  Petrol prices
                </h2>

                <p className="mt-2 text-sm text-slate-600">
                  Published petrol retail prices for the latest
                  available effective date.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {petrolPrices.map((price) => (
                  <PriceCard
                    key={price.id}
                    price={price}
                    previousPrice={getPreviousPrice(price)}
                    />
                ))}
              </div>
            </section>

            {/* Diesel */}
            <section>
              <div className="mb-6">
                <p className="text-sm font-bold uppercase tracking-wider text-amber-700">
                  Wholesale prices
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  Diesel prices
                </h2>

                <p className="mt-2 text-sm text-slate-600">
                  Published wholesale diesel list prices for the
                  latest available effective date.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {dieselPrices.map((price) => (
                  <PriceCard
                    key={price.id}
                    price={price}
                    previousPrice={getPreviousPrice(price)}
                    />
                ))}
              </div>
            </section>

            {/* Pricing clarification */}
            <section className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
              <div className="flex items-start gap-4">
                <Info className="mt-1 h-6 w-6 shrink-0 text-blue-700" />

                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Understanding these prices
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-slate-700">
                    Petrol figures are published retail prices.
                    Diesel figures on this page are wholesale list
                    prices, not necessarily the prices charged at
                    individual filling stations. Actual pump prices
                    may differ.
                  </p>
                </div>
              </div>
            </section>

            {/* Source information */}
            <section className="border-t border-slate-200 pt-8">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-red-600" />

                <h2 className="text-lg font-extrabold text-slate-900">
                  Data source
                </h2>
              </div>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Source: {prices[0]?.source_name}.
                {" "}Prices are collected from the published fuel
                price information and stored for historical tracking.
              </p>

              <a
                href={prices[0]?.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-sm font-bold text-blue-700 hover:text-blue-900"
              >
                View original source
                <span className="ml-2">↗</span>
              </a>
            </section>
          </>
        )}
      </div>
    </div>
  );

}

export default function FuelPricesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading fuel prices...
        </div>
      }
    >
      <FuelPricesContent />
    </Suspense>
  );
}
