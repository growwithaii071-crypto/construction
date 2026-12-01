"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  Star,
  BadgeCheck,
  Briefcase,
  Calendar,
  Phone,
  HardHat,
  SlidersHorizontal,
  Wrench,
  UserRound,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";
import { ServiceMCQModal } from "@/components/services/service-mcq-modal";
import { FlowBadge } from "@/components/marketplace/flow-badge";

type Service = {
  id: string;
  title: string;
  description: string;
  category: string;
  priceFrom?: number | null;
  priceTo?: number | null;
  priceUnit?: string | null;
  requestCount: number;
  rating: number;
  reviews: number;
  years: number;
  distanceKm: string;
  city: string;
  postcode?: string;
  online: boolean;
  availability: string;
  tags: string[];
  verified?: boolean;
  contractor: { name: string; avatar?: string | null; phone?: string | null };
};

type Props = {
  services: Service[];
  categories: string[];
  searchQuery: string;
  categoryFilter: string;
  locationFilter: string;
  jobTypeFilter: string;
  ratingFilter: string;
  sortBy: string;
  priceMin: string;
  priceMax: string;
  verifiedOnly: boolean;
  availabilityFilter: string;
  experienceFilter: string;
  isLoggedIn: boolean;
  totalCount: number;
  filteredCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function DummyTraderIcon() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-xl bg-linear-to-br from-orange-100 via-slate-100 to-orange-50 text-[#0B2A4A]">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
        <UserRound className="h-8 w-8" strokeWidth={1.5} />
      </div>
      <HardHat className="h-4 w-4 text-orange-500/80" />
    </div>
  );
}

function TraderAvatar({
  serviceId,
  name,
  avatar,
  online,
  broken,
  onBroken,
}: {
  serviceId: string;
  name: string;
  avatar?: string | null;
  online: boolean;
  broken: boolean;
  onBroken: (id: string) => void;
}) {
  const showImage = !!avatar && !broken;

  return (
    <div className="relative mx-auto h-28 w-28 shrink-0 sm:mx-0 sm:h-32 sm:w-32">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatar!}
          alt={name}
          onError={() => onBroken(serviceId)}
          className="h-full w-full rounded-xl object-cover"
        />
      ) : (
        <DummyTraderIcon />
      )}
      {online && (
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
          Online
        </span>
      )}
    </div>
  );
}

