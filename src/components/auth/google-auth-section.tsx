"use client";

import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import type { OAuthIntent } from "@/lib/oauth-intent";

export function GoogleAuthSection({
  intent = "client",
  callbackUrl = "/login",
  label,
}: {
  intent?: OAuthIntent;
  callbackUrl?: string;
  label?: string;
}) {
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
