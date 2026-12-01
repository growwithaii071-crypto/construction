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
    <form onSubmit={handleSearch} className="mt-8 w-full max-w-xl">
      <div className="rounded-[1.35rem] border border-slate-200/70 bg-white p-2.5 shadow-[0_18px_50px_rgba(11,42,74,0.12)]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tradesmen (plumber, electrician…)"
            className="h-12 w-full rounded-xl bg-slate-50 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25"
          />
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="relative">
            <Wrench className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TradeCategorySelect
              id="hero-trade"
              name="hero-trade"
              value={category}
              onChange={setCategory}
              required={false}
              placeholder="All trades"
              className="h-11 appearance-none border-0 bg-slate-50 pl-10 pr-9 focus:bg-white focus:ring-2 focus:ring-orange-500/25"
            />
          </div>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="Postcode"
              autoComplete="postal-code"
              className="h-11 w-full rounded-xl bg-slate-50 pl-10 pr-4 text-sm uppercase text-slate-800 placeholder:normal-case placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-bold text-white transition-colors hover:bg-orange-600"
        >
          Get quotes
          <Search className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-2.5 text-center text-xs font-medium text-[#0B2A4A]/55">
        Free to post · No obligation
      </p>
    </form>
  );
}
