
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";

import {
  LogOut,
  Route,
  Truck,
  Settings,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/admin/actions";

export const metadata: Metadata = {
  title: "Admin Dashboard | TruckStops SA",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-6 py-10">
          <p className="text-sm text-slate-500">
            Loading admin dashboard...
          </p>
        </main>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  // Defer time-dependent operations until request time.
  await io();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=unauthorized");
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            TruckStops SA
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Signed in as {user.email}
          </p>
        </div>

        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/dashboard/corridors"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Route className="h-6 w-6" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Manage Corridors
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage N1, N2 and N3 routes and assign truck stops.
          </p>
        </Link>

        <Link
          href="/admin/dashboard/stations"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Truck className="h-6 w-6" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Manage Stations
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage station information and directory records.
          </p>
        </Link>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Settings className="h-6 w-6" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Administration
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Additional management tools will be added here.
          </p>
        </div>
      </div>
    </main>
  );
}
