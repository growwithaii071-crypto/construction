import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Handshake,
  HeartHandshake,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { auth } from "@/auth";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata: Metadata = {
  title: "About Us — HomeCreww",
  description:
    "HomeCreww connects homeowners with trusted local professionals — plumbers, electricians, painters, cleaners, handymen, gardeners and more.",
};

const STEPS = [
  {
    n: "01",
    title: "Tell us what you need",
    body: "Describe the job and when you’d like it done.",
  },
  {
    n: "02",
    title: "Compare your options",
    body: "Browse profiles, reviews and clear quotes from local pros.",
  },
  {
    n: "03",
    title: "Book with confidence",
    body: "Choose your crew, confirm the details and get the job done.",
  },
];

const VALUES = [
  {
    icon: Shield,
    title: "Trust first",
    body: "Every professional on HomeCreww is verified and reviewed before they can take on jobs.",
  },
  {
    icon: Sparkles,
    title: "Transparent pricing",
    body: "You see what you’ll pay before work begins, with no nasty surprises.",
  },
  {
    icon: BadgeCheck,
    title: "Quality you can count on",
    body: "Honest reviews from real customers help great work rise to the top.",
  },
  {
    icon: Users,
    title: "Support for local pros",
    body: "We help independent tradespeople and small businesses grow, with fair terms and the tools to manage their work.",
  },
];

export default async function AboutPage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6FA]">
      <Navbar isLoggedIn={isLoggedIn} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="/images/hero-tradie-bright.jpg"
              alt="HomeCreww tradespeople on a UK project"
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-[#0B2A4A]/78" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2A4A] via-[#0B2A4A]/40 to-transparent" />
          </div>

          <div className="relative mx-auto max-w-4xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
              About HomeCreww
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Great homes are built by great people.
              <span className="mt-2 block text-orange-400">We help you find them.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              HomeCreww is a marketplace that connects homeowners with trusted local
              professionals. That covers plumbers, electricians, painters, cleaners,
              handymen, gardeners and more. Whether it&apos;s a leaking tap or a full
              renovation, you can find the right crew in minutes instead of days.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600"
              >
                Find a pro
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/construction/register"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Join as a professional
              </Link>
            </div>
          </div>
        </section>

        {/* Why we started */}
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
                Why we started
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B2A4A] sm:text-4xl">
                Reliable help shouldn&apos;t be hard to find.
              </h2>
            </div>
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Finding someone reliable for a home job shouldn&apos;t mean endless phone
              calls, unanswered messages and quotes that don&apos;t add up. Good
              tradespeople also deserve a simple way to reach customers who value their
              work. We built HomeCreww to fix both sides of that problem.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-slate-200/80 bg-white px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
              How it works
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-extrabold tracking-tight text-[#0B2A4A]">
              From brief to booking in three steps.
            </h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((step) => (
                <li
                  key={step.n}
                  className="relative rounded-3xl border border-slate-100 bg-[#F8FAFC] p-6"
                >
                  <span className="text-sm font-bold text-orange-500">{step.n}</span>
                  <h3 className="mt-3 text-lg font-bold text-[#0B2A4A]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What we stand for */}
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
              What we stand for
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-extrabold tracking-tight text-[#0B2A4A]">
              Built around trust, clarity and local craft.
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {VALUES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600">
                      <Icon className="h-5 w-5" strokeWidth={2.25} />
                    </span>
                    <div>
                      <h3 className="font-bold text-[#0B2A4A]">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {item.title === "Trust first" ? (
                          <>
                            Every professional on HomeCreww is{" "}
                            <Link
                              href="/services"
                              className="font-semibold text-orange-600 underline-offset-2 hover:underline"
                            >
                              verified and reviewed
                            </Link>{" "}
                            before they can take on jobs.
                          </>
                        ) : (
                          item.body
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Promise + CTA */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#0B2A4A] px-6 py-12 text-white sm:px-10 sm:py-14">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                  Our promise
                </p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  We treat your home like our own.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-white/75">
                  If something doesn&apos;t go to plan, our team is here to help put it
                  right.
                </p>
                <p className="mt-6 flex items-start gap-2 text-sm text-white/70">
                  <Handshake className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  Ready to get started?
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/services"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-bold text-white transition hover:bg-orange-600"
                >
                  Find a pro
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/construction/register"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  Join as a professional
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
