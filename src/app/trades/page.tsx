import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Search,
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

function slugify(label: string) {
  return label
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default async function ServicesCatalogPage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const totalServices = TRADE_GROUPS.reduce((n, g) => n + g.subs.length, 0);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar isLoggedIn={isLoggedIn} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#0B2A4A]">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 80% 60% at 80% 20%, rgba(249,115,22,0.35), transparent 55%), radial-gradient(ellipse 50% 40% at 10% 80%, rgba(56,189,248,0.18), transparent 50%)",
            }}
          />
          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
              Services · {TRADE_GROUPS.length} categories · {totalServices}+ trades
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              Every trade.
              <span className="block text-orange-400">One HomeCreww.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              Browse UK services by category, then compare local traders, reviews and quotes — free
              to start.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/services"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600"
              >
                <Search className="h-4 w-4" />
                Find a trader
              </Link>
              <Link
                href="/customer/register"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/10"
              >
                Post a job free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Jump nav */}
        <nav
          aria-label="Trade categories"
          className="sticky top-[88px] z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden">
            {TRADE_GROUPS.map((group) => (
              <a
                key={group.main}
                href={`#${slugify(group.main)}`}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-[#0B2A4A] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
              >
                {group.main.split(" & ")[0].split(",")[0]}
              </a>
            ))}
          </div>
        </nav>

        {/* Catalog */}
        <section className="relative bg-[#F7FAFC]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-white to-transparent" />
          <div className="relative mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            {TRADE_GROUPS.map((group, index) => {
              const Icon = MAIN_ICONS[group.main] ?? Wrench;
              const id = slugify(group.main);
              return (
                <div
                  key={group.main}
                  id={id}
                  className="scroll-mt-40"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B2A4A] text-orange-400 shadow-md shadow-[#0B2A4A]/20">
                        <Icon className="h-5 w-5" strokeWidth={2.25} />
                      </span>
                      <div>
                        <h2 className="text-xl font-extrabold tracking-tight text-[#0B2A4A] sm:text-2xl">
                          {group.main}
                        </h2>
                        <p className="text-sm text-slate-500">
                          {group.subs.length} services · tap to find traders
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/services?search=${encodeURIComponent(group.subs[0] ?? group.main)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 transition hover:text-[#0B2A4A]"
                    >
                      View traders
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.subs.map((sub) => (
                      <li key={sub}>
                        <Link
                          href={`/services?search=${encodeURIComponent(sub)}`}
                          className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-[0_1px_0_rgba(11,42,74,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_12px_28px_rgba(11,42,74,0.08)]"
                        >
                          <span className="text-sm font-bold text-[#0B2A4A] group-hover:text-orange-600">
                            {sub}
                          </span>
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-300 transition group-hover:bg-orange-500 group-hover:text-white">
                            <ArrowRight className="h-4 w-4" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:px-8">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B2A4A]">Not sure which trade you need?</h2>
              <p className="mt-2 max-w-lg text-sm text-slate-500">
                Post your job once — matched local pros respond with quotes and availability.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/customer/register"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition hover:bg-orange-600"
              >
                Post a job free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 px-6 text-sm font-bold text-[#0B2A4A] transition hover:border-orange-200 hover:bg-orange-50"
              >
                Browse all traders
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
