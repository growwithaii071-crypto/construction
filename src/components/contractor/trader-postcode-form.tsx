"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveTraderPostcodeAction } from "@/actions/auth/save-trader-postcode";

/** Shown for Google traders until UK postcode is saved — portal stays locked. */
export function TraderPostcodeForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveTraderPostcodeAction({
        postcode: String(fd.get("postcode") || ""),
      });
      if (!res.success) {
        setError(res.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center p-4 lg:p-6">
      <div className="rounded-3xl border border-orange-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
          <MapPin className="h-6 w-6" />
        </div>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-orange-500">
          Update profile
        </p>
        <h1 className="text-2xl font-extrabold text-[#0B2A4A]">Postcode is mandatory</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          You signed in with Google. Add your UK postcode to finish your trader profile. Until then,
          the rest of the dashboard stays locked — we need it to match you with local jobs.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="postcode">
              UK postcode <span className="text-red-500">*</span>
            </Label>
            <Input
              id="postcode"
              name="postcode"
              required
              placeholder="e.g. SW1A 1AA"
              autoComplete="postal-code"
              className="h-11 rounded-xl uppercase"
              disabled={pending}
            />
          </div>
          <Button
            type="submit"
            disabled={pending}
            className="h-12 w-full rounded-xl bg-orange-500 font-bold text-white hover:bg-orange-600"
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              "Save postcode & unlock dashboard"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
