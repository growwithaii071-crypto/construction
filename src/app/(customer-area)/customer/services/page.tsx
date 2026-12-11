import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { ServiceRequestForm } from "@/components/customer/service-request-form";
import {
  Wrench,
  Search,
  X,
  MessageCircle,
  Star,
  MapPin,
  User,
  BadgeCheck,
  Briefcase,
  HardHat,
  ShieldCheck,
  Sparkles,
  Clock,
} from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { computeVerified } from "@/lib/stripe";
import { normalizeUkPostcode } from "@/lib/uk-postcode";

export const metadata: Metadata = { title: "Browse Services — HomeCreww" };

/** Trader profile fields stored as JSON in User.avatar (set at registration / Google signup). */
function parseTraderProfile(raw: string | null | undefined) {
  const empty = {
    picture: null as string | null,
    specialization: [] as string[],
    years: null as number | null,
  };
  if (!raw || !raw.startsWith("{")) return empty;
  try {
    const p = JSON.parse(raw) as {
      picture?: unknown;
      specialization?: unknown;
      yearsExperience?: unknown;
    };
    return {
      picture:
        typeof p.picture === "string" && p.picture.startsWith("http") ? p.picture : null,
      specialization: Array.isArray(p.specialization)
        ? p.specialization.filter((s): s is string => typeof s === "string")
        : [],
      years: typeof p.yearsExperience === "number" ? p.yearsExperience : null,
    };
  } catch {
    return empty;
  }
}

