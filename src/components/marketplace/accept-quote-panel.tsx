"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { acceptQuoteAction } from "@/actions/marketplace/quotes";
import { formatMoney } from "@/lib/money";
import type { PricePreview } from "@/lib/pricing";

type Props = {
  quoteId: string;
  traderName: string;
  preview: PricePreview;
  /** Platform commission taken on the client's first payment */
  platformCommission: number;
  commissionRate: number;
  expired: boolean;
};

export function AcceptQuotePanel({
  quoteId,
  traderName,
  preview,
  platformCommission,
  commissionRate,
  expired,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmExpired, setConfirmExpired] = useState(false);
  const [needsExpiredConfirm, setNeedsExpiredConfirm] = useState(expired);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function onAccept() {
    setError(null);
    setSuccess(null);
    const fd = new FormData();
    fd.set("quoteId", quoteId);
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
      router.push(`/customer/jobs/${res.jobId}/pay`);
      router.refresh();
    });
  }

  const traderNet = Math.max(0, preview.quoteAmount - platformCommission);

  return (
    <div
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      data-testid="accept-quote-panel"
    >
      <div>
        <h3 className="font-bold text-slate-900">Accept quote from {traderName}</h3>
        <p className="mt-1 text-sm text-slate-500">
          Review the price preview, accept, then pay via Stripe. The trader can start after payment.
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
            HomeCreww commission ({(commissionRate * 100).toFixed(0)}% · first payment)
          </span>
          <span>{formatMoney(platformCommission)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Trader receives (after commission)</span>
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
        <p className="pt-1 text-xs text-slate-400">
          You pay the job value at checkout. Platform commission is auto-split on the first payment.
          Terms {preview.termsVersion}
          {preview.traderFeeLabel ? ` · Trader success fee band: ${preview.traderFeeLabel}` : ""}
        </p>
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
