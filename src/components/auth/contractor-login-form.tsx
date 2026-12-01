"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Eye, EyeOff, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { getSession } from "next-auth/react";
import { LoginSchema, type LoginInput } from "@/schemas/auth";
import { loginAction } from "@/actions/auth/login";
import { resolvePostLoginRedirect } from "@/lib/post-login-redirect";
import { touchActivity } from "@/components/providers/idle-session-watcher";
import { cn } from "@/lib/utils";

async function waitForSessionRole(maxAttempts = 10) {
  for (let i = 0; i < maxAttempts; i++) {
    const session = await getSession();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role) return session;
    await new Promise((r) => setTimeout(r, 120));
  }
  return getSession();
}

export function ContractorLoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/construction/dashboard";
  const urlError = searchParams.get("error");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === "SessionExpired" ? "Your session expired. Please sign in again." : null
  );
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(data: LoginInput) {
    setError(null);
    setVerifyEmail(null);
    startTransition(async () => {
      const result = await loginAction(
        { email: data.email.trim(), password: data.password },
        callbackUrl
      );
      if (!result.success) {
        setError(result.message);
        if (result.code === "EMAIL_NOT_VERIFIED" && result.data?.email) {
          setVerifyEmail(result.data.email);
        }
        return;
      }

      touchActivity();
      try {
        window.sessionStorage.setItem("buildpro_idle_seeded", "1");
      } catch {
        /* ignore */
      }

      const session = await waitForSessionRole();
      const role = (session?.user as { role?: string } | undefined)?.role;
      if (role && role !== "CONTRACTOR") {
        setError("This is the contractor sign-in. Please use the customer login for client accounts.");
        return;
      }

      const dest = resolvePostLoginRedirect(role ?? "CONTRACTOR", callbackUrl);
      window.location.replace(dest);
    });
  }

  return (
    <div className="space-y-6" data-testid="contractor-login-form">
      <div className="text-center">
        <div className="mx-auto mb-4 flex justify-center">
          <BrandLogo size="xl" priority />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Contractor sign in</h2>
        <p className="mt-1.5 text-sm text-gray-500">
          Email + password → Contractor Dashboard (`/construction/dashboard`)
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {verifyEmail && (
            <Link
              href={`/verify-email?email=${encodeURIComponent(verifyEmail)}`}
              className="ml-7 font-semibold text-orange-700 underline"
            >
              Open email verification / resend link →
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-semibold text-gray-700">
            Email address
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isPending}
            data-testid="login-email"
            className={cn(
              "h-11 w-full rounded-xl border border-gray-200 px-3 text-sm",
              errors.email && "border-red-400"
            )}
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-semibold text-gray-700">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={isPending}
              data-testid="login-password"
              className={cn(
                "h-11 w-full rounded-xl border border-gray-200 px-3 pr-10 text-sm",
                errors.password && "border-red-400"
              )}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-500">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          data-testid="login-submit"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
          Sign In
        </button>
      </form>

      <p className="text-center text-sm text-gray-500">
        New contractor?{" "}
        <Link href="/construction/register" className="font-semibold text-orange-600">
          Register company
        </Link>
      </p>
      <p className="text-center text-xs text-gray-400">
        Customer?{" "}
        <Link href="/login" className="font-semibold text-orange-600">
          Use unified sign in →
        </Link>
      </p>
    </div>
  );
}
