import type { Metadata } from "next";
import { auth } from "@/auth";
import { getJobCategories } from "@/actions/marketplace/jobs";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";
import { PostJobForm } from "@/components/marketplace/post-job-form";
import Link from "next/link";
import { ClipboardList } from "lucide-react";

export const metadata: Metadata = {
  title: "Post a Job — HomeCreww",
  description: "Describe your job, pick a trade, and get quotes from local UK traders.",
};

interface Props {
  searchParams: Promise<{ category?: string; resume?: string }>;
}

export default async function PublicPostJobPage({ searchParams }: Props) {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isCustomer = role === "CLIENT";
  const sp = await searchParams;
  const categories = await getJobCategories();

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6FA]">
      <Navbar isLoggedIn={isLoggedIn} />

      <main className="relative flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#fdba7420_0%,transparent_45%),radial-gradient(ellipse_at_bottom_left,#93c5fd25_0%,transparent_50%)]" />

        <div className="relative z-10 mx-auto max-w-2xl space-y-6">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-orange-500">
              <ClipboardList className="h-4 w-4" />
              Post a job
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2A4A]">
              Tell us what you need done
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
              Pick a trade, add your postcode and details — we invite up to 3 matched traders.
              {!isLoggedIn && (
                <>
                  {" "}
                  You can fill this in first; we&apos;ll ask you to{" "}
                  <span className="font-semibold text-slate-700">sign in</span> only when you post.
                </>
              )}
            </p>
          </div>

          {isLoggedIn && !isCustomer ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
              You&apos;re signed in as a trader/staff account.{" "}
              <Link href="/customer/register" className="font-semibold text-orange-600 underline">
                Create a customer account
              </Link>{" "}
              to post a job, or{" "}
              <Link href="/login" className="font-semibold text-orange-600 underline">
                switch account
              </Link>
              .
            </div>
          ) : (
            <div className="rounded-3xl border border-white bg-white p-6 shadow-xl shadow-slate-200/70 sm:p-8">
              <PostJobForm
                categories={categories}
                isLoggedIn={isLoggedIn && isCustomer}
                initialCategory={sp.category ?? ""}
                resume={sp.resume === "1"}
              />
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
