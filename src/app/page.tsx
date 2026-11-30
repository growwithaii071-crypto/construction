import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowDown,
  Shield,
  Star,
  Zap,
  FileText,
  MessageSquare,
  CalendarCheck,
  Users,
  Home,
  Drill,
  Handshake,
  BadgePoundSterling,
  Phone,
  Mail,
} from "lucide-react";
import { auth } from "@/auth";
import { Navbar } from "@/components/landing/navbar";
import { HeroSearch } from "@/components/landing/hero-search";
import { PopularTradesSlider } from "@/components/landing/popular-trades-slider";
import { BrandLogo } from "@/components/brand-logo";
import {
  formatStatCount,
  getPublicMarketingStats,
} from "@/lib/public-stats";

const HERO_SIDE_PILLS = [
  { icon: Users, label: "Compare Quotes" },
  { icon: Star, label: "Read Reviews & Ratings" },
  { icon: Shield, label: "Choose Local Traders" },
  { icon: Handshake, label: "Get the Job Done" },
];

const HERO_TRUST = [
  { icon: Shield, label: "Trusted Professionals" },
  { icon: Star, label: "Verified Reviews" },
  { icon: BadgePoundSterling, label: "No Hidden Fees" },
  { icon: Zap, label: "Quick & Easy" },
];

const STEPS = [
  { n: 1, title: "Post or Search", desc: "Describe your job or browse traders", icon: FileText, color: "bg-[#0B2A4A]" },
  { n: 2, title: "Get Quotes", desc: "Chat and compare offers", icon: MessageSquare, color: "bg-orange-500" },
  { n: 3, title: "Choose & Hire", desc: "Pick the right pro", icon: CalendarCheck, color: "bg-[#0B2A4A]" },
  { n: 4, title: "Get It Done", desc: "Track work to completion", icon: Shield, color: "bg-orange-500" },
];

