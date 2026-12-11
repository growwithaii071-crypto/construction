"use client";

import { useState, useTransition } from "react";
import { requestServiceAction } from "@/actions/services/request-service";
import { Loader2, Send, CheckCircle2, X, MapPin, PoundSterling, MessageSquare } from "lucide-react";

interface ServiceRequestFormProps {
  serviceId: string;
  serviceTitle: string;
  traderName?: string;
  label?: string;
}

export function ServiceRequestForm({
  serviceId,
  serviceTitle,
  traderName,
  label = "Request This Service",
}: ServiceRequestFormProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const budgetRaw = String(fd.get("budget") ?? "").trim();
    const data = {
      serviceId,
      message: fd.get("message") as string,
      location: fd.get("location") as string,
      budget: budgetRaw === "" ? undefined : Number(budgetRaw),
    };

    startTransition(async () => {
      const result = await requestServiceAction(data);
      if (result.success) {
        setSuccess(true);
      } else {
        setError(result.message);
      }
    });
  }

  if (success && !open) {
    return (
      <div className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-4 w-4" />
        Request Sent
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-600 active:scale-[0.99]"
      >
        <Send className="h-4 w-4" />
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => !isPending && setOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 bg-[#0B2A4A] px-6 py-5 text-white">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                  Request a Quote
                </p>
                <h3 className="mt-0.5 truncate text-lg font-bold">{serviceTitle}</h3>
                {traderName && (
                  <p className="mt-0.5 text-xs text-slate-300">with {traderName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => !isPending && setOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {success ? (
              <div className="p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="mt-3 text-base font-bold text-slate-900">Request Sent!</h4>
                <p className="mt-1 text-sm text-slate-500">
                  Your request has been sent to {traderName ?? "the tradesperson"}. You&apos;ll receive an email when they respond with a quote.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#0B2A4A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B2A4A]/90"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 p-6">
                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                    Describe your job
                  </label>
                  <textarea
                    name="message"
                    rows={3}
                    placeholder="Tell the tradesperson what you need done, preferred dates, etc. (optional)"
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      Job Postcode
                    </label>
                    <input
                      name="location"
                      placeholder="e.g. SW1A 1AA"
                      autoComplete="postal-code"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm uppercase text-slate-800 placeholder:normal-case placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <PoundSterling className="h-3.5 w-3.5 text-slate-400" />
                      Budget (optional)
                    </label>
                    <input
                      name="budget"
                      type="number"
                      min="1"
                      step="0.01"
                      placeholder="e.g. 250"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    disabled={isPending}
                    className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-60"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Send Request
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
