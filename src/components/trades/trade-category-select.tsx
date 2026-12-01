"use client";

import { TRADE_GROUPS, OTHER_TRADE } from "@/lib/trades";
import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  /** Extra categories (e.g. legacy DB values) appended under “More” */
  extra?: string[];
  "data-testid"?: string;
};

export function TradeCategorySelect({
  id = "category",
  name = "category",
  value,
  defaultValue = "",
  required,
  disabled,
  className,
  placeholder = "Select a trade",
  onChange,
  extra = [],
  "data-testid": testId,
}: Props) {
  const known = new Set(
    TRADE_GROUPS.flatMap((g) => g.subs.map((s) => s.toLowerCase())).concat(
      OTHER_TRADE.toLowerCase()
    )
  );
  const extras = extra.filter((e) => e && !known.has(e.toLowerCase()));

  return (
    <select
      id={id}
      name={name}
      required={required}
      disabled={disabled}
      data-testid={testId}
      {...(value !== undefined
        ? { value, onChange: (e) => onChange?.(e.target.value) }
        : { defaultValue })}
      className={cn(
        "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm",
        className
      )}
    >
      <option value="" disabled={required}>
        {placeholder}
      </option>
      {TRADE_GROUPS.map((group) => (
        <optgroup key={group.main} label={group.main}>
          {group.subs.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </optgroup>
      ))}
      {extras.length > 0 && (
        <optgroup label="More">
          {extras.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </optgroup>
      )}
      <option value={OTHER_TRADE}>{OTHER_TRADE}</option>
    </select>
  );
}
