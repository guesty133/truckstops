import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin Login | TruckStops SA",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight text-slate-900"
          >
            TruckStops <span className="text-blue-700">SA</span>
          </Link>
        </div>

        <LoginForm />

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/" className="hover:text-blue-700">
            Return to homepage
          </Link>
        </p>
      </div>
    </main>
  );
}