export default async function CustomerServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const searchQuery = params.search?.trim() ?? "";
  const categoryFilter = params.category?.trim() ?? "";

  const [allServices, myRequests] = await Promise.all([
    prisma.service
      .findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        include: {
          contractor: {
            select: {
              name: true,
              avatar: true,
              postcode: true,
              phone: true,
              stripeOnboardingDone: true,
              stripePayoutsEnabled: true,
              reviewsReceived: { select: { rating: true } },
            },
          },
        },
      })
      .catch(() => []),
    prisma.serviceRequest
      .findMany({
        where: { clientId: session?.user?.id ?? "" },
        select: {
          id: true,
          serviceId: true,
          status: true,
        },
      })
      .catch(() => []),
  ]);

  const services = allServices.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.contractor.name.toLowerCase().includes(q);

    const matchesCategory = !categoryFilter || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const myRequestMap = new Map(myRequests.map((r) => [r.serviceId, r]));

  // Category counts for filter pills
  const categoryCounts = new Map<string, number>();
  for (const s of allServices) {
    categoryCounts.set(s.category, (categoryCounts.get(s.category) ?? 0) + 1);
  }
  const categories = [...categoryCounts.keys()].sort();

  return (
    <div className="min-h-full bg-slate-50/70">
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Hero Header & Search */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B2A4A] via-[#10365D] to-[#0B2A4A] p-6 text-white shadow-lg sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-orange-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-orange-200 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-orange-400" />
              Verified UK Tradespeople
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Browse Services
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                  Compare {allServices.length} active{" "}
                  {allServices.length === 1 ? "service" : "services"} across{" "}
                  {categories.length} {categories.length === 1 ? "trade" : "trades"} and
                  request a free quote directly.
                </p>
              </div>
            </div>

            {/* Integrated Search Bar */}
            <form method="GET" className="mt-6">
              <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    name="search"
                    defaultValue={searchQuery}
                    type="text"
                    placeholder="Search plumber, electrician, boiler repair, or trader name..."
                    className="h-11 w-full rounded-xl bg-transparent pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  {categoryFilter && (
                    <input type="hidden" name="category" value={categoryFilter} />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {(searchQuery || categoryFilter) && (
                    <Link
                      href="/customer/services"
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      <X className="h-4 w-4" />
                      Clear
                    </Link>
                  )}
                  <button
                    type="submit"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 sm:flex-none"
                  >
                    <Search className="h-4 w-4" />
                    Search
                  </button>
                </div>
              </div>
            </form>

            {/* Trust Strip */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-orange-400" />
                Stripe-verified trades
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-orange-400" />
                Free no-obligation quotes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-orange-400" />
                Direct in-app messaging
              </span>
            </div>
          </div>
        </section>

        {/* Category Filter Bar */}
        {categories.length > 0 && (
          <section className="flex flex-wrap items-center gap-2">
            <Link
              href={
                searchQuery
                  ? `/customer/services?search=${encodeURIComponent(searchQuery)}`
                  : "/customer/services"
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                !categoryFilter
                  ? "border-[#0B2A4A] bg-[#0B2A4A] text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
              }`}
            >
              All Trades
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  !categoryFilter
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {allServices.length}
              </span>
            </Link>
            {categories.map((cat) => {
              const isActive = cat === categoryFilter;
              const count = categoryCounts.get(cat) ?? 0;
              const href = isActive
                ? searchQuery
                  ? `/customer/services?search=${encodeURIComponent(searchQuery)}`
                  : "/customer/services"
                : searchQuery
                  ? `/customer/services?search=${encodeURIComponent(searchQuery)}&category=${encodeURIComponent(cat)}`
                  : `/customer/services?category=${encodeURIComponent(cat)}`;
              return (
                <Link
                  key={cat}
                  href={href}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "border-orange-500 bg-orange-500 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                  }`}
                >
                  {cat}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </Link>
              );
            })}
          </section>
        )}

        {/* Results Meta */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
          <p className="text-sm text-slate-600">
            Showing <span className="font-bold text-slate-900">{services.length}</span>{" "}
            {services.length === 1 ? "tradesperson" : "tradespeople"}
            {categoryFilter && (
              <>
                {" "}
                in <span className="font-semibold text-[#0B2A4A]">{categoryFilter}</span>
              </>
            )}
            {searchQuery && (
              <>
                {" "}
                matching{" "}
                <span className="font-semibold text-[#0B2A4A]">&ldquo;{searchQuery}&rdquo;</span>
              </>
            )}
          </p>
          {(searchQuery || categoryFilter) && (
            <Link
              href="/customer/services"
              className="text-xs font-semibold text-orange-600 hover:text-orange-700"
            >
              Reset filters
            </Link>
          )}
        </div>

        {/* Service Cards */}
        {services.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-14 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
              <Wrench className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {searchQuery ? `No results for "${searchQuery}"` : "No services found"}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              {searchQuery || categoryFilter
                ? "Try clearing your filters or searching with different keywords."
                : "Traders haven't listed any services yet. Check back soon!"}
            </p>
            {(searchQuery || categoryFilter) && (
              <Link
                href="/customer/services"
                className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#0B2A4A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0B2A4A]/90"
              >
                Browse all services
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {services.map((service) => {
              const myRequest = myRequestMap.get(service.id);
              const c = service.contractor;
              const traderName = c.name.split(" — ")[0] ?? c.name;
              const profile = parseTraderProfile(c.avatar);
              const traderReviews = c.reviewsReceived ?? [];
              const reviewCount = traderReviews.length;
              const avgRating =
                reviewCount > 0
                  ? traderReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
                  : null;
              const verified = computeVerified({
                onboardingDone: c.stripeOnboardingDone,
                payoutsEnabled: c.stripePayoutsEnabled,
              });
              const tags = [service.category, ...profile.specialization]
                .filter((t, i, arr) => arr.indexOf(t) === i)
                .slice(0, 4);
              const postcode = c.postcode ? normalizeUkPostcode(c.postcode) : "";

              return (
                <article
                  key={service.id}
                  className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:border-orange-200 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch">
                    {/* Left: Avatar */}
                    <div className="flex shrink-0 items-center gap-4 sm:w-28 sm:flex-col sm:justify-center">
                      <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-2xl border border-orange-100/80 bg-gradient-to-br from-orange-50 via-white to-slate-100 shadow-xs">
                        {profile.picture ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={profile.picture}
                            alt={traderName}
                            className="h-16 w-16 rounded-full object-cover ring-2 ring-white shadow-sm"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white ring-2 ring-slate-100 shadow-xs">
                            <User className="h-7 w-7 text-[#0B2A4A]" />
                          </div>
                        )}
                        <span className="mt-1 inline-flex items-center justify-center rounded-full bg-orange-100/80 p-1">
                          <HardHat className="h-3 w-3 text-orange-600" />
                        </span>
                      </div>
                    </div>

                    {/* Middle: Trader & Service Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold tracking-tight text-[#0B2A4A]">
                          {traderName}
                        </h3>
                        {verified && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 ring-1 ring-inset ring-orange-200/80">
                            <BadgeCheck className="h-3.5 w-3.5 text-orange-500" />
                            Verified Tradesman
                          </span>
                        )}
                      </div>

                      {/* Rating, Location & Experience */}
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
                        {avgRating !== null ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {avgRating.toFixed(1)}
                            <span className="font-normal text-amber-700/80">
                              ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-400">No reviews yet</span>
                        )}

                        {postcode && (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {postcode}
                          </span>
                        )}

                        {profile.years !== null && (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                            {profile.years}+ years experience
                          </span>
                        )}
                      </div>

                      {/* Service Title & Description */}
                      <div className="mt-3">
                        <h4 className="text-sm font-bold text-slate-900">{service.title}</h4>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">
                          {service.description}
                        </p>
                      </div>

                      {/* Tags */}
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {tags.map((tag, idx) => (
                          <span
                            key={tag}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                              idx === 0
                                ? "bg-orange-50 text-[#0B2A4A] ring-1 ring-inset ring-orange-200/70"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right: Price & Contact CTA */}
                    <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:w-48 sm:flex-col sm:items-stretch sm:justify-between sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                      <div className="sm:text-right">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {service.priceFrom != null ? "Starting from" : "Pricing"}
                        </p>
                        <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">
                          {service.priceFrom != null
                            ? `£${service.priceFrom.toLocaleString("en-GB")}`
                            : "Free Quote"}
                          {service.priceTo != null &&
                            service.priceTo !== service.priceFrom && (
                              <span className="text-sm font-semibold text-slate-500">
                                {" "}
                                – £{service.priceTo.toLocaleString("en-GB")}
                              </span>
                            )}
                        </p>
                        <p className="text-xs text-slate-400">
                          {service.priceUnit ?? "(or fixed price)"}
                        </p>
                      </div>

                      <div className="w-36 sm:mt-4 sm:w-full">
                        {myRequest ? (
                          <Link
                            href={`/customer/messages/${myRequest.id}`}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0B2A4A] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0B2A4A]/90"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Contact
                          </Link>
                        ) : (
                          <ServiceRequestForm
                            serviceId={service.id}
                            serviceTitle={service.title}
                            traderName={traderName}
                            label="Contact"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
