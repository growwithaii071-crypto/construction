import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Shield,
  Star,
  BadgeCheck,
  Clock3,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ScrollToTop } from "@/components/landing/scroll-to-top";

const CUSTOMER_LINKS = [
  { label: "Find a Trader", href: "/services" },
  { label: "Browse Services", href: "/trades" },
  {
    label: "Post a Job",
    href: "/post-job",
  },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Create Account", href: "/customer/register" },
];

const CONTRACTOR_LINKS = [
  { label: "Find Work", href: "/construction/register" },
  { label: "Register Company", href: "/construction/register" },
  { label: "Trader Sign In", href: "/login" },
];

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Privacy Notice", href: "/privacy" },
  { label: "Contact", href: "#contact" },
  { label: "Help", href: "/#how-it-works" },
  { label: "Home", href: "/" },
];

const POPULAR_TRADES = [
  "Plumbing",
  "Electrical",
  "Roofing",
  "Painting",
  "Carpentry",
  "Kitchens",
];

const TRUST = [
  { icon: Shield, label: "Verified pros" },
  { icon: Star, label: "Real reviews" },
  { icon: BadgeCheck, label: "Secure messaging" },
  { icon: Clock3, label: "Quick quotes" },
];

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/homecreww24/",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9A5.5 5.5 0 0 1 16.5 22h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9Zm9.75 1.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5Zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5Z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597057294275",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M14 9h3V6h-3c-1.9 0-3.5 1.6-3.5 3.5V12H8v3h2.5v7h3v-7H16l.5-3H13.5v-1.5c0-.6.4-1 1-1Z" />
      </svg>
    ),
  },
] as const;

export function SiteFooter() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-[#071A30] text-white">
      {/* Atmosphere */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 50% at 0% 0%, rgba(249,115,22,0.16), transparent 55%), radial-gradient(ellipse 55% 45% at 100% 100%, rgba(56,189,248,0.1), transparent 50%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top CTA band */}
      <div className="relative border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-12">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
              Ready when you are
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Find the right trader.
              <span className="block text-orange-400">Get the job done.</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              Post once, compare local quotes, and hire with confidence across the UK.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/post-job"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
            >
              Post a job
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:border-orange-300/40 hover:bg-white/10"
            >
              Find a trader
            </Link>
          </div>
        </div>
      </div>

      {/* Main columns */}
      <div className="relative mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(240px,0.95fr)_minmax(0,1.35fr)] lg:items-start lg:gap-10">
          {/* Brand */}
          <div>
            <div className="inline-flex rounded-xl bg-white px-2.5 py-2 shadow-sm">
              <BrandLogo size="md" />
            </div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-orange-400">
              Part of Samaarav Ltd
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
              The UK platform connecting customers with trusted construction professionals —
              from plumbing and electrical to kitchens, roofing and more.
            </p>

            <div className="mt-5 space-y-2.5">
              {[
                {
                  icon: Mail,
                  text: "support@homecreww.com",
                  href: "mailto:support@homecreww.com",
                },
                { icon: Phone, text: "+44 20 7946 0958", href: "tel:+442079460958" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.text}
                    href={item.href}
                    className="group flex items-center gap-3 text-sm text-white/85 transition-colors hover:text-orange-400"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-orange-400 transition group-hover:border-orange-400/30 group-hover:bg-orange-500/10">
                      <Icon className="h-4 w-4" />
                    </span>
                    {item.text}
                  </a>
                );
              })}
              <div className="flex items-start gap-3 text-sm text-white/85">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-orange-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <address className="not-italic leading-relaxed">
                  <span className="font-semibold text-white">Samaarav Ltd</span>
                  <br />
                  124 City Road, London, EC1V 2NX
                </address>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-400">
                Follow us
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`HomeCreww on ${item.label}`}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 text-sm font-semibold text-white/90 transition hover:border-orange-400/40 hover:bg-orange-500/10 hover:text-orange-300"
                  >
                    <span className="text-orange-400">{item.icon}</span>
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Link columns — compact, no large empty middle */}
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 sm:gap-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-orange-400">
                  Customers
                </h4>
                <ul className="mt-4 space-y-2.5">
                  {CUSTOMER_LINKS.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-orange-400">
                  Traders
                </h4>
                <ul className="mt-4 space-y-2.5">
                  {CONTRACTOR_LINKS.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-orange-400">
                  Company
                </h4>
                <ul className="mt-4 space-y-2.5">
                  {COMPANY_LINKS.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-orange-400">
                Popular trades
              </h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {POPULAR_TRADES.map((trade) => (
                  <Link
                    key={trade}
                    href={`/services?search=${encodeURIComponent(trade)}`}
                    className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80 transition hover:border-orange-400/40 hover:bg-orange-500/10 hover:text-orange-300"
                  >
                    {trade}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="mt-10 grid gap-3 border-t border-white/10 py-7 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                  <Icon className="h-4 w-4" strokeWidth={2.25} />
                </span>
                <span className="text-sm font-semibold text-white/90">{item.label}</span>
              </div>
            );
          })}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-8 text-xs text-white/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} HomeCreww · Part of Samaarav Ltd · 124 City
            Road, London, EC1V 2NX
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={`bottom-${item.label}`}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-white/70 transition hover:text-orange-400"
              >
                <span className="text-orange-400">{item.icon}</span>
                {item.label}
              </a>
            ))}
            <span className="hidden text-white/30 sm:inline">·</span>
            <Link href="/privacy" className="transition hover:text-white">
              Privacy Notice
            </Link>
            <Link href="#" className="transition hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>

      <ScrollToTop />
    </footer>
  );
}
