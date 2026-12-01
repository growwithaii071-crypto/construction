import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Boxes,
  Home,
  Bath,
  Droplets,
  Bolt,
  Hammer,
  Paintbrush,
  Snowflake,
  Leaf,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { auth } from "@/auth";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";
import { TRADE_GROUPS } from "@/lib/trades";

export const metadata: Metadata = {
  title: "Services — HomeCreww",
  description: "Browse UK trade services and find the right professional for your job.",
};

const MAIN_ICONS: Record<string, LucideIcon> = {
  "Building & Extensions": Building2,
  "Brickwork, Stone & Groundwork": Boxes,
  "Roofing & Chimneys": Home,
  "Kitchens & Bathrooms": Bath,
  "Plumbing, Heating & Cooling": Droplets,
  "Electrical & Security": Bolt,
  "Carpentry, Windows & Doors": Hammer,
  "Decorating & Flooring": Paintbrush,
  "Insulation & Damp": Snowflake,
  "Garden & Outdoor": Leaf,
  "Design, Restoration & Handyman": Wrench,
};

export default async function ServicesCatalogPage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFC] text-slate-900">
      <Navbar isLoggedIn={isLoggedIn} />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Services
            </p>
            <h1 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-[#0B2A4A] sm:text-4xl">
              Browse trades by category
            </h1>
            <p className="mt-3 max-w-xl text-base text-slate-600">
              Pick a service type, then compare local traders, reviews and quotes on HomeCreww.
            </p>
            <Link
              href="/services"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-[#0B2A4A]"
            >
              Or search all traders
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="space-y-8">
            {TRADE_GROUPS.map((group) => {
              const Icon = MAIN_ICONS[group.main] ?? Wrench;
              return (
                <div
                  key={group.main}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                      <Icon className="h-5 w-5" strokeWidth={2.25} />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0B2A4A]">{group.main}</h2>
                      <p className="text-xs font-medium text-slate-500">
                        {group.subs.length} services
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {group.subs.map((sub) => (
                      <Link
                        key={sub}
                        href={`/services?search=${encodeURIComponent(sub)}`}
                        className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#0B2A4A] transition hover:border-orange-200 hover:bg-orange-50"
                      >
                        <span>{sub}</span>
                        <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:text-orange-500" />
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
