import { getRoleHome } from "@/lib/role-home";

/**
 * Resolve where a user should land after a successful credentials login.
 * - Always prefers the role home dashboard
 * - Only honors callbackUrl when it stays inside that role’s area
 * - Never sends a client into contractor routes (or vice versa)
 */
export function resolvePostLoginRedirect(
  role: string | null | undefined,
  callbackUrl?: string | null
): string {
  const home = getRoleHome(role);

  if (!callbackUrl || !callbackUrl.startsWith("/") || callbackUrl.startsWith("//")) {
    return home;
  }

  // Block protocol-relative / open redirects
  if (callbackUrl.includes("://") || callbackUrl.includes("\\")) {
    return home;
  }

  if (role === "CLIENT") {
    if (
      callbackUrl === "/services" ||
      callbackUrl.startsWith("/services?") ||
      callbackUrl === "/trades" ||
      callbackUrl.startsWith("/trades?") ||
      callbackUrl === "/post-job" ||
      callbackUrl.startsWith("/post-job?") ||
      callbackUrl.startsWith("/customer/")
    ) {
      return callbackUrl;
    }
    return home;
  }

  if (role === "CONTRACTOR") {
    if (
      callbackUrl.startsWith("/construction/") ||
      callbackUrl === "/trades" ||
      callbackUrl.startsWith("/trades?")
    ) {
      return callbackUrl;
    }
    return home;
  }

  // Staff / admin — allow safe same-origin app paths except role portals
  if (
    callbackUrl.startsWith("/dashboard") ||
    callbackUrl.startsWith("/admin") ||
    callbackUrl.startsWith("/projects") ||
    callbackUrl.startsWith("/settings") ||
    callbackUrl.startsWith("/clients") ||
    callbackUrl.startsWith("/contractors") ||
    callbackUrl.startsWith("/notifications")
  ) {
    return callbackUrl;
  }

  return home;
}

export function rolePortalLabel(role: string | null | undefined): string {
  if (role === "CLIENT") return "Customer Dashboard";
  if (role === "CONTRACTOR") return "Trader Dashboard";
  if (role === "ADMIN" || role === "SUPER_ADMIN") return "Admin Dashboard";
  return "Dashboard";
}
