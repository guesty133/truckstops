import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Truck,
  MapPin,
  Route,
  Search,
  ArrowRight,
  House,Ruler
} from "lucide-react";

import "./globals.css";
import "maplibre-gl/dist/maplibre-gl.css";
import FuelPriceTicker from "@/components/fuel-prices/FuelPriceTicker";

export const metadata: Metadata = {
  title: {
    default: "TruckStops SA | Truck Stops, Fuel & Secure Parking",
    template: "%s | TruckStops SA",
  },
  description:
    "Discover truck stops, fuel stations, secure truck parking, driver facilities and major trucking routes across South Africa and Southern Africa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-white focus:p-4"
        >
          Skip to content
        </a>

        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-800 text-white shadow-sm">
                <Truck className="h-7 w-7" />
              </div>

              <div>
                <span className="block text-xl font-extrabold tracking-tight text-slate-900">
                  TruckStops <span className="text-blue-700">SA</span>
                </span>
                <span className="text-xs font-medium text-slate-500">
                  Your Southern African Trucking Directory
                </span>
              </div>
            </Link>

            <nav
              aria-label="Main navigation"
              className="flex flex-wrap items-center gap-4 text-sm font-semibold sm:gap-6"
            >
              <Link
                href="/"
                className="flex items-center gap-2 text-slate-700 transition hover:text-blue-700"
              >
                <House className="h-4 w-4" />
                Home
              </Link>

              <Link
                href="/#stations"
                className="flex items-center gap-2 text-slate-700 transition hover:text-blue-700"
              >
                <Search className="h-4 w-4" />
                Find Stations
              </Link>

              <Link
                href="/corridors"
                className="flex items-center gap-2 text-slate-700 transition hover:text-blue-700"
              >
                <Route className="h-4 w-4" />
                Corridors
              </Link>
              <Link
                href="/distance-calculator"
                className="flex items-center gap-2 text-slate-700 transition hover:text-blue-700"
              >
                <Ruler className="h-4 w-4" />
                Calculate Distance
              </Link>
            </nav>
          </div>
        </header>
      
        {/* Fuel price ticker */}
        <FuelPriceTicker />
        {/* Main content */}
        <main id="main-content" className="min-h-[75vh]">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-slate-950 text-slate-300">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
            <div>
              <Link href="/" className="inline-flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
                  <Truck className="h-6 w-6" />
                </div>

                <span className="text-xl font-extrabold text-white">
                  TruckStops <span className="text-blue-400">SA</span>
                </span>
              </Link>

              <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
                Helping truck drivers discover truck stops, fuel stations,
                parking facilities and useful services along Southern
                African roads.
              </p>
            </div>

            <div>
              <h2 className="font-bold text-white">Explore</h2>

              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link
                    href="/"
                    className="transition hover:text-white"
                  >
                    Home
                  </Link>
                </li>

                <li>
                  <Link
                    href="/#stations"
                    className="transition hover:text-white"
                  >
                    Find Truck Stops
                  </Link>
                </li>

                <li>
                  <Link
                    href="/corridors"
                    className="transition hover:text-white"
                  >
                    Trucking Corridors
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-bold text-white">Plan Your Journey</h2>

              <p className="mt-4 text-sm leading-7 text-slate-400">
                Explore available stations and discover important
                trucking routes across the region.
              </p>

              <Link
                href="/#stations"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Explore the directory
                <ArrowRight className="h-4 w-4" />
              </Link>

              <p className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="h-4 w-4" />
                South Africa and Southern Africa
              </p>
            </div>
          </div>

          <div className="border-t border-slate-800">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <p>
                © 2026 TruckStops SA. All rights
                reserved.
              </p>

              <p>Built for the road ahead.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}