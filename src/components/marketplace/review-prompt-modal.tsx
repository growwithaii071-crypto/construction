"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star, Loader2, X, CheckCircle2 } from "lucide-react";
import { submitJobReviewAction } from "@/actions/marketplace/reviews";
import { cn } from "@/lib/utils";

type PendingReviewJob = {
  id: string;
  title: string;
  traderName: string;
};

export function ReviewPromptModal({ job }: { job: PendingReviewJob }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [pending, start] = useTransition();
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const storageKey = `homecreww_review_dismissed_${job.id}`;

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(storageKey) === "1") return;
    } catch {
      /* ignore */
    }
    const t = window.setTimeout(() => setOpen(true), 400);
    return () => window.clearTimeout(t);
  }, [storageKey]);

  function dismiss() {
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("jobId", job.id);
    fd.set("rating", String(rating));
    setErr(null);

    start(async () => {
      const res = await submitJobReviewAction(fd);
      if (!res.success) {
        setErr(res.message);
        return;
      }
      setDoneMsg(res.message);
      router.refresh();
      window.setTimeout(() => setOpen(false), 1400);
    });
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-prompt-title"
      data-testid="review-prompt-modal"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#0B2A4A]/55 backdrop-blur-[2px]"
        aria-label="Close"
        onClick={dismiss}
      />

      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Dismiss"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="bg-[#0B2A4A] px-6 py-6 text-white">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
            Job completed
          </p>
          <h2 id="review-prompt-title" className="mt-1.5 text-xl font-extrabold">
            How did {job.traderName} do?
          </h2>
          <p className="mt-1 text-sm text-white/75 line-clamp-2">
            Leave a quick review for “{job.title}” — it helps other homeowners choose with confidence.
          </p>
        </div>

        <div className="p-6">
          {doneMsg ? (
            <div className="flex flex-col items-center py-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500" />
              <p className="mt-3 text-base font-bold text-slate-900">{doneMsg}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Your rating
                </p>
                <div className="mt-2 flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onMouseEnter={() => setHover(n)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => setRating(n)}
                      className="p-0.5"
                      aria-label={`${n} stars`}
                    >
                      <Star
                        className={cn(
                          "h-8 w-8 transition-colors",
                          (hover || rating) >= n
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                name="comment"
                rows={3}
                placeholder="Share a quick note about the work (optional)…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                disabled={pending}
              />

              {err && <p className="text-sm text-red-600">{err}</p>}

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={dismiss}
                  disabled={pending}
                  className="text-sm font-semibold text-slate-500 hover:text-slate-700"
                >
                  Remind me later
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
                >
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit review
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
