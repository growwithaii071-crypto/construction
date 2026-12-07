"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2, Shield } from "lucide-react";
import { acceptQuoteAction } from "@/actions/marketplace/quotes";
import { formatMoney } from "@/lib/money";
import type { PricePreview } from "@/lib/pricing";

type Props = {
  quoteId: string;
  traderName: string;
  preview: PricePreview;
  expired: boolean;
};

export function AcceptQuotePanel({
  quoteId,
  traderName,
  preview,
  expired,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmExpired, setConfirmExpired] = useState(false);
  const [needsExpiredConfirm, setNeedsExpiredConfirm] = useState(expired);
  const [paymentTiming, setPaymentTiming] = useState<"pay_now" | "pay_later">(
    "pay_now"
  );
  /** Optional — off by default; customers add it for larger payments if they want cover */
  const [wantProtection, setWantProtection] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const showProtection = preview.protectionEnabled && preview.protectionFee > 0;
  const payTotal =
    showProtection && wantProtection
      ? preview.customerTotalProtected
      : preview.quoteAmount;

  function onAccept() {
    setError(null);
    setSuccess(null);
    const fd = new FormData();
    fd.set("quoteId", quoteId);
    fd.set("paymentTiming", paymentTiming);
    fd.set("wantProtection", showProtection && wantProtection ? "true" : "false");
    if (confirmExpired) fd.set("confirmExpired", "true");

    startTransition(async () => {
      const res = await acceptQuoteAction(fd);
      if (!res.success) {
        if ("code" in res && res.code === "QUOTE_EXPIRED") {
          setError(res.message);
          setNeedsExpiredConfirm(true);
          return;
        }
        setError(res.message);
        return;
      }
      setSuccess(res.message);
      if (res.payOnComplete) {
        router.push(`/customer/jobs/${res.jobId}`);
      } else {
        router.push(`/customer/jobs/${res.jobId}/pay`);
      }
      router.refresh();
    });
  }

  return (
    <div
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      data-testid="accept-quote-panel"
    >
      <div>
        <h3 className="font-bold text-slate-900">Accept quote from {traderName}</h3>
        <p className="mt-1 text-sm text-slate-500">
          Choose when to pay, then approve. The trader is notified immediately.
        </p>
      </div>

      {expired && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          This quote’s validity window has passed. You can still accept after confirming below.
        </div>
      )}

      <div
        className="space-y-2 rounded-xl bg-slate-50 px-4 py-3 text-sm"
        data-testid="accept-quote-price-preview"
      >
        <div className="flex justify-between font-semibold text-slate-800">
          <span>Agreed job value</span>
          <span>{formatMoney(preview.quoteAmount)}</span>
        </div>
        {showProtection && wantProtection && (
          <div className="flex justify-between text-slate-600">
            <span>
              Payment protection (
              {(preview.protectionFeeRate * 100).toFixed(0)}%)
            </span>
            <span>{formatMoney(preview.protectionFee)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-slate-200/80 pt-2 font-bold text-[#0B2A4A]">
          <span>You pay</span>
          <span>{formatMoney(payTotal)}</span>
        </div>
      </div>

      {showProtection && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
          <input
            type="checkbox"
            checked={wantProtection}
            onChange={(e) => setWantProtection(e.target.checked)}
            className="mt-1"
            data-testid="accept-quote-protection"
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
              Useful for larger jobs. Adds {formatMoney(preview.protectionFee)} (
              {(preview.protectionFeeRate * 100).toFixed(0)}%) — skip it if you
              don&apos;t need the extra cover.
            </span>
          </span>
        </label>
      )}

      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-800">Payment timing</p>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
          <input
            type="radio"
            name="paymentTiming"
            checked={paymentTiming === "pay_now"}
            onChange={() => setPaymentTiming("pay_now")}
            className="mt-1"
          />
          <span>
            <span className="font-semibold text-slate-900">Pay now</span>
            <span className="mt-0.5 block text-slate-500">
              Fund the job before the trader starts work.
            </span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
          <input
            type="radio"
            name="paymentTiming"
            checked={paymentTiming === "pay_later"}
            onChange={() => setPaymentTiming("pay_later")}
            className="mt-1"
          />
          <span>
            <span className="font-semibold text-slate-900">Pay when work is complete</span>
            <span className="mt-0.5 block text-slate-500">
              Trader can start now; you pay after the job is finished.
            </span>
          </span>
        </label>
      </div>

      {needsExpiredConfirm && (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={confirmExpired}
            onChange={(e) => setConfirmExpired(e.target.checked)}
            className="mt-1"
          />
          I understand this quote expired and still want to accept this price.
        </label>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      <button
        type="button"
        data-testid="accept-quote-submit"
        disabled={pending || !!success || (needsExpiredConfirm && !confirmExpired)}
        onClick={onAccept}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Accepting…
          </>
        ) : (
          `Accept quote · ${formatMoney(payTotal)}`
        )}
      </button>
    </div>
  );
}
