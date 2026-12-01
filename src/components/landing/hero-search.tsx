"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Wrench, ChevronDown } from "lucide-react";
import { TradeCategorySelect } from "@/components/trades/trade-category-select";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [postcode, setPostcode] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    const q = query.trim();
    if (q) params.set("search", q);
    if (category) params.set("category", category);
    if (postcode.trim()) params.set("location", postcode.trim().toUpperCase());
    const qs = params.toString();
    router.push(`/services${qs ? `?${qs}` : ""}`);
  }

  return (
    <form onSubmit={handleSearch} className="mt-7 w-full max-w-xl">
      {/* Matches screenshot: white card, search row + trades/postcode/search */}
      <div className="rounded-[1.75rem] border border-slate-100 bg-white p-2.5 shadow-[0_20px_50px_rgba(11,42,74,0.12)] sm:p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tradesmen (plumber, electrician…)"
            className="h-12 w-full rounded-2xl bg-[#F4F7FB] pl-11 pr-4 text-sm text-[#0B2A4A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25"
          />
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-[1.1fr_1fr_auto]">
          <div className="relative min-w-0">
            <Wrench className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TradeCategorySelect
              id="hero-trade"
              name="hero-trade"
              value={category}
              onChange={setCategory}
              required={false}
              placeholder="All trades"
              className="h-12 appearance-none rounded-2xl border-0 bg-[#F4F7FB] pl-10 pr-9 text-[#0B2A4A] focus:bg-white focus:ring-2 focus:ring-orange-500/25"
            />
          </div>

          <div className="relative min-w-0">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="Postcode"
              autoComplete="postal-code"
              className="h-12 w-full rounded-2xl bg-[#F4F7FB] pl-10 pr-4 text-sm uppercase text-[#0B2A4A] placeholder:normal-case placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25"
            />
          </div>

          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-colors hover:bg-orange-600 sm:min-w-[120px]"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </div>

      <p className="mt-3 text-center text-xs font-semibold text-[#0B2A4A]/50 sm:text-left">
        Free to post · No obligation
      </p>
    </form>
  );
}
