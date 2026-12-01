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
import { RoleChooserModal } from "@/components/landing/role-chooser-modal";
import { BrandLogo } from "@/components/brand-logo";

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

const HIRE_STEPS = [
  {
    n: 1,
    title: "Post your job for free",
    desc: "Tell us what you need — it’s free and takes a few minutes.",
    icon: FileText,
    color: "bg-[#0B2A4A]",
  },
  {
    n: 2,
    title: "Tradespeople respond",
    desc: "Matched local pros reply with quotes and availability.",
    icon: MessageSquare,
    color: "bg-orange-500",
  },
  {
    n: 3,
    title: "Review profiles and choose",
    desc: "Compare reviews, profiles and offers — then hire with confidence.",
    icon: CalendarCheck,
    color: "bg-[#0B2A4A]",
  },
];

export default async function LandingPage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar isLoggedIn={isLoggedIn} />
      {!isLoggedIn && <RoleChooserModal />}

      {/* ── Hero: left copy + right full-bleed photo, navy strip locked in first screen ── */}
      <section className="relative flex flex-col overflow-x-hidden bg-white lg:h-[calc(100svh-88px)]">
        <div className="relative min-h-0 flex-1">
          {/* Desktop photo — flush to the content right edge (no gutter gap) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-1/2 right-0 hidden overflow-hidden bg-[#d6c4a8] lg:block"
          >
            <Image
              src="/images/hero-tradie-bright.jpg"
              alt=""
              fill
              priority
              className="object-cover object-[center_12%] brightness-[1.06] contrast-[1.04] saturate-[1.05]"
              sizes="50vw"
            />
            <div className="absolute inset-y-0 left-0 w-32 bg-linear-to-r from-white via-white/75 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8 lg:py-6">
            <div className="grid w-full items-center gap-8 lg:grid-cols-2 lg:gap-6">
              <div className="max-w-xl">
                <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0B2A4A] sm:text-5xl lg:text-[3.15rem]">
                  Find the right tradesperson for your{" "}
                  <span className="text-orange-500">next project.</span>
                </h1>

                <p className="mt-4 max-w-lg text-base leading-relaxed text-[#0B2A4A]/75 sm:text-lg">
                  Get multiple quotes, compare reviews and hire trusted professionals — all in one
                  place.
                </p>

                <HeroSearch />

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
                  {HERO_TRUST.map((item) => {
                    const Icon = item.icon;
                    return (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2A4A]"
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F7FB] text-orange-500 shadow-sm ring-1 ring-slate-100">
                          <Icon className="h-4 w-4" strokeWidth={2.25} />
                        </span>
                        {item.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Desktop floating pills */}
              <div className="relative hidden min-h-[360px] lg:block">
                <div className="absolute inset-y-0 right-0 z-20 flex flex-col justify-center gap-3">
                  {HERO_SIDE_PILLS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-3 rounded-2xl border border-white bg-white py-3.5 pr-5 pl-3 shadow-[0_14px_34px_rgba(11,42,74,0.16)]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                          <Icon className="h-5 w-5" strokeWidth={2.25} />
                        </span>
                        <span className="whitespace-nowrap text-sm font-bold tracking-tight text-[#0B2A4A]">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile photo */}
              <div className="relative mx-auto w-full max-w-md lg:hidden">
                <div className="relative aspect-4/5 overflow-hidden rounded-[2rem] bg-slate-100 shadow-2xl shadow-slate-300/40">
                  <Image
                    src="/images/hero-tradie-bright.jpg"
                    alt="British HomeCreww tradesperson ready for your project"
                    fill
                    priority
                    className="object-cover object-center brightness-[1.06] contrast-[1.04] saturate-[1.05]"
                    sizes="100vw"
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {HERO_SIDE_PILLS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 shadow-sm"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-500">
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
        </div>

        {/* Navy strip — shrink-0 so it always sits fully in the first viewport */}
        <div className="relative z-10 w-full shrink-0 bg-[#0B2A4A]">
          <a
            href="#popular-trades"
            className="absolute left-1/2 top-0 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B2A4A] shadow-lg transition hover:bg-orange-50"
            aria-label="Scroll to popular trades"
          >
            <ArrowDown className="h-5 w-5" />
          </a>

          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8 lg:py-7">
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
                  desc: "Plumbing, Electrical, Roofing & more",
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
              href={`/login?callbackUrl=${encodeURIComponent("/customer/jobs/new")}`}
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

      {/* ── How HomeCreww works ── */}
      <section id="how-it-works" className="bg-[#F7FAFC] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
              How HomeCreww works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2A4A] sm:text-4xl">
              How to hire the right tradesperson
            </h2>
            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              Three simple steps from posting your job to choosing the right pro.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HIRE_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="relative rounded-3xl border border-slate-100 bg-white p-7 shadow-sm"
                >
                  {i < HIRE_STEPS.length - 1 && (
                    <div
                      className="absolute right-0 top-14 hidden h-px w-6 translate-x-full border-t border-dashed border-slate-200 md:block"
                      aria-hidden
                    />
                  )}
                  <div className="relative inline-flex">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${step.color} text-white shadow-md`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-xs font-extrabold text-white shadow">
                      {step.n}
                    </span>
                  </div>
                  <p className="mt-5 text-xs font-bold uppercase tracking-wide text-orange-500">
                    Step {step.n}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-[#0B2A4A]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{step.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/customer/register"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-500 px-7 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition-colors hover:bg-orange-600"
            >
              Post your job for free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-sm font-bold text-[#0B2A4A] transition-colors hover:border-orange-200 hover:bg-orange-50"
            >
              Browse tradespeople
            </Link>
          </div>
        </div>
      </section>

      {/* ── Why Choose ── */}
      <section id="about" className="bg-white px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-[#0B2A4A] lg:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center px-8 py-12 text-white sm:px-12 sm:py-14 lg:pr-8">
            <p className="text-sm font-semibold text-orange-400">Why choose HomeCreww?</p>
            <h2 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
              Simple. Safe. <span className="text-orange-400">Stress-free.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
              Transparent pricing, verified professionals, and secure messaging — so you can hire
              with confidence and get the job done right.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { icon: Shield, label: "Verified professionals" },
                { icon: Star, label: "Real customer reviews" },
                { icon: MessageSquare, label: "Secure messaging" },
                { icon: BadgePoundSterling, label: "Clear, fair pricing" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.label}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                      <Icon className="h-4 w-4" strokeWidth={2.25} />
                    </span>
                    <span className="text-sm font-semibold text-white/90">{item.label}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8">
              <Link
                href="/services"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-orange-500 px-5 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                Find a trader
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[260px] sm:min-h-[320px] lg:min-h-full">
            <Image
              src="/images/hero-tradie-bright.jpg"
              alt="Trusted UK tradesperson on site"
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#0B2A4A]/50 via-transparent to-transparent lg:bg-linear-to-l lg:from-transparent lg:via-transparent lg:to-[#0B2A4A]/35" />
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
            <p className="text-base font-semibold text-white sm:text-lg">
              Join thousands of happy customers and skilled tradespeople.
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
      <footer id="contact" className="bg-[#071A30] px-4 pb-8 pt-14 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="mb-4 inline-flex rounded-lg bg-white px-2 py-1.5">
                <BrandLogo size="md" />
              </div>
              <p className="mb-5 text-sm leading-relaxed text-white/85">
                Find, hire and manage trusted tradespeople for every home and construction job.
              </p>
              <div className="space-y-2 text-sm text-white/90">
                <a
                  href="mailto:support@homecreww.com"
                  className="flex items-center gap-2 transition-colors hover:text-orange-400"
                >
                  <Mail className="h-3.5 w-3.5 text-orange-400" /> support@homecreww.com
                </a>
                <a
                  href="tel:+442079460958"
                  className="flex items-center gap-2 transition-colors hover:text-orange-400"
                >
                  <Phone className="h-3.5 w-3.5 text-orange-400" /> +44 20 7946 0958
                </a>
              </div>
            </div>

            {[
              {
                title: "Customers",
                links: [
                  { label: "Find a Trader", href: "/services" },
                  {
                    label: "Post a Job",
                    href: `/login?callbackUrl=${encodeURIComponent("/customer/jobs/new")}`,
                  },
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
                <h4 className="mb-4 text-sm font-bold text-white">{col.title}</h4>
                <ul className="space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-sm font-medium text-white/85 transition-colors hover:text-orange-400"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-8 text-xs text-white/70 sm:flex-row">
            <p>© {new Date().getFullYear()} HomeCreww. All rights reserved.</p>
            <div className="flex gap-5">
              {["Privacy Policy", "Terms of Service"].map((l) => (
                <span key={l} className="cursor-pointer hover:text-white">
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
