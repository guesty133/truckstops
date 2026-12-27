
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";
import "maplibre-gl/dist/maplibre-gl.css";

export const metadata: Metadata = {
  title: {
    default: "TruckStops SA | Find Truck Stops Across South Africa",
    template: "%s | TruckStops SA",
  },
  description:
    "Find truck stops, fuel stations, secure parking and facilities across South Africa.",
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
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4"
        >
          Skip to content
        </a>

        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-xl font-bold text-white">
                TS
              </div>

              <div>
                <span className="block text-xl font-extrabold tracking-tight">
                  TruckStops <span className="text-blue-700">SA</span>
                </span>
                <span className="text-xs text-slate-500">
                  South African Truck Stop Directory
                </span>
              </div>
            </Link>

            <nav
              aria-label="Main navigation"
              className="flex items-center gap-5 text-sm font-medium"
            >
              <Link
                href="/"
                className="text-slate-700 transition hover:text-blue-700"
              >
                Home
              </Link>

              <Link
                href="/#stations"
                className="text-slate-700 transition hover:text-blue-700"
              >
                Find Stations
              </Link>
            </nav>
          </div>
        </header>

        {/* Main content */}
        <main id="main-content" className="min-h-[75vh]">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <p className="font-bold text-white">TruckStops SA</p>
              <p className="mt-1 text-sm">
                Helping drivers find truck stops across South Africa.
              </p>
            </div>

            <p className="text-sm text-slate-400">
              South African Truck Stop Directory
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
