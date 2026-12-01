"use client";

import { useCallback, useEffect, useRef } from "react";

type Category = {
  id: string;
  label: string;
};

type Props = {
  categories: Category[];
};

export function TradesCategoryNav({ categories }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const pause = useCallback(() => {
    pausedRef.current = true;
  }, []);

  const resume = useCallback(() => {
    pausedRef.current = false;
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const speed = 0.45; // px per frame @ ~60fps

    const tick = () => {
      if (!pausedRef.current && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += speed;
        // Loop: when past the first copy, jump back seamlessly
        const half = el.scrollWidth / 2;
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Duplicate list for seamless infinite scroll
  const loop = [...categories, ...categories];

  return (
    <nav
      aria-label="Trade categories"
      className="sticky top-[88px] z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md"
    >
      <div
        ref={scrollerRef}
        onMouseEnter={pause}
        onMouseLeave={resume}
        onFocusCapture={pause}
        onBlurCapture={resume}
        onTouchStart={pause}
        onTouchEnd={resume}
        className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {loop.map((cat, i) => (
          <a
            key={`${cat.id}-${i}`}
            href={`#${cat.id}`}
            className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-[#0B2A4A] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
          >
            {cat.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
