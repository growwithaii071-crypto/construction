import type { Metadata } from "next";
import Link from "next/link";
import { Shield } from "lucide-react";
import { auth } from "@/auth";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata: Metadata = {
  title: "Privacy Notice — HomeCreww",
  description:
    "How Samaarav Ltd (HomeCreww) holds and uses personal data, our legitimate interests, and how to object or request deletion.",
};

export default async function PrivacyPage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6FA]">
      <Navbar isLoggedIn={isLoggedIn} />

      <main className="flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <article className="mx-auto max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
            <Shield className="h-3.5 w-3.5" />
            Privacy notice
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B2A4A] sm:text-4xl">
            How we use your personal data
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            Last updated: 7 December 2026 · Samaarav Ltd trading as HomeCreww
          </p>

          <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-slate-700">
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#0B2A4A]">Who we are</h2>
              <p className="mt-3">
                HomeCreww is operated by <strong>Samaarav Ltd</strong>, 124 City Road,
                London, EC1V 2NX. If you have questions about this notice, email{" "}
                <a
                  href="mailto:Support@homecreww.com"
                  className="font-semibold text-orange-600 underline-offset-2 hover:underline"
                >
                  Support@homecreww.com
                </a>
                .
              </p>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#0B2A4A]">What data we hold</h2>
              <p className="mt-3">Depending on how you use HomeCreww, we may hold:</p>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>Identity and contact details (name, email, phone, postcode)</li>
                <li>Account and login information</li>
                <li>Job, quote, booking, message and payment records</li>
                <li>Business details for traders (trade, services, location)</li>
                <li>Technical data such as device/browser info and IP address needed to run the site securely</li>
              </ul>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#0B2A4A]">Why we hold it</h2>
              <p className="mt-3">We use this data to:</p>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>Create and manage your account</li>
                <li>Match homeowners with traders and process jobs, quotes and payments</li>
                <li>Send service emails (for example verification, job updates and messages)</li>
                <li>Keep the platform secure, prevent fraud and improve our service</li>
                <li>Meet legal and accounting duties</li>
              </ul>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#0B2A4A]">Legal basis</h2>
              <p className="mt-3">
                Where we process personal data to operate and grow the HomeCreww marketplace
                (including matching, communications about jobs, and improving the product), we rely
                on <strong>legitimate interests</strong> under UK GDPR. We only do this where our
                interests are not overridden by your rights.
              </p>
              <p className="mt-3">
                We also process data where needed to <strong>perform a contract</strong> with you
                (for example delivering a paid booking) or where the law requires it.
              </p>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#0B2A4A]">Where we got your data</h2>
              <p className="mt-3">We usually receive your data directly from you when you:</p>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>Register or sign in (including Google sign-in)</li>
                <li>Post a job, request a service, send a message or leave a review</li>
                <li>Set up trader profile, services or payouts</li>
              </ul>
              <p className="mt-3">
                In some cases we may also receive limited details from payment providers (such as
                Stripe) to confirm a transaction, or from someone else using the platform in
                connection with a shared job (for example a message thread).
              </p>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#0B2A4A]">
                How to object or ask for deletion
              </h2>
              <p className="mt-3">
                You can object to processing based on legitimate interests, ask for a copy of your
                data, ask us to correct it, or ask us to delete it where applicable.
              </p>
              <p className="mt-3">
                Email{" "}
                <a
                  href="mailto:Support@homecreww.com"
                  className="font-semibold text-orange-600 underline-offset-2 hover:underline"
                >
                  Support@homecreww.com
                </a>{" "}
                with the subject line <strong>“Privacy request”</strong>. Tell us whether you want
                to object, access, correct or delete your data. We will respond without undue delay
                and within one month.
              </p>
              <p className="mt-3">
                You also have the right to complain to the{" "}
                <a
                  href="https://ico.org.uk/make-a-complaint/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-orange-600 underline-offset-2 hover:underline"
                >
                  Information Commissioner’s Office (ICO)
                </a>
                .
              </p>
            </section>

            <p className="text-sm text-slate-500">
              Related:{" "}
              <Link href="/about" className="font-semibold text-orange-600 hover:underline">
                About HomeCreww
              </Link>
              {" · "}
              <Link href="/#contact" className="font-semibold text-orange-600 hover:underline">
                Contact
              </Link>
            </p>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
