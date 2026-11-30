"use server";

import { signOut } from "@/auth";

/** Server logout — prefer client `hardSignOut` for UI buttons (clears shell). */
export async function logoutAction() {
  await signOut({ redirectTo: "/login?signedOut=1" });
}
