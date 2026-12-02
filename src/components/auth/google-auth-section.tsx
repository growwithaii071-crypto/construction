"use client";

import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import type { OAuthIntent } from "@/lib/oauth-intent";

/** Client ID is public; presence gates the button. Secret stays server-only in auth.ts. */
export function isGoogleAuthConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ||
      process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true"
  );
}

export function GoogleAuthSection({
  intent = "client",
  callbackUrl = "/login",
  label,
}: {
  intent?: OAuthIntent;
  callbackUrl?: string;
  label?: string;
}) {
  if (!isGoogleAuthConfigured()) return null;

  return (
    <div className="space-y-4">
      <GoogleAuthButton
        intent={intent}
        callbackUrl={callbackUrl}
        label={label}
      />
      <div className="relative text-center">
        <div className="absolute inset-x-0 top-1/2 h-px bg-slate-100" />
        <span className="relative bg-white px-3 text-xs font-medium text-slate-400">
          or continue with email
        </span>
      </div>
    </div>
  );
}
