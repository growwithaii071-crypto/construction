"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HardHat, Search, X, ArrowRight } from "lucide-react";

const STORAGE_KEY = "homecreww_role_chooser_seen";

/**
 * First-visit popup on the landing hero: trader vs customer.
 */
export function RoleChooserModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      /* show anyway */
    }
    // Slight delay so the hero paints first, then popup
    const t = window.setTimeout(() => setOpen(true), 350);
    return () => window.clearTimeout(t);
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  function choose() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-chooser-title"
      data-testid="role-chooser-modal"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#0B2A4A]/55 backdrop-blur-[2px]"
        aria-label="Close"
        onClick={dismiss}
      />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl shadow-[#0B2A4A]/30">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Dismiss"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="bg-[#0B2A4A] px-6 pb-8 pt-8 text-center text-white sm:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
            Welcome to HomeCreww
          </p>
          <h2
            id="role-chooser-title"
            className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl"
          >
            Are you a trader, or searching for a trader?
          </h2>
          <p className="mt-2 text-sm text-white/70">
            Choose how you want to use HomeCreww — you can switch later anytime.
          </p>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
          <Link
            href="/construction/register"
            onClick={choose}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-orange-300 hover:bg-orange-50"
            data-testid="role-chooser-trader"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-md shadow-orange-500/30">
              <HardHat className="h-6 w-6" />
            </span>
            <span className="mt-4 text-base font-extrabold text-[#0B2A4A]">
              I&apos;m a trader
            </span>
            <span className="mt-1 text-sm leading-relaxed text-slate-500">
              Get job invitations, quote for work, and grow your business.
            </span>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 group-hover:gap-2">
              Join as contractor
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/customer/register"
            onClick={choose}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-orange-300 hover:bg-orange-50"
            data-testid="role-chooser-customer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B2A4A] text-white shadow-md">
              <Search className="h-6 w-6" />
            </span>
            <span className="mt-4 text-base font-extrabold text-[#0B2A4A]">
              I&apos;m searching for a trader
            </span>
            <span className="mt-1 text-sm leading-relaxed text-slate-500">
              Post a job for free, compare quotes, and hire with confidence.
            </span>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 group-hover:gap-2">
              Find a tradesperson
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div className="border-t border-slate-100 px-6 py-4 text-center">
          <button
            type="button"
            onClick={dismiss}
            className="text-sm font-semibold text-slate-500 hover:text-[#0B2A4A]"
          >
            Just browsing — continue to homepage
          </button>
        </div>
      </div>
    </div>
  );
}
