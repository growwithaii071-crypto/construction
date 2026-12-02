"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { OAUTH_INTENT_COOKIE, type OAuthIntent } from "@/lib/oauth-intent";

type Props = {
  /** Where to land after Google auth (role home is preferred by middleware when logged in). */
  callbackUrl?: string;
  /** New Google users: client vs contractor account. */
  intent?: OAuthIntent;
  label?: string;
  className?: string;
};

function GoogleGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.2-1.9 2.9l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
      />
      <path
        fill="#34A853"
        d="M6.6 14.3 5.5 15.1l-2.5 1.9C4.6 20.5 8 22.8 12 22.8c2.4 0 4.4-.8 5.9-2.1l-3.1-2.4c-.8.6-1.9.9-2.8.9-2.2 0-4.1-1.5-4.8-3.5z"
      />
      <path
        fill="#4A90E2"
        d="M3 7c-.6 1.2-1 2.5-1 4s.4 2.8 1 4c0 .1 3.6-2.8 3.6-2.8-.2-.6-.3-1.2-.3-1.2S6.4 9.7 6.6 9.1 3 7 3 7z"
      />
      <path
        fill="#FBBC05"
        d="M12 5.3c1.3 0 2.5.5 3.4 1.3l2.6-2.6C16.4 2.5 14.4 1.5 12 1.5 8 1.5 4.6 3.8 3 7l3.6 2.8C7.9 6.8 9.8 5.3 12 5.3z"
      />
    </svg>
  );
}

export function GoogleAuthButton({
  callbackUrl = "/",
  intent = "client",
  label = "Continue with Google",
  className,
}: Props) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      document.cookie = `${OAUTH_INTENT_COOKIE}=${intent}; Path=/; Max-Age=600; SameSite=Lax`;
      await signIn("google", { callbackUrl });
    } catch {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={pending}
      data-testid="google-auth-button"
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#0B2A4A] shadow-sm transition hover:bg-slate-50 disabled:opacity-60",
        className
      )}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
      ) : (
        <GoogleGlyph className="h-5 w-5" />
      )}
      {pending ? "Redirecting to Google…" : label}
    </button>
  );
}
