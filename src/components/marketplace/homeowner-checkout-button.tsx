"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CreditCard, Shield } from "lucide-react";
import {
  setJobProtectionAction,
  startHomeownerCheckoutAction,
} from "@/actions/marketplace/payments";
import { formatMoney } from "@/lib/money";

export function HomeownerCheckoutButton({
  jobId,
  remaining,
  dealTotal,
  firstPayment,
  disabled,
  returnPath,
  alreadyPaidPath,
  protectionAvailable = false,
  protectionOptedIn = false,
  protectionFee = 0,
  protectionRatePct = 0,
}: {
  jobId: string;
  /** Amount still owed on the job (excludes protection) */
  remaining: number;
  dealTotal: number;
  /** True when platform commission will be taken on this payment */
  firstPayment: boolean;
  disabled?: boolean;
  /** Stripe success/cancel base path (defaults to job pay page) */
  returnPath?: string;
  alreadyPaidPath?: string;
  /** Admin has protection fee enabled */
  protectionAvailable?: boolean;
  /** Job currently marked PROTECTED */
  protectionOptedIn?: boolean;
  /** Fee amount added on first Stripe payment when opted in */
  protectionFee?: number;
  protectionRatePct?: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"full" | "partial">("full");
  const [partial, setPartial] = useState(
    remaining > 0 ? String(Math.min(remaining, Math.max(50, Math.round(remaining / 2)))) : ""
  );
  const [wantProtection, setWantProtection] = useState(protectionOptedIn);

  useEffect(() => {
    setWantProtection(protectionOptedIn);
  }, [protectionOptedIn]);

  const showProtection = protectionAvailable && firstPayment && protectionFee > 0;
  const protectionOnCheckout = showProtection && wantProtection ? protectionFee : 0;

  function jobPayAmount() {
    return mode === "full" ? remaining : Number(partial);
  }

  function stripeTotal() {
    const jobPart = jobPayAmount();
    if (!Number.isFinite(jobPart) || jobPart <= 0) return 0;
    return Math.round((jobPart + protectionOnCheckout + Number.EPSILON) * 100) / 100;
  }

  function onToggleProtection(next: boolean) {
    setError(null);
    setWantProtection(next);
    startTransition(async () => {
      const res = await setJobProtectionAction(jobId, next);
      if (!res.success) {
        setWantProtection(!next);
        setError(res.message);
        return;
      }
      router.refresh();
    });
  }

  function onPay() {
    setError(null);
    const amount = jobPayAmount();
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid payment amount.");
      return;
    }
    startTransition(async () => {
      // Persist protection choice before Stripe session so fee is included
      if (showProtection) {
        const prot = await setJobProtectionAction(jobId, wantProtection);
        if (!prot.success) {
          setError(prot.message);
          return;
        }
      }

      const res = await startHomeownerCheckoutAction(jobId, amount, returnPath);
      if (!res.success) {
        setError(res.message);
        return;
      }
      if (res.alreadyPaid) {
        router.push(alreadyPaidPath ?? `/customer/jobs/${jobId}?paid=1`);
        router.refresh();
        return;
      }
      if ("url" in res && res.url) {
        window.location.href = res.url;
        return;
      }
      setError("No checkout URL returned.");
    });
  }

  if (remaining <= 0) {
    return (
      <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        Fully paid ({formatMoney(dealTotal)}).
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {showProtection && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
          <input
            type="checkbox"
            checked={wantProtection}
            onChange={(e) => onToggleProtection(e.target.checked)}
            disabled={pending}
            className="mt-1"
            data-testid="checkout-protection-toggle"
          />
          <span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              <Shield className="h-3.5 w-3.5 text-orange-500" />
              Add payment protection
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Optional
              </span>
            </span>
            <span className="mt-0.5 block text-slate-500">
              Extra cover for this payment. Adds {formatMoney(protectionFee)}
              {protectionRatePct > 0 ? ` (${protectionRatePct.toFixed(0)}%)` : ""} on your
              first Stripe checkout — skip if you don&apos;t need it.
            </span>
          </span>
        </label>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode("full")}
          className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
            mode === "full"
              ? "border-orange-500 bg-orange-50 text-orange-900"
              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
          }`}
        >
          Pay in full
          <span className="mt-0.5 block text-xs font-normal text-slate-500">
            {formatMoney(remaining)} job balance
            {protectionOnCheckout > 0 ? ` + ${formatMoney(protectionOnCheckout)} protection` : ""}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode("partial")}
          className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
            mode === "partial"
              ? "border-orange-500 bg-orange-50 text-orange-900"
              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
          }`}
        >
          Pay in parts
          <span className="mt-0.5 block text-xs font-normal text-slate-500">
            Choose an amount now
          </span>
        </button>
      </div>

      {mode === "partial" && (
        <div className="space-y-1.5">
          <label htmlFor="partialAmount" className="text-sm font-medium text-slate-700">
            Job amount to pay now (£)
          </label>
          <input
            id="partialAmount"
            type="number"
            min={1}
            max={remaining}
            step="0.01"
            value={partial}
            onChange={(e) => setPartial(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
          <p className="text-xs text-slate-400">
            Remaining job balance after this:{" "}
            {formatMoney(Math.max(0, remaining - (Number(partial) || 0)))}
            {protectionOnCheckout > 0
              ? ` · Stripe total today ${formatMoney(stripeTotal())}`
              : ""}
          </p>
        </div>
      )}

      {wantProtection && protectionOnCheckout > 0 && (
        <div className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-2 text-xs text-[#0B2A4A]">
          <p className="font-semibold">Stripe will charge {formatMoney(stripeTotal())}</p>
          <p className="mt-0.5 text-[#0B2A4A]/80">
            Includes optional payment protection of {formatMoney(protectionOnCheckout)}.
          </p>
        </div>
      )}

      <button
        type="button"
        disabled={pending || disabled}
        onClick={onPay}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="h-4 w-4" />
        )}
        {mode === "full"
          ? `Pay with Stripe · ${formatMoney(stripeTotal())}`
          : `Pay now · ${formatMoney(stripeTotal())}`}
      </button>
    </div>
  );
}
