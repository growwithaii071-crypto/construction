"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  LogIn,
  Mail,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { getSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoginSchema, type LoginInput } from "@/schemas/auth";
import { loginAction } from "@/actions/auth/login";
import {
  requestLoginOtpAction,
  confirmLoginOtpAction,
  resendLoginOtpAction,
} from "@/actions/auth/login-otp";
import {
  resolvePostLoginRedirect,
  rolePortalLabel,
} from "@/lib/post-login-redirect";
import { touchActivity } from "@/components/providers/idle-session-watcher";
import { GoogleAuthSection } from "@/components/auth/google-auth-section";
import { SignupOtpStep } from "@/components/auth/signup-otp-step";
import { cn } from "@/lib/utils";

/** NextAuth session can lag briefly after server signIn. */
async function waitForSessionRole(maxAttempts = 10) {
  for (let i = 0; i < maxAttempts; i++) {
    const session = await getSession();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role) return session;
    await new Promise((r) => setTimeout(r, 120));
  }
  return getSession();
}

type Mode = "otp" | "password";

export function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const urlError = searchParams.get("error");
  const [mode, setMode] = useState<Mode>("otp");
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [otpDraftEmail, setOtpDraftEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const signedOut = searchParams.get("signedOut");
  const [error, setError] = useState<string | null>(() => {
    if (urlError === "SessionExpired" || urlError === "SessionRequired") {
      return "Please sign in to continue. Your previous session has ended.";
    }
    if (urlError === "EmailAlreadyRegistered" || urlError === "OAuthAccountNotLinked") {
      return "This Gmail / email is already registered. Please sign in here — you cannot create another account with the same address.";
    }
    if (urlError === "AccessDenied" || urlError === "OAuthCallback" || urlError === "Configuration") {
      return "Google sign-in failed. Please try again or use email OTP.";
    }
    return null;
  });
  const [infoNote] = useState<string | null>(
    signedOut === "1" ? "You have been signed out successfully." : null
  );
  const [redirectNote, setRedirectNote] = useState<string | null>(null);
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  async function finishLogin(preferredCallback?: string | null) {
    touchActivity();
    try {
      window.sessionStorage.setItem("buildpro_idle_seeded", "1");
    } catch {
      /* ignore */
    }

    const session = await waitForSessionRole();
    const role = (session?.user as { role?: string } | undefined)?.role;

    if (!role) {
      setError(
        "Signed in, but we could not determine your account role. Please try again."
      );
      return;
    }

    const dest = resolvePostLoginRedirect(role, preferredCallback ?? callbackUrl);
    setRedirectNote(`Signing you into ${rolePortalLabel(role)}…`);
    window.location.replace(dest);
  }

  function onPasswordSubmit(data: LoginInput) {
    setError(null);
    setVerifyEmail(null);
    setRedirectNote(null);
    startTransition(async () => {
      const result = await loginAction(
        {
          email: data.email.trim(),
          password: data.password,
          rememberMe: data.rememberMe,
        },
        callbackUrl ?? undefined
      );

      if (!result.success) {
        setError(result.message);
        if (result.code === "EMAIL_NOT_VERIFIED" && result.data?.email) {
          setVerifyEmail(result.data.email);
        }
        return;
      }

      await finishLogin(callbackUrl);
    });
  }

  function onRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setRedirectNote(null);
    startTransition(async () => {
      const result = await requestLoginOtpAction(otpDraftEmail);
      if (!result.success || result.data?.step !== "otp") {
        setError(result.message);
        setOtpEmail(null);
        return;
      }
      setOtpEmail(result.data.email);
    });
  }

  if (otpEmail) {
    return (
      <div className="space-y-6" data-testid="login-otp-form">
        <SignupOtpStep
          email={otpEmail}
          title="Enter login code"
          description={
            <>
              We sent a 6-digit OTP to{" "}
              <span className="font-semibold text-gray-800">{otpEmail}</span>. Enter
              it to sign in.
            </>
          }
          confirmLabel="Verify & sign in"
          backLabel="← Change email"
          onConfirm={async (otp) => {
            const result = await confirmLoginOtpAction(
              { email: otpEmail, otp },
              callbackUrl ?? undefined
            );
            if (!result.success) {
              return { success: false, message: result.message };
            }
            await finishLogin(callbackUrl);
            return { success: true, message: result.message };
          }}
          onResend={async () => resendLoginOtpAction(otpEmail)}
          onBack={() => {
            setOtpEmail(null);
            setError(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="login-form">
      <div>
        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
          <LogIn className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0B2A4A]">
          Sign in
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Use Google or email OTP. Existing and new accounts both get a login code by email.
        </p>
      </div>

      <GoogleAuthSection
        intent="login"
        callbackUrl={
          callbackUrl && callbackUrl.startsWith("/")
            ? `/auth/continue?callbackUrl=${encodeURIComponent(callbackUrl)}`
            : "/auth/continue"
        }
        label="Continue with Google"
      />

      {infoNote && (
        <div
          role="status"
          data-testid="login-signed-out"
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{infoNote}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          data-testid="login-error"
          className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {verifyEmail && (
            <Link
              href={`/verify-email?email=${encodeURIComponent(verifyEmail)}`}
              className="ml-7 font-semibold text-orange-700 underline hover:text-orange-800"
              data-testid="login-verify-email-link"
            >
              Open email verification / resend link →
            </Link>
          )}
        </div>
      )}

      {redirectNote && (
        <div
          role="status"
          data-testid="login-redirect-note"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{redirectNote}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("otp");
            setError(null);
          }}
          className={cn(
            "h-9 rounded-lg text-sm font-semibold transition",
            mode === "otp"
              ? "bg-white text-[#0B2A4A] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          )}
        >
          Email OTP
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("password");
            setError(null);
          }}
          className={cn(
            "h-9 rounded-lg text-sm font-semibold transition",
            mode === "password"
              ? "bg-white text-[#0B2A4A] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          )}
        >
          Password
        </button>
      </div>

      {mode === "otp" ? (
        <form onSubmit={onRequestOtp} className="space-y-4" data-testid="login-otp-request-form">
          <div className="space-y-1.5">
            <Label htmlFor="otp-email" className="font-semibold text-slate-700">
              Email address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="otp-email"
                type="email"
                inputMode="email"
                placeholder="you@example.com"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                disabled={isPending}
                required
                value={otpDraftEmail}
                onChange={(e) => setOtpDraftEmail(e.target.value)}
                className="h-12 rounded-xl border-slate-200 bg-slate-50/80 pl-10 focus-visible:ring-orange-500"
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={isPending || !otpDraftEmail.trim()}
            className="h-12 w-full rounded-xl bg-orange-500 text-base font-bold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-600"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending OTP…
              </>
            ) : (
              <>
                <Mail className="mr-2 h-4 w-4" />
                Send login OTP
              </>
            )}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={handleSubmit(onPasswordSubmit)}
          className="space-y-4"
          data-testid="login-credentials-form"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="email" className="font-semibold text-slate-700">
              Email address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="email"
                type="email"
                inputMode="email"
                placeholder="you@example.com"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                disabled={isPending}
                data-testid="login-email"
                aria-required="true"
                className={cn(
                  "h-12 rounded-xl border-slate-200 bg-slate-50/80 pl-10 focus-visible:ring-orange-500",
                  errors.email && "border-red-400 focus-visible:ring-red-400"
                )}
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-red-500" data-testid="login-email-error">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="font-semibold text-slate-700">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                data-testid="login-forgot-password"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={isPending}
                data-testid="login-password"
                aria-required="true"
                className={cn(
                  "h-12 rounded-xl border-slate-200 bg-slate-50/80 pl-10 pr-10 focus-visible:ring-orange-500",
                  errors.password && "border-red-400 focus-visible:ring-red-400"
                )}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
                data-testid="login-toggle-password"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-500" data-testid="login-password-error">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            data-testid="login-submit"
            className="h-12 w-full rounded-xl bg-orange-500 text-base font-bold text-white shadow-lg shadow-orange-500/25 transition-colors hover:bg-orange-600"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-4 w-4" />
                Sign In
              </>
            )}
          </Button>
        </form>
      )}

      <div className="relative text-center">
        <div className="absolute inset-x-0 top-1/2 h-px bg-slate-100" />
        <span className="relative bg-white px-3 text-xs font-medium text-slate-400">
          New to HomeCreww?
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          href="/customer/register"
          data-testid="login-register-client"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-[#0B2A4A] transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
        >
          Register as Client
        </Link>
        <Link
          href="/construction/register"
          data-testid="login-register-contractor"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-[#0B2A4A] transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
        >
          Register as Trader
        </Link>
      </div>
    </div>
  );
}
