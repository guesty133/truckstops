
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Fuel, ArrowRight } from "lucide-react";

type FuelPrice = {
  id: number;
  fuel_type: string;
  region: "Inland" | "Coastal";
  price_per_litre: number;
  price_type: "Retail" | "Wholesale";
  effective_date: string;
};

export default function FuelPriceTicker() {
  const [prices, setPrices] = useState<FuelPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPrices() {
      try {
        const response = await fetch("/api/fuel-prices", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to fetch fuel prices");
        }

        const result = await response.json();

        if (active && result.success) {
          setPrices(result.prices ?? []);
        }
      } catch (error) {
        console.error("Fuel ticker error:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPrices();

    return () => {
      active = false;
    };
  }, []);

  if (loading || prices.length === 0) {
    return null;
  }

  const latestDate = prices
    .map((price) => price.effective_date)
    .sort()
    .at(-1);

  const latestPrices = prices.filter(
    (price) => price.effective_date === latestDate
  );

  const formatPrice = (value: number) =>
    `R${value.toFixed(4)}/L`;

  const items = latestPrices.filter(
    (price) =>
      price.fuel_type === "Petrol 95 ULP" ||
      price.fuel_type === "Petrol 93 ULP" ||
      price.fuel_type === "Diesel 0.05%"
  );

  if (items.length === 0) return null;

  const tickerContent = (
    <div className="flex w-max items-center gap-8 whitespace-nowrap">
      {items.map((price) => (
        <span
          key={`${price.region}-${price.fuel_type}`}
          className="text-sm"
        >
          <span className="font-semibold">
            {price.region}
          </span>
          {" · "}
          {price.fuel_type}
          {" "}
          <span className="font-bold">
            {formatPrice(price.price_per_litre)}
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="border-b border-slate-200 bg-slate-950 text-white">
      <div className="flex items-center gap-4 px-4 py-2">
        <Link
          href="/fuel-prices"
          className="flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-400"
        >
          <Fuel size={17} />
          Fuel Prices
          <ArrowRight size={14} />
        </Link>

        <div
          className="min-w-0 flex-1 overflow-hidden"
          aria-label="Latest fuel prices"
        >
          <div className="fuel-ticker-track flex w-max items-center gap-8 hover:[animation-play-state:paused] motion-reduce:animate-none">
            {tickerContent}
            <span aria-hidden="true">{tickerContent}</span>
          </div>
        </div>

        <span className="hidden shrink-0 text-xs text-slate-400 sm:block">
          Updated {latestDate}
        </span>
      </div>
    </div>
  );
}
