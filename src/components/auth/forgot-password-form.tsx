"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Loader2, AlertCircle, Mail, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ForgotPasswordSchema, type ForgotPasswordInput } from "@/schemas/auth";
import {
  forgotPasswordAction,
  confirmForgotPasswordOtpAction,
  resendForgotPasswordOtpAction,
} from "@/actions/auth/forgot-password";
import { SignupOtpStep } from "@/components/auth/signup-otp-step";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { cn } from "@/lib/utils";

type Step = "email" | "otp" | "password";

export function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(data: ForgotPasswordInput) {
    setError(null);
    startTransition(async () => {
      const result = await forgotPasswordAction(data);
      if (result.success && result.data?.email) {
        setEmail(result.data.email);
        setStep("otp");
      } else {
        setError(result.message);
      }
    });
  }

  if (step === "password" && resetToken) {
    return <ResetPasswordForm token={resetToken} />;
  }

  if (step === "otp") {
    return (
      <SignupOtpStep
        email={email}
        title="Enter reset code"
        description={
          <>
            We sent a 6-digit OTP to{" "}
            <span className="font-semibold text-gray-800">{email}</span>. Enter it
            to set a new password.
          </>
        }
        confirmLabel="Verify OTP"
        backLabel="← Change email"
        onConfirm={async (otp) => {
          const result = await confirmForgotPasswordOtpAction({ email, otp });
          if (result.success && result.data?.resetToken) {
            setResetToken(result.data.resetToken);
            setStep("password");
            return { success: true, message: result.message };
          }
          return { success: false, message: result.message };
        }}
        onResend={async () => resendForgotPasswordOtpAction(email)}
        onBack={() => {
          setStep("email");
          setError(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to login
        </Link>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Forgot password?</h2>
        <p className="mt-1.5 text-sm text-gray-500">
          Enter your email and we&apos;ll send a 6-digit OTP to reset your password.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            disabled={isPending}
            className={cn(errors.email && "border-red-400 focus-visible:ring-red-400")}
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#1e3a5f] hover:bg-[#162e4d] text-white h-11 font-semibold"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Sending OTP...
            </>
          ) : (
            <>
              <Mail className="w-4 h-4 mr-2" />
              Send OTP
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
