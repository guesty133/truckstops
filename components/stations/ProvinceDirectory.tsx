
import Link from "next/link";
import {
  MapPin,
  ArrowRight,
} from "lucide-react";

const provinces = [
  { name: "Western Cape", slug: "western-cape" },
  { name: "KwaZulu-Natal", slug: "kwazulu-natal" },
  { name: "Gauteng", slug: "gauteng" },
  { name: "Mpumalanga", slug: "mpumalanga" },
  { name: "Limpopo", slug: "limpopo" },
  { name: "Eastern Cape", slug: "eastern-cape" },
  { name: "Free State", slug: "free-state" },
  { name: "North West", slug: "north-west" },
  { name: "Northern Cape", slug: "northern-cape" },
];

export default function ProvinceDirectory() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
          Explore by location
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Find Truck Stops by Province
        </h2>

        <p className="mt-3 max-w-2xl text-slate-600">
          Explore truck stops and roadside facilities across South Africa.
          Choose a province to discover available locations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {provinces.map((province) => (
          <Link
            key={province.slug}
            href={`/${province.slug}`}
            className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <MapPin className="h-5 w-5" />
              </div>

              <span className="font-semibold text-slate-800">
                {province.name}
              </span>
            </div>

            <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700" />
          </Link>
        ))}
      </div>
    </section>
  );
}
