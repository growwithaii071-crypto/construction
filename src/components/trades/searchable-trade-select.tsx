"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, ChevronDown, Check } from "lucide-react";
import { TRADE_GROUPS, OTHER_TRADE } from "@/lib/trades";
import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
};

export function SearchableTradeSelect({
  id = "trade-search",
  value,
  onChange,
  placeholder = "All trades",
  className,
  buttonClassName,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRADE_GROUPS.map((group) => ({
      main: group.main,
      subs: q
        ? group.subs.filter(
            (s) =>
              s.toLowerCase().includes(q) || group.main.toLowerCase().includes(q)
          )
        : [...group.subs],
    })).filter((g) => g.subs.length > 0);
  }, [query]);

  const showOther =
    !query.trim() || OTHER_TRADE.toLowerCase().includes(query.trim().toLowerCase());

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  function pick(next: string) {
    onChange(next);
    setOpen(false);
    setQuery("");
  }

  const label = value || placeholder;

  return (
    <div ref={rootRef} className={cn("relative min-w-0", className)}>
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-12 w-full items-center truncate rounded-2xl bg-[#F4F7FB] pl-10 pr-9 text-left text-sm font-medium text-[#0B2A4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25",
          !value && "font-normal text-slate-500",
          buttonClassName
        )}
      >
        <span className="truncate">{label}</span>
        <ChevronDown
          className={cn(
            "pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/80">
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search trades…"
                className="h-10 w-full rounded-xl bg-slate-50 pl-9 pr-3 text-sm text-[#0B2A4A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25"
              />
            </div>
          </div>

          <ul
            role="listbox"
            className="max-h-64 overflow-y-auto overscroll-contain py-1"
          >
            <li>
              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => pick("")}
                className={cn(
                  "flex w-full items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-orange-50",
                  !value ? "font-semibold text-orange-600" : "text-slate-700"
                )}
              >
                {placeholder}
                {!value && <Check className="h-4 w-4 text-orange-500" />}
              </button>
            </li>

            {filtered.map((group) => (
              <li key={group.main}>
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.main}
                </p>
                <ul>
                  {group.subs.map((sub) => (
                    <li key={sub}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={value === sub}
                        onClick={() => pick(sub)}
                        className={cn(
                          "flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-orange-50",
                          value === sub
                            ? "font-semibold text-orange-600"
                            : "text-slate-700"
                        )}
                      >
                        <span className="truncate">{sub}</span>
                        {value === sub && (
                          <Check className="h-4 w-4 shrink-0 text-orange-500" />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}

            {showOther && (
              <li>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === OTHER_TRADE}
                  onClick={() => pick(OTHER_TRADE)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-orange-50",
                    value === OTHER_TRADE
                      ? "font-semibold text-orange-600"
                      : "text-slate-700"
                  )}
                >
                  {OTHER_TRADE}
                  {value === OTHER_TRADE && (
                    <Check className="h-4 w-4 text-orange-500" />
                  )}
                </button>
              </li>
            )}

            {filtered.length === 0 && !showOther && (
              <li className="px-3 py-4 text-center text-sm text-slate-400">
                No trades match “{query}”
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
