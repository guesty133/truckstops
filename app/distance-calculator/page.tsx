import type { Metadata } from "next";
import DistanceCalculator from "@/components/routing/DistanceCalculator";

export const metadata: Metadata = {
  title: "Truck Route Distance Calculator | TruckStops SA",
  description:
    "Calculate driving distances and estimated travel times between locations in South Africa. Find truck stops along your journey.",
};

export default function DistanceCalculatorPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Truck Route Distance Calculator
        </h1>

        <p className="mt-3 max-w-3xl text-gray-600">
          Enter your starting point and destination to calculate the driving
          distance and estimated travel time.
        </p>
      </div>

      <DistanceCalculator />
    </main>
  );
}