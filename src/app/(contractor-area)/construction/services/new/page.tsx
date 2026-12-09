"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createServiceAction } from "@/actions/services/create-service";
import { ArrowLeft, Loader2, CheckCircle2, Search, X, Check } from "lucide-react";
import Link from "next/link";
import { TRADE_GROUPS, OTHER_TRADE } from "@/lib/trades";
import { cn } from "@/lib/utils";

const PRICE_UNITS = [
  "Fixed Price",
  "Per Sq Ft",
  "Per Sq Meter",
  "Per Day",
  "Per Hour",
  "Negotiable",
];

export default function AddServicePage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [createdCount, setCreatedCount] = useState<number | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TRADE_GROUPS;
    return TRADE_GROUPS.map((g) => ({
      main: g.main,
      subs: g.subs.filter(
        (s) => s.toLowerCase().includes(q) || g.main.toLowerCase().includes(q)
      ),
    })).filter((g) => g.subs.length > 0);
  }, [search]);

  function toggleCategory(cat: string) {
    setSelected((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (selected.length === 0) {
      setError("Please select at least one service category.");
      return;
    }

    const fd = new FormData(e.currentTarget);
    const priceFromRaw = String(fd.get("priceFrom") ?? "").trim();
    const priceToRaw = String(fd.get("priceTo") ?? "").trim();

    const data = {
      title: String(fd.get("title") ?? "").trim(),
      description: String(fd.get("description") ?? "").trim(),
      categories: selected,
      priceFrom: priceFromRaw ? Number(priceFromRaw) : undefined,
      priceTo: priceToRaw ? Number(priceToRaw) : undefined,
      priceUnit: String(fd.get("priceUnit") ?? "").trim() || undefined,
    };

    startTransition(async () => {
      const result = await createServiceAction(data);
      if (result.success) {
        setCreatedCount("count" in result && result.count ? result.count : selected.length);
        setTimeout(() => router.push("/construction/services"), 1500);
      } else {
        setError(result.message);
      }
    });
  }

  if (createdCount !== null) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900">
          {createdCount === 1 ? "Service Added!" : `${createdCount} Services Added!`}
        </h2>
        <p className="text-gray-400 text-sm mt-1">Redirecting to your services…</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/construction/services"
          className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Services</h1>
          <p className="text-gray-500 text-sm">
            Select one or multiple services at once — customers will see them and can request them
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5"
      >
        {/* Multi-select Categories */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-gray-700">
              Select Services / Categories *{" "}
              <span className="text-xs font-normal text-gray-400">
                ({selected.length} selected)
              </span>
            </label>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => setSelected([])}
                className="text-xs font-medium text-orange-600 hover:text-orange-700"
              >
                Clear all
              </button>
            )}
          </div>

          {selected.length > 0 && (
            <div className="flex flex-wrap gap-1.5 rounded-xl bg-orange-50/70 border border-orange-100 p-2.5">
              {selected.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1 rounded-full bg-orange-500 text-white text-xs font-medium px-2.5 py-1"
                >
                  {cat}
                  <button
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className="hover:bg-orange-600 rounded-full p-0.5"
                    aria-label={`Remove ${cat}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trades (e.g. Plumbing, Electrical, Roofing)…"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div className="max-h-64 overflow-y-auto rounded-xl border border-gray-200 divide-y divide-gray-100">
            {filteredGroups.map((group) => (
              <div key={group.main} className="p-3 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  {group.main}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.subs.map((sub) => {
                    const isPicked = selected.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleCategory(sub)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                          isPicked
                            ? "border-orange-500 bg-orange-50 text-orange-700"
                            : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                        )}
                      >
                        {isPicked && <Check className="w-3.5 h-3.5 text-orange-600" />}
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {(!search.trim() || OTHER_TRADE.toLowerCase().includes(search.trim().toLowerCase())) && (
              <div className="p-3">
                <button
                  type="button"
                  onClick={() => toggleCategory(OTHER_TRADE)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    selected.includes(OTHER_TRADE)
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  )}
                >
                  {selected.includes(OTHER_TRADE) && (
                    <Check className="w-3.5 h-3.5 text-orange-600" />
                  )}
                  {OTHER_TRADE}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">
            Service Title {selected.length <= 1 ? "*" : "(optional when selecting multiple)"}
          </label>
          <input
            name="title"
            required={selected.length <= 1}
            placeholder={
              selected.length > 1
                ? "Optional — leave blank to use each selected service name"
                : "e.g. Full House Construction, Electrical Wiring..."
            }
            className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Description *</label>
          <textarea
            name="description"
            required
            rows={4}
            placeholder="Describe what you offer, your experience, work quality, area covered..."
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Pricing */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Pricing (optional)</label>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-gray-400 mb-1">Min Price (£)</p>
              <input
                name="priceFrom"
                type="number"
                min="0"
                placeholder="e.g. 500"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Max Price (£)</p>
              <input
                name="priceTo"
                type="number"
                min="0"
                placeholder="e.g. 2000"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Unit</p>
              <select
                name="priceUnit"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Select</option>
                {PRICE_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending || selected.length === 0}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold h-11 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Adding{" "}
              {selected.length > 1 ? `${selected.length} services…` : "service…"}
            </>
          ) : selected.length > 1 ? (
            `Add ${selected.length} Services`
          ) : (
            "Add Service"
          )}
        </button>
      </form>
    </div>
  );
}
