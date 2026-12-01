"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { TRADE_NAMES, MAIN_CATEGORIES } from "@/lib/trades";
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
  ChevronDown,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";
import { ServiceMCQModal } from "@/components/services/service-mcq-modal";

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
  suggestionPool: string[];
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
  suggestionPool,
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
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [activeSuggest, setActiveSuggest] = useState(0);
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

  const allSuggestions = useMemo(() => {
    const set = new Set<string>([
      ...TRADE_NAMES.filter((t) => t !== "Other"),
      ...MAIN_CATEGORIES,
      ...categories,
      ...suggestionPool,
      "plumber",
      "plumbing",
      "electrician",
      "electrical",
      "painter",
      "painting",
      "roofer",
      "roofing",
      "carpenter",
      "builder",
      "handyman",
      "tiler",
      "plasterer",
      "gardener",
      "locksmith",
    ]);
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [categories, suggestionPool]);

  const suggestions = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return [];
    const starts: string[] = [];
    const contains: string[] = [];
    for (const item of allSuggestions) {
      const lower = item.toLowerCase();
      if (lower === q) continue;
      if (lower.startsWith(q)) starts.push(item);
      else if (lower.includes(q)) contains.push(item);
    }
    return [...starts, ...contains].slice(0, 8);
  }, [allSuggestions, searchInput]);

  useEffect(() => {
    setActiveSuggest(0);
  }, [suggestions]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!searchWrapRef.current?.contains(e.target as Node)) {
        setSuggestOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function chooseSuggestion(value: string) {
    setSearchInput(value);
    setSuggestOpen(false);
    router.push(buildUrl({ search: value, page: "1" }));
    setMobileFilters(false);
  }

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
  const [openSections, setOpenSections] = useState({
    trade: true,
    reviews: true,
    price: true,
    jobType: true,
    availability: true,
    experience: true,
  });

  const locationLabel = locationFilter || "your area";

  function pushNow(overrides: Record<string, string | undefined>) {
    router.push(buildUrl({ ...overrides, page: "1" }));
    setMobileFilters(false);
  }

  function toggleSection(key: keyof typeof openSections) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const activeChips: { key: string; label: string; clear: Record<string, string> }[] = [];
  if (searchQuery) {
    activeChips.push({
      key: "search",
      label: `“${searchQuery}”`,
      clear: { search: "" },
    });
  }
  if (locationFilter) {
    activeChips.push({
      key: "location",
      label: locationFilter,
      clear: { location: "" },
    });
  }
  if (categoryFilter) {
    activeChips.push({
      key: "category",
      label: categoryFilter,
      clear: { category: "" },
    });
  }
  if (jobTypeFilter && jobTypeFilter !== "all") {
    activeChips.push({
      key: "jobType",
      label: jobTypeFilter,
      clear: { jobType: "all" },
    });
  }
  if (ratingFilter) {
    activeChips.push({
      key: "rating",
      label: `${ratingFilter}+ stars`,
      clear: { rating: "" },
    });
  }
  if (priceMin || priceMax) {
    activeChips.push({
      key: "price",
      label: `£${priceMin || "0"}–£${priceMax || "∞"}`,
      clear: { priceMin: "", priceMax: "" },
    });
  }
  if (availabilityFilter && availabilityFilter !== "any") {
    activeChips.push({
      key: "availability",
      label: availabilityFilter === "today" ? "Available today" : "This week",
      clear: { availability: "any" },
    });
  }
  if (experienceFilter && experienceFilter !== "any") {
    activeChips.push({
      key: "experience",
      label:
        experienceFilter === "junior"
          ? "1–5 years"
          : experienceFilter === "mid"
            ? "5–10 years"
            : "10+ years",
      clear: { experience: "any" },
    });
  }
  if (verifiedOnly) {
    activeChips.push({
      key: "verified",
      label: "Verified",
      clear: { verified: "" },
    });
  }

  function FilterSection({
    id,
    title,
    children,
  }: {
    id: keyof typeof openSections;
    title: string;
    children: ReactNode;
  }) {
    const open = openSections[id];
    return (
      <div className="border-b border-slate-200 py-3">
        <button
          type="button"
          onClick={() => toggleSection(id)}
          className="flex w-full items-center justify-between gap-2 text-left"
        >
          <span className="text-[13px] font-bold text-slate-900">{title}</span>
          <ChevronDown
            className={cn("h-4 w-4 text-slate-500 transition", open && "rotate-180")}
          />
        </button>
        {open && <div className="mt-2.5 space-y-1.5">{children}</div>}
      </div>
    );
  }

  function StarRow({ count }: { count: number }) {
    return (
      <span className="inline-flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(
              "h-3.5 w-3.5",
              i < count ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"
            )}
          />
        ))}
      </span>
    );
  }

  const FilterPanel = (
    <div className="text-[13px]">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-sm font-extrabold text-slate-900">Refine by</p>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-orange-600 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <FilterSection id="trade" title="Trade">
        <button
          type="button"
          onClick={() => {
            setSideCategory("");
            pushNow({ category: "" });
          }}
          className={cn(
            "block w-full rounded px-1 py-1 text-left hover:text-orange-600",
            !sideCategory ? "font-bold text-orange-600" : "text-slate-700"
          )}
        >
          Any trade
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setSideCategory(c);
              pushNow({ category: c });
            }}
            className={cn(
              "block w-full truncate rounded px-1 py-1 text-left hover:text-orange-600",
              sideCategory === c ? "font-bold text-orange-600" : "text-slate-700"
            )}
            title={c}
          >
            {c}
          </button>
        ))}
      </FilterSection>

      <FilterSection id="reviews" title="Customer reviews">
        {[
          { value: "4", stars: 4 },
          { value: "3", stars: 3 },
          { value: "2", stars: 2 },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              const next = sideRating === opt.value ? "" : opt.value;
              setSideRating(next);
              pushNow({ rating: next });
            }}
            className={cn(
              "flex w-full items-center gap-2 rounded px-1 py-1.5 text-left hover:bg-slate-50",
              sideRating === opt.value && "bg-orange-50"
            )}
          >
            <StarRow count={opt.stars} />
            <span className="text-slate-700">&amp; up</span>
          </button>
        ))}
      </FilterSection>

      <FilterSection id="price" title="Price (£)">
        <div className="flex items-center gap-1.5 px-1">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={sidePriceMin}
            onChange={(e) => setSidePriceMin(e.target.value)}
            className="h-8 w-full rounded border border-slate-300 px-2 text-xs focus:border-orange-500 focus:outline-none"
          />
          <span className="text-slate-400">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={sidePriceMax}
            onChange={(e) => setSidePriceMax(e.target.value)}
            className="h-8 w-full rounded border border-slate-300 px-2 text-xs focus:border-orange-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              pushNow({
                priceMin: sidePriceMin.trim(),
                priceMax: sidePriceMax.trim(),
              });
            }}
            className="h-8 shrink-0 rounded border border-slate-300 bg-slate-100 px-2.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
          >
            Go
          </button>
        </div>
      </FilterSection>

      <FilterSection id="jobType" title="Job type">
        {[
          { value: "all", label: "Any" },
          { value: "hourly", label: "Hourly rate" },
          { value: "fixed", label: "Fixed price" },
          { value: "emergency", label: "Emergency" },
        ].map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-slate-700 hover:text-orange-600"
          >
            <input
              type="radio"
              name="jobType"
              checked={sideJobType === opt.value}
              onChange={() => {
                setSideJobType(opt.value);
                pushNow({ jobType: opt.value });
              }}
              className="h-3.5 w-3.5 border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            {opt.label}
          </label>
        ))}
      </FilterSection>

      <FilterSection id="availability" title="Availability">
        {[
          { value: "any", label: "Any time" },
          { value: "today", label: "Available today" },
          { value: "week", label: "This week" },
        ].map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-slate-700 hover:text-orange-600"
          >
            <input
              type="radio"
              name="availability"
              checked={sideAvailability === opt.value}
              onChange={() => {
                setSideAvailability(opt.value);
                pushNow({ availability: opt.value });
              }}
              className="h-3.5 w-3.5 border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            {opt.label}
          </label>
        ))}
      </FilterSection>

      <FilterSection id="experience" title="Experience">
        {[
          { value: "any", label: "Any level" },
          { value: "junior", label: "1–5 years" },
          { value: "mid", label: "5–10 years" },
          { value: "senior", label: "10+ years" },
        ].map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-slate-700 hover:text-orange-600"
          >
            <input
              type="radio"
              name="experience"
              checked={sideExperience === opt.value}
              onChange={() => {
                setSideExperience(opt.value);
                pushNow({ experience: opt.value });
              }}
              className="h-3.5 w-3.5 border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            {opt.label}
          </label>
        ))}
      </FilterSection>

      <div className="border-b border-slate-200 py-3">
        <label className="flex cursor-pointer items-center gap-2 px-1 text-slate-800">
          <input
            type="checkbox"
            checked={sideVerified}
            onChange={(e) => {
              setSideVerified(e.target.checked);
              pushNow({ verified: e.target.checked ? "1" : "" });
            }}
            className="h-3.5 w-3.5 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
          />
          <BadgeCheck className="h-3.5 w-3.5 text-orange-600" />
          <span className="font-semibold">Verified traders</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#eaeded]">
      <Navbar isLoggedIn={isLoggedIn} />

      {/* Amazon-style top search */}
      <div className="border-b border-slate-300 bg-[#0B2A4A]">
        <form
          onSubmit={applyFilters}
          className="mx-auto flex max-w-7xl items-stretch gap-0 px-4 py-2.5 sm:px-6 lg:px-8"
        >
          <div className="relative hidden w-36 shrink-0 sm:block">
            <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value.toUpperCase())}
              placeholder="Postcode"
              autoComplete="postal-code"
              className="h-11 w-full rounded-l-md border-0 bg-[#f3f3f3] pl-8 pr-2 text-xs font-semibold uppercase text-slate-800 placeholder:normal-case placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div className="relative min-w-0 flex-1" ref={searchWrapRef}>
            <input
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSuggestOpen(true);
              }}
              onFocus={() => setSuggestOpen(true)}
              onKeyDown={(e) => {
                if (!suggestOpen || suggestions.length === 0) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveSuggest((i) => (i + 1) % suggestions.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveSuggest((i) => (i - 1 + suggestions.length) % suggestions.length);
                } else if (e.key === "Enter" && suggestions[activeSuggest]) {
                  e.preventDefault();
                  chooseSuggestion(suggestions[activeSuggest]);
                } else if (e.key === "Escape") {
                  setSuggestOpen(false);
                }
              }}
              placeholder="Search tradesmen, plumbers, electricians…"
              autoComplete="off"
              role="combobox"
              aria-expanded={suggestOpen && suggestions.length > 0}
              aria-autocomplete="list"
              aria-controls="services-search-suggestions"
              className="h-11 w-full border-0 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400 sm:rounded-none"
            />
            {suggestOpen && suggestions.length > 0 && (
              <ul
                id="services-search-suggestions"
                role="listbox"
                className="absolute left-0 right-0 top-full z-50 mt-0 max-h-72 overflow-y-auto border border-slate-200 bg-white shadow-xl"
              >
                {suggestions.map((item, idx) => {
                  const q = searchInput.trim();
                  const lower = item.toLowerCase();
                  const qi = lower.indexOf(q.toLowerCase());
                  return (
                    <li key={item} role="option" aria-selected={idx === activeSuggest}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => chooseSuggestion(item)}
                        onMouseEnter={() => setActiveSuggest(idx)}
                        className={cn(
                          "flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm",
                          idx === activeSuggest
                            ? "bg-slate-100 text-slate-900"
                            : "text-slate-800 hover:bg-slate-50"
                        )}
                      >
                        <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">
                          {qi >= 0 ? (
                            <>
                              {item.slice(0, qi)}
                              <span className="font-bold">{item.slice(qi, qi + q.length)}</span>
                              {item.slice(qi + q.length)}
                            </>
                          ) : (
                            item
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-r-md bg-orange-500 px-4 text-sm font-bold text-white transition hover:bg-orange-600 sm:px-5"
          >
            <Search className="h-5 w-5 text-white" />
            <span className="hidden sm:inline text-white">Search</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileFilters(true)}
            className="ml-2 inline-flex h-11 items-center gap-1.5 rounded-md border border-white/20 px-3 text-xs font-semibold text-white lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
          </button>
        </form>
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-5 px-4 py-4 sm:px-6 lg:grid-cols-[240px_1fr] lg:gap-6 lg:px-8 lg:py-5">
        {/* Amazon-style refine sidebar */}
        <aside className="hidden self-start lg:sticky lg:top-[104px] lg:block lg:max-h-[calc(100svh-120px)] lg:overflow-y-auto lg:overscroll-contain">
          <div className="services-filter-scroll rounded-sm bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
            {FilterPanel}
          </div>
        </aside>

        {/* Results */}
        <main className="services-results-scroll min-w-0 space-y-3">
          <div className="rounded-sm bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-800">
                  {filteredCount === 0 ? (
                    <span className="font-semibold">No results</span>
                  ) : (
                    <>
                      <span className="font-semibold text-slate-900">
                        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredCount)}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-slate-900">{filteredCount}</span> results
                      {searchQuery ? (
                        <>
                          {" "}
                          for <span className="font-semibold">&ldquo;{searchQuery}&rdquo;</span>
                        </>
                      ) : null}
                      {locationFilter ? <> near {locationLabel}</> : null}
                    </>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {totalCount} traders listed ·{" "}
                  <Link href="/customer/jobs/new" className="text-orange-600 hover:underline">
                    Post a marketplace job
                  </Link>
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600">
                Sort by:
                <select
                  value={sortBy}
                  onChange={(e) => router.push(buildUrl({ sort: e.target.value, page: "1" }))}
                  className="h-8 rounded border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-orange-500 focus:outline-none"
                >
                  <option value="best">Featured</option>
                  <option value="rating">Avg. customer review</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                </select>
              </label>
            </div>

            {activeChips.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => {
                      if (chip.key === "search") setSearchInput("");
                      if (chip.key === "location") setLocationInput("");
                      if (chip.key === "category") setSideCategory("");
                      if (chip.key === "jobType") setSideJobType("all");
                      if (chip.key === "rating") setSideRating("");
                      if (chip.key === "price") {
                        setSidePriceMin("");
                        setSidePriceMax("");
                      }
                      if (chip.key === "availability") setSideAvailability("any");
                      if (chip.key === "experience") setSideExperience("any");
                      if (chip.key === "verified") setSideVerified(false);
                      pushNow(chip.clear);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white py-1 pl-2.5 pr-1.5 text-xs font-medium text-slate-700 hover:border-orange-400 hover:bg-orange-50"
                  >
                    {chip.label}
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                      <X className="h-3 w-3" />
                    </span>
                  </button>
                ))}
              </div>
            )}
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
