"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { updateQuoteAction } from "@/actions/marketplace/quotes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  quoteId: string;
  currentAmount: number;
  currentScope?: string | null;
  changeRequestNote?: string | null;
};

export function UpdateQuoteForm({
  quoteId,
  currentAmount,
  currentScope,
  changeRequestNote,
}: Props) {
  const router = useRouter();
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
      const res = await updateQuoteAction(fd);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setSuccess(res.message);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div>
        <h3 className="font-bold text-amber-950">Update your quote</h3>
        {changeRequestNote && (
          <p className="mt-1 text-sm text-amber-900/90">
            Homeowner request: <span className="font-medium">{changeRequestNote}</span>
          </p>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="amount">New amount (£)</Label>
        <Input
          id="amount"
          name="amount"
          type="number"
          min={1}
          step="1"
          required
          defaultValue={currentAmount}
          disabled={pending}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="scope">Scope / notes</Label>
        <textarea
          id="scope"
          name="scope"
          rows={3}
          defaultValue={currentScope ?? ""}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          disabled={pending}
        />
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="h-10 w-full rounded-xl bg-orange-500 font-bold text-white hover:bg-orange-600"
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          "Send updated quote"
        )}
      </Button>
    </form>
  );
}