export default async function LandingPage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const stats = await getPublicMarketingStats();
  const ctaLine =
    stats.customers > 0 && stats.contractors > 0
      ? `Join ${formatStatCount(stats.customers)} homeowners and ${formatStatCount(stats.contractors)} tradespeople on HomeCreww.`
      : stats.contractors > 0
        ? `${formatStatCount(stats.contractors)} tradespeople are already on HomeCreww — hire or join them.`
        : stats.customers > 0
          ? `${formatStatCount(stats.customers)} homeowners use HomeCreww to find trusted trades.`
          : "Join HomeCreww to hire trusted UK tradespeople — or grow your trade business.";

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900">
      <Navbar isLoggedIn={isLoggedIn} />

      {/* ── Hero (matches provided design) ── */}
      <section className="relative overflow-hidden bg-[#EEF3F8]">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] lg:block">
          <Image
            src="/images/hero-tradie.jpg"
            alt="Verified HomeCreww tradesperson ready for your project"
            fill
            priority
            className="object-cover object-[center_20%]"
            sizes="52vw"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#EEF3F8] via-[#EEF3F8]/55 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20 lg:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-6">
            <div className="max-w-xl">
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0B2A4A] sm:text-5xl lg:text-[3.4rem]">
                Find the right tradesperson for your{" "}
                <span className="text-orange-500">next project.</span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#0B2A4A]/80 sm:text-lg">
                Get multiple quotes, compare reviews and hire trusted professionals — all in one
                place.
              </p>

              <HeroSearch />

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
                {HERO_TRUST.map((item) => {
                  const Icon = item.icon;
                  return (
                    <span
                      key={item.label}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2A4A]"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-orange-500 shadow-sm">
                        <Icon className="h-4 w-4" strokeWidth={2.25} />
                      </span>
                      {item.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
              <div className="relative aspect-4/5 overflow-hidden rounded-[2rem] bg-slate-200 shadow-2xl shadow-slate-300/50 lg:hidden">
                <Image
                  src="/images/hero-tradie.jpg"
                  alt="Verified HomeCreww tradesperson ready for your project"
                  fill
                  priority
                  className="object-cover object-center"
                  sizes="100vw"
                />
              </div>

              <div className="absolute inset-y-8 right-0 z-20 hidden flex-col justify-center gap-3 lg:flex xl:right-2">
                {HERO_SIDE_PILLS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 rounded-2xl border border-white/90 bg-white/95 py-3 pr-5 pl-3 shadow-[0_12px_30px_rgba(11,42,74,0.14)] backdrop-blur-sm"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                        <Icon className="h-5 w-5" strokeWidth={2.25} />
                      </span>
                      <span className="whitespace-nowrap text-sm font-bold tracking-tight text-[#0B2A4A]">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 lg:hidden">
                {HERO_SIDE_PILLS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 shadow-sm"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-[#0B2A4A]">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Dark info strip under hero */}
        <div className="relative bg-[#0B2A4A]">
          <a
            href="#popular-trades"
            className="absolute left-1/2 top-0 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B2A4A] shadow-lg transition hover:bg-orange-50"
            aria-label="Scroll to popular trades"
          >
            <ArrowDown className="h-5 w-5" />
          </a>

          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-8">
            <div className="grid flex-1 gap-5 sm:grid-cols-3">
              {[
                {
                  icon: Home,
                  title: "Home Improvements",
                  desc: "Repairs, Renovations & More",
                },
                {
                  icon: Drill,
                  title: "Professional Trades",
                  desc: "Plumbers, Electricians, Builders",
                },
                {
                  icon: Shield,
                  title: "Across the UK",
                  desc: "Local & Reliable",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3 text-white">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-orange-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="mt-0.5 text-xs text-white/65">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              href="/customer/register"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-orange-500 px-6 text-sm font-bold text-orange-400 transition-colors hover:bg-orange-500 hover:text-white"
            >
              Post a Job Today
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Popular Trades ── */}
      <section id="popular-trades" className="bg-white px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold text-[#0B2A4A] sm:text-3xl">Popular Trades</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500 sm:text-base">
              From small jobs to big projects, find the right expert for your needs.
            </p>
          </div>

          <PopularTradesSlider />
        </div>
      </section>

      {/* ── Why Choose + How It Works ── */}
      <section id="how-it-works" className="bg-white px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl border border-slate-100 shadow-xl lg:grid-cols-2">
          {/* Why Choose */}
          <div id="about" className="relative min-h-[320px] bg-[#0B2A4A] p-8 text-white sm:p-10 lg:min-h-[420px]">
            <div className="absolute inset-0">
              <Image
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80"
                alt="Happy customer using HomeCreww"
                fill
                className="object-cover opacity-35"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#0B2A4A] via-[#0B2A4A]/85 to-[#0B2A4A]/55" />
            </div>
            <div className="relative flex h-full max-w-md flex-col justify-end">
              <p className="text-sm font-semibold text-orange-400">Why Choose HomeCreww?</p>
              <h2 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
                Simple. Safe.{" "}
                <span className="text-orange-400">Stress-Free.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                Transparent pricing, verified professionals, and secure messaging — so you can hire with confidence and get the job done right.
              </p>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-white p-8 sm:p-10">
            <h2 className="text-2xl font-extrabold text-[#0B2A4A] sm:text-3xl">How It Works</h2>
            <p className="mt-2 text-sm text-slate-500">Four simple steps from search to done.</p>

            <div className="mt-8 grid grid-cols-2 gap-6 sm:gap-8">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="relative">
                    {i < STEPS.length - 1 && i % 2 === 0 && (
                      <div className="absolute left-[calc(100%+0.25rem)] top-5 hidden h-px w-6 border-t border-dashed border-slate-200 sm:block" />
                    )}
                    <div className="flex flex-col items-start gap-3">
                      <div className="relative">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${step.color} text-white shadow-md`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0B2A4A] text-[10px] font-bold text-white">
                          {step.n}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0B2A4A]">{step.title}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{step.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              href="/services"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0B2A4A] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#163A5F]"
            >
              Find a trader
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA bar ── */}
      <section className="bg-[#0B2A4A] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-orange-400 sm:flex">
              <Users className="h-5 w-5" />
            </div>
            <p className="text-base font-semibold text-white sm:text-lg" data-testid="landing-cta-proof">
              {ctaLine}
            </p>
          </div>
          <Link
            href="/customer/register"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-orange-500 px-7 text-sm font-bold text-white shadow-lg shadow-orange-900/30 transition-colors hover:bg-orange-600"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer id="contact" className="bg-[#071A30] px-4 pb-8 pt-14 text-white/45 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="mb-4 inline-flex rounded-lg bg-white px-2 py-1.5">
                <BrandLogo size="md" />
              </div>
              <p className="mb-5 text-sm leading-relaxed">
                Find, hire and manage trusted tradespeople for every home and construction job.
              </p>
              <div className="space-y-2 text-sm">
                <a href="mailto:support@buildpro.in" className="flex items-center gap-2 hover:text-white/80">
                  <Mail className="h-3.5 w-3.5" /> support@buildpro.in
                </a>
                <a href="tel:+442079460958" className="flex items-center gap-2 hover:text-white/80">
                  <Phone className="h-3.5 w-3.5" /> +44 20 7946 0958
                </a>
              </div>
            </div>

            {[
              {
                title: "Customers",
                links: [
                  { label: "Find a Trader", href: "/services" },
                  { label: "Post a Job", href: "/customer/register" },
                  { label: "How It Works", href: "/#how-it-works" },
                  { label: "Sign In", href: "/login" },
                ],
              },
              {
                title: "Tradespeople",
                links: [
                  { label: "Find Work", href: "/construction/register" },
                  { label: "Register", href: "/construction/register" },
                  { label: "Sign In", href: "/login" },
                ],
              },
              {
                title: "Company",
                links: [
                  { label: "About Us", href: "/#about" },
                  { label: "Contact", href: "/#contact" },
                  { label: "Admin", href: "/login" },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="mb-4 text-sm font-semibold text-white">{col.title}</h4>
                <ul className="space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="text-sm transition-colors hover:text-white/80">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-8 text-xs text-white/30 sm:flex-row">
            <p>© {new Date().getFullYear()} HomeCreww. All rights reserved.</p>
            <div className="flex gap-5">
              {["Privacy Policy", "Terms of Service"].map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
