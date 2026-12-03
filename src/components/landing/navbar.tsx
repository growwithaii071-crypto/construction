"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, UserRound, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

interface NavbarProps {
  isLoggedIn: boolean;
}

/** Guests search first; login is asked when they contact / submit. */
const POST_JOB_GUEST = "/services";

function navLinks(isLoggedIn: boolean) {
  return [
    { href: "/", label: "Home" },
    { href: "/services", label: "Find a Trader" },
    {
      href: isLoggedIn ? "/customer/jobs/new" : POST_JOB_GUEST,
      label: "Post a Job",
      activePrefix: isLoggedIn ? "/customer/jobs" : undefined,
    },
    { href: "/trades", label: "Services" },
    { href: "/#about", label: "About Us" },
    { href: "/#how-it-works", label: "Help" },
  ];
}

function isActivePath(
  pathname: string,
  href: string,
  activePrefix?: string
) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  if (activePrefix) {
    return pathname === activePrefix || pathname.startsWith(`${activePrefix}/`);
  }
  const pathOnly = href.split("?")[0];
  return pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
}

export function Navbar({ isLoggedIn }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() || "/";
  const NAV = navLinks(isLoggedIn);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[88px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center">
          <BrandLogo size="xl" priority />
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {NAV.map((link) => {
            const active = isActivePath(pathname, link.href, link.activePrefix);
            return (
              <Link
                key={`${link.label}-${link.href}`}
                href={link.href}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#E8F1FB] text-[#0B2A4A] after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-0.5 after:rounded-full after:bg-orange-500"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#0B2A4A]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600"
            >
              Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[#0B2A4A] transition-colors hover:text-orange-600"
              >
                <UserRound className="h-4 w-4" />
                Sign In
              </Link>
              <Link
                href="/customer/register"
                className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600"
              >
                Join Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 xl:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 xl:hidden">
          <div className="flex flex-col gap-1">
            {NAV.map((link) => (
              <Link
                key={`${link.href}-${link.label}-m`}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="rounded-full bg-orange-500 py-2.5 text-center text-sm font-bold text-white"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="py-2 text-center text-sm font-semibold text-[#0B2A4A]">
                  Sign In
                </Link>
                <Link
                  href="/customer/register"
                  className="rounded-full bg-orange-500 py-2.5 text-center text-sm font-bold text-white"
                >
                  Join Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
