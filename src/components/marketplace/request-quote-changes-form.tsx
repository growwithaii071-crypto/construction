"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { requestQuoteChangesAction } from "@/actions/marketplace/quotes";

export function RequestQuoteChangesForm({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const fd = new FormData(e.currentTarget);
    fd.set("quoteId", quoteId);
    startTransition(async () => {
      const res = await requestQuoteChangesAction(fd);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setSuccess(res.message);
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex text-xs font-bold text-slate-600 underline hover:text-slate-900"
      >
        Request changes
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-2 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <textarea
        name="note"
        required
        minLength={5}
        rows={3}
        placeholder="What would you like changed? (price, scope, dates…)"
        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-300"
        disabled={pending}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {success && <p className="text-xs text-emerald-700">{success}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-9 items-center rounded-lg bg-orange-500 px-3 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Send request"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="h-9 rounded-lg px-3 text-xs font-semibold text-slate-500"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
