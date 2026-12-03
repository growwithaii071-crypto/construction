"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Boxes,
  Home,
  Bath,
  Droplets,
  Bolt,
  Hammer,
  Paintbrush,
  Snowflake,
  Leaf,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MAIN_CATEGORIES, TRADE_GROUPS } from "@/lib/trades";

const MAIN_ICONS: Record<string, LucideIcon> = {
  "Building & Extensions": Building2,
  "Brickwork, Stone & Groundwork": Boxes,
  "Roofing & Chimneys": Home,
  "Kitchens & Bathrooms": Bath,
  "Plumbing, Heating & Cooling": Droplets,
  "Electrical & Security": Bolt,
  "Carpentry, Windows & Doors": Hammer,
  "Decorating & Flooring": Paintbrush,
  "Insulation & Damp": Snowflake,
  "Garden & Outdoor": Leaf,
  "Design, Restoration & Handyman": Wrench,
};

const TRADES = MAIN_CATEGORIES.map((label) => {
  const group = TRADE_GROUPS.find((g) => g.main === label)!;
  return {
    label,
    icon: MAIN_ICONS[label] ?? Wrench,
    href: `/post-job?category=${encodeURIComponent(group.subs[0] ?? label)}`,
    hint: `${group.subs.length} trades`,
  };
});

export function PopularTradesSlider() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [paused, setPaused] = useState(false);

  function updateArrows() {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < max - 8);
  }

  function scrollByCard(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-trade-card]");
    const step = (card?.offsetWidth ?? 160) + 16;
    el.scrollBy({ left: dir * step * 2, behavior: "smooth" });
  }

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      const el = scrollerRef.current;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= max - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        scrollByCard(1);
      }
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mb-4 flex items-center justify-end gap-2">
        <button
          type="button"
          aria-label="Previous trades"
          disabled={!canPrev}
          onClick={() => scrollByCard(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B2A4A] shadow-sm disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next trades"
          disabled={!canNext}
          onClick={() => scrollByCard(1)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B2A4A] shadow-sm disabled:opacity-40"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TRADES.map((trade) => {
          const Icon = trade.icon;
          return (
            <Link
              key={trade.label}
              href={trade.href}
              data-trade-card
              className={cn(
                "group flex w-[168px] shrink-0 flex-col items-center gap-3 rounded-2xl border border-slate-100 bg-[#F7FAFC] px-4 py-5 text-center shadow-sm transition hover:border-orange-200 hover:bg-white hover:shadow-md"
              )}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-sm ring-1 ring-slate-100 transition group-hover:bg-orange-50">
                <Icon className="h-5 w-5" strokeWidth={2.25} />
              </span>
              <span className="text-xs font-bold leading-snug text-[#0B2A4A]">
                {trade.label}
              </span>
              <span className="text-[10px] font-medium text-slate-400">{trade.hint}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