export function ServicesClient({
  services,
  categories,
  searchQuery,
  categoryFilter,
  locationFilter,
  jobTypeFilter,
  ratingFilter,
  sortBy,
  priceMin,
  priceMax,
  verifiedOnly,
  availabilityFilter,
  experienceFilter,
  isLoggedIn,
  totalCount,
  filteredCount,
  page,
  pageSize,
  totalPages,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resume = searchParams.get("resume") === "1";

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [locationInput, setLocationInput] = useState(locationFilter);
  const [sideCategory, setSideCategory] = useState(categoryFilter);
  const [sideJobType, setSideJobType] = useState(jobTypeFilter || "all");
  const [sideRating, setSideRating] = useState(ratingFilter);
  const [sidePriceMin, setSidePriceMin] = useState(priceMin);
  const [sidePriceMax, setSidePriceMax] = useState(priceMax);
  const [sideVerified, setSideVerified] = useState(verifiedOnly);
  const [sideAvailability, setSideAvailability] = useState(availabilityFilter || "any");
  const [sideExperience, setSideExperience] = useState(experienceFilter || "any");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const pending = localStorage.getItem("pendingServiceRequest");
    if (pending && isLoggedIn) {
      try {
        const { serviceId } = JSON.parse(pending);
        const svc = services.find((s) => s.id === serviceId);
        if (svc) setSelectedService(svc);
      } catch {
        localStorage.removeItem("pendingServiceRequest");
      }
    }
  }, [isLoggedIn, services]);

  function buildUrl(overrides: Record<string, string | undefined> = {}) {
    const params = new URLSearchParams();
    const next = {
      search: searchInput.trim() || searchQuery,
      category: sideCategory,
      location: locationInput.trim() || locationFilter,
      jobType: sideJobType,
      rating: sideRating,
      sort: sortBy,
      priceMin: sidePriceMin.trim(),
      priceMax: sidePriceMax.trim(),
      verified: sideVerified ? "1" : "",
      availability: sideAvailability,
      experience: sideExperience,
      page: page > 1 ? String(page) : "",
      ...overrides,
    };
    Object.entries(next).forEach(([k, v]) => {
      if (!v || v === "all" || v === "any") return;
      if (k === "page" && v === "1") return;
      params.set(k, v);
    });
    const qs = params.toString();
    return `/services${qs ? `?${qs}` : ""}`;
  }

  function applyFilters(e?: React.FormEvent) {
    e?.preventDefault();
    router.push(buildUrl({ page: "1" }));
    setMobileFilters(false);
  }

  function clearFilters() {
    setSearchInput("");
    setLocationInput("");
    setSideCategory("");
    setSideJobType("all");
    setSideRating("");
    setSidePriceMin("");
    setSidePriceMax("");
    setSideVerified(false);
    setSideAvailability("any");
    setSideExperience("any");
    router.push("/services");
    setMobileFilters(false);
  }

  function handleCloseModal() {
    setSelectedService(null);
    localStorage.removeItem("pendingServiceRequest");
  }

  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  const locationLabel = locationFilter || "your area";

  const FilterPanel = (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Search className="h-3.5 w-3.5 text-orange-600" />
          Search
        </label>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="plumber, electrician…"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
        />
      </div>

      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <MapPin className="h-3.5 w-3.5 text-orange-600" />
          Postcode
        </label>
        <input
          type="text"
          value={locationInput}
          onChange={(e) => setLocationInput(e.target.value.toUpperCase())}
          placeholder="e.g. SW1A 1AA"
          autoComplete="postal-code"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm uppercase text-slate-700 placeholder:normal-case focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
        />
      </div>

      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Wrench className="h-3.5 w-3.5 text-orange-600" />
          Trade / Category
        </label>
        <select
          value={sideCategory}
          onChange={(e) => setSideCategory(e.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
        >
          <option value="">All Trades</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800">Job Type</p>
        <div className="space-y-2">
          {[
            { value: "all", label: "All" },
            { value: "hourly", label: "Hourly Rate" },
            { value: "fixed", label: "Fixed Price" },
            { value: "emergency", label: "Emergency" },
          ].map((opt) => (
            <label key={opt.value} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
              <input
                type="radio"
                name="jobType"
                checked={sideJobType === opt.value}
                onChange={() => setSideJobType(opt.value)}
                className="h-4 w-4 border-slate-300 text-orange-600 focus:ring-orange-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800">
          Price range (£ from)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={sidePriceMin}
            onChange={(e) => setSidePriceMin(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={sidePriceMax}
            onChange={(e) => setSidePriceMax(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800">Availability</label>
        <select
          value={sideAvailability}
          onChange={(e) => setSideAvailability(e.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
        >
          <option value="any">Any Time</option>
          <option value="today">Available today</option>
          <option value="week">This week</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800">Experience Level</label>
        <select
          value={sideExperience}
          onChange={(e) => setSideExperience(e.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
        >
          <option value="any">Any Level</option>
          <option value="junior">1–5 years</option>
          <option value="mid">5–10 years</option>
          <option value="senior">10+ years</option>
        </select>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          Rating
        </p>
        <div className="space-y-2">
          {[
            { value: "4", label: "4+ Stars" },
            { value: "3", label: "3+ Stars" },
            { value: "2", label: "2+ Stars" },
          ].map((opt) => (
            <label key={opt.value} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={sideRating === opt.value}
                onChange={() => setSideRating(sideRating === opt.value ? "" : opt.value)}
                className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-800">
        <input
          type="checkbox"
          checked={sideVerified}
          onChange={(e) => setSideVerified(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
        />
        <BadgeCheck className="h-4 w-4 text-orange-600" />
        Verified traders only
      </label>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => applyFilters()}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-orange-500 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600"
        >
          <Search className="h-4 w-4" />
          Apply filters
        </button>
        <button
          type="button"
          onClick={clearFilters}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Clear all
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f8]">
      <Navbar isLoggedIn={isLoggedIn} />

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8 lg:py-5">
        {/* Sidebar — single search + filters */}
        <aside className="hidden self-start overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-[104px] lg:flex lg:max-h-[calc(100svh-120px)] lg:flex-col">
          <div className="shrink-0 border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-bold text-slate-900">Search &amp; filters</h2>
          </div>
          <div className="services-filter-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
            {FilterPanel}
          </div>
        </aside>

        {/* Results */}
        <main className="services-results-scroll min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <FlowBadge flow="chat" />
              <p className="text-xs text-slate-500">
                Request &amp; message traders here · For escrow quotes &amp; Stripe pay use{" "}
                <Link
                  href="/customer/jobs/new"
                  className="font-semibold text-orange-600 hover:text-orange-700"
                >
                  Post a marketplace job
                </Link>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileFilters(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Search &amp; filters
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {filteredCount === 0 ? (
                <>No tradesmen found</>
              ) : (
                <>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredCount)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">{filteredCount}</span>{" "}
                  tradesmen{locationFilter ? ` near ${locationLabel}` : ""}
                  {searchQuery ? (
                    <>
                      {" "}
                      for{" "}
                      <span className="font-semibold text-orange-600">
                        &ldquo;{searchQuery}&rdquo;
                      </span>
                    </>
                  ) : null}
                </>
              )}
              <span className="text-slate-400"> · {totalCount} listed</span>
            </p>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => router.push(buildUrl({ sort: e.target.value, page: "1" }))}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              >
                <option value="best">Best Match</option>
                <option value="rating">Highest Rated</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {services.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <Wrench className="mx-auto mb-4 h-12 w-12 text-slate-200" />
              <h2 className="text-lg font-semibold text-slate-800">No tradesmen found</h2>
              <p className="mt-1 text-sm text-slate-500">Try different filters or clear your search.</p>
              <Link href="/services" className="mt-4 inline-block text-sm font-semibold text-orange-600 hover:text-[#0B2A4A]">
                ← Clear all filters
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {services.map((service) => {
                const name = service.contractor.name.split(" — ")[0];
                const expanded = expandedId === service.id;
                const price =
                  service.priceFrom != null
                    ? `£${service.priceFrom.toLocaleString("en-GB")}`
                    : "Quote";
                const unit =
                  service.priceUnit?.toLowerCase().includes("hr") ||
                  service.priceUnit?.toLowerCase().includes("hour")
                    ? "/hr"
                    : service.priceUnit
                      ? ` ${service.priceUnit}`
                      : "";

                return (
                  <article
                    key={service.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <TraderAvatar
                        serviceId={service.id}
                        name={name}
                        avatar={service.contractor.avatar}
                        online={service.online}
                        broken={!!brokenAvatars[service.id]}
                        onBroken={(id) =>
                          setBrokenAvatars((prev) => ({ ...prev, [id]: true }))
                        }
                      />

                      {/* Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-[#0B2A4A]">{name}</h3>
                          {service.verified ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600">
                              <BadgeCheck className="h-4 w-4" />
                              Verified Tradesman
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                              Pending verification
                            </span>
                          )}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {service.rating.toFixed(1)}
                            <span className="font-normal text-slate-400">({service.reviews} reviews)</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {service.postcode
                              ? `${service.postcode}`
                              : `${service.distanceKm} km away`}
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {service.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-[#0B2A4A]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <p className={cn("mt-2.5 text-sm leading-relaxed text-slate-600", !expanded && "line-clamp-2")}>
                          <span className="font-medium text-slate-800">{service.title}. </span>
                          {service.description}
                        </p>
                        {service.description.length > 120 && (
                          <button
                            type="button"
                            onClick={() => setExpandedId(expanded ? null : service.id)}
                            className="mt-0.5 text-sm font-semibold text-orange-600 hover:text-[#0B2A4A]"
                          >
                            {expanded ? "Show less" : "Read more"}
                          </button>
                        )}

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                            {service.years}+ years experience
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {service.availability}
                          </span>
                        </div>
                      </div>

                      {/* Price + actions */}
                      <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:w-36 sm:flex-col sm:items-stretch sm:justify-start sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0">
                        <div className="sm:text-right">
                          <p className="text-xl font-extrabold text-slate-900">
                            {price}
                            <span className="text-sm font-semibold text-slate-500">{unit}</span>
                          </p>
                          <p className="text-[11px] text-slate-400">(or fixed price)</p>
                        </div>
                        <div className="flex gap-2 sm:mt-3 sm:flex-col">
                          <button
                            type="button"
                            onClick={() => setSelectedService(service)}
                            className="h-10 flex-1 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 sm:flex-none"
                          >
                            Contact
                          </button>
                          {service.contractor.phone ? (
                            <a
                              href={`tel:${service.contractor.phone}`}
                              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-orange-500 px-3 text-sm font-semibold text-[#0B2A4A] transition-colors hover:bg-orange-50 sm:flex-none"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              Call
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSelectedService(service)}
                              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-orange-500 px-3 text-sm font-semibold text-[#0B2A4A] transition-colors hover:bg-orange-50 sm:flex-none"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              Call
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Results pages"
              className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:px-5"
            >
              <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-800">{page}</span> of{" "}
                <span className="font-semibold text-slate-800">{totalPages}</span>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1">
                {page > 1 ? (
                  <Link
                    href={buildUrl({ page: String(page - 1) })}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </Link>
                ) : (
                  <span className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-100 px-3 text-xs font-semibold text-slate-300">
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </span>
                )}

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => {
                    if (totalPages <= 7) return true;
                    if (p === 1 || p === totalPages) return true;
                    return Math.abs(p - page) <= 1;
                  })
                  .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("…");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === "…" ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="inline-flex h-9 min-w-9 items-center justify-center text-xs text-slate-400"
                      >
                        …
                      </span>
                    ) : (
                      <Link
                        key={item}
                        href={buildUrl({ page: String(item) })}
                        className={cn(
                          "inline-flex h-9 min-w-9 items-center justify-center rounded-xl text-xs font-semibold",
                          item === page
                            ? "bg-orange-500 text-white"
                            : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        {item}
                      </Link>
                    )
                  )}

                {page < totalPages ? (
                  <Link
                    href={buildUrl({ page: String(page + 1) })}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <span className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-100 px-3 text-xs font-semibold text-slate-300">
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </span>
                )}
              </div>
            </nav>
          )}
        </main>
      </div>

      {/* Mobile filters drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFilters(false)}
            aria-label="Close filters"
          />
          <div className="absolute inset-y-0 left-0 w-[min(100%,320px)] overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFilters(false)}
                className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      {selectedService && (
        <ServiceMCQModal
          service={selectedService}
          isLoggedIn={isLoggedIn}
          autoSubmitPending={resume}
          onClose={handleCloseModal}
        />
      )}

      <SiteFooter />
    </div>
  );
}
