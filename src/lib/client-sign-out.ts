"use client";

import { signOut } from "next-auth/react";

const ACTIVITY_KEY = "buildpro_last_activity";

function clearActivity() {
  try {
    window.localStorage.removeItem(ACTIVITY_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * End the session and hard-navigate to login.
 * Soft client navigations after signOut can leave a broken RSC shell
 * (e.g. revisiting /construction/payouts shows a page-load failure).
 */
export async function hardSignOut(
  reason: "signedOut" | "idle" | "SessionExpired" = "signedOut"
) {
  clearActivity();
  try {
    await signOut({ redirect: false });
  } catch (err) {
    console.error("[SIGN_OUT]", err);
  }
  const q =
    reason === "idle"
      ? "idle=1"
      : reason === "SessionExpired"
        ? "error=SessionExpired"
        : "signedOut=1";
  window.location.replace(`/login?${q}`);
}
