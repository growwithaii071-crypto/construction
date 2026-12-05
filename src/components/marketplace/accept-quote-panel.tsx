"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { acceptQuoteAction } from "@/actions/marketplace/quotes";
import { formatMoney } from "@/lib/money";
import { formatSuccessFeeBand, type PricePreview } from "@/lib/pricing";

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
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function onAccept() {
    setError(null);
    setSuccess(null);
    const fd = new FormData();
    fd.set("quoteId", quoteId);
    fd.set("paymentTiming", paymentTiming);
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

  const successFee = preview.traderSuccessFee;
  const traderNet = Math.max(0, preview.quoteAmount - successFee);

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
        <div className="flex justify-between text-slate-600">
          <span>
            Trader success fee
            {preview.successFeeTier
              ? ` · job ${formatSuccessFeeBand(preview.successFeeTier)}`
              : ""}
          </span>
          <span>{formatMoney(successFee)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Trader receives (after success fee)</span>
          <span className="font-medium text-emerald-700">{formatMoney(traderNet)}</span>
        </div>
        {preview.protectionEnabled && (
          <div className="flex justify-between border-t border-slate-200/80 pt-2 text-slate-500">
            <span>
              Optional protection (
              {(preview.protectionFeeRate * 100).toFixed(0)}%)
            </span>
            <span>{formatMoney(preview.protectionFee)}</span>
          </div>
        )}
      </div>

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
          `Accept quote · ${formatMoney(preview.quoteAmount)}`
        )}
      </button>
    </div>
  );
}
