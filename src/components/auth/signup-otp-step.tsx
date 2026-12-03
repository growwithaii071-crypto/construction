"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Loader2, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Props = {
  email: string;
  onConfirm: (otp: string) => Promise<{ success: boolean; message: string }>;
  onResend: () => Promise<{ success: boolean; message: string }>;
  onBack: () => void;
  title?: string;
  description?: ReactNode;
  confirmLabel?: string;
  backLabel?: string;
};

export function SignupOtpStep({
  email,
  onConfirm,
  onResend,
  onBack,
  title = "Enter verification code",
  description,
  confirmLabel = "Verify & create account",
  backLabel = "← Edit details",
}: Props) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    startTransition(async () => {
      const res = await onConfirm(otp.trim());
      if (!res.success) setError(res.message);
    });
  }

  function resend() {
    setError(null);
    setInfo(null);
    startTransition(async () => {
      const res = await onResend();
      if (res.success) setInfo(res.message);
      else setError(res.message);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
        <Mail className="h-6 w-6" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <p className="mt-1.5 text-sm text-gray-500">
          {description ?? (
            <>
              We sent a 6-digit OTP to{" "}
              <span className="font-semibold text-gray-800">{email}</span>. Your
              account will be created only after this code is verified.
            </>
          )}
        </p>
      </div>

      {info && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {info}
        </div>
      )}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="otp">OTP code</Label>
          <Input
            id="otp"
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="6-digit code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            disabled={pending}
            className={cn(
              "h-12 rounded-xl text-center text-2xl font-bold tracking-[0.35em]"
            )}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={pending || otp.length !== 6}
          className="h-11 w-full rounded-xl bg-orange-500 font-semibold text-white hover:bg-orange-600"
        >
          {pending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying…
            </>
          ) : (
            confirmLabel
          )}
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button
          type="button"
          onClick={onBack}
          disabled={pending}
          className="font-semibold text-slate-500 hover:text-[#0B2A4A]"
        >
          {backLabel}
        </button>
        <button
          type="button"
          onClick={resend}
          disabled={pending}
          className="font-semibold text-orange-600 hover:text-orange-700"
        >
          Resend OTP
        </button>
      </div>
    </div>
  );
}
