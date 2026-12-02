import { UserRole } from "@/generated/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { hasRole } from "@/lib/roles";

export {
  hasRole,
  isAdmin,
  isProjectManager,
  ROLE_LABELS,
  SELF_REGISTER_ROLES,
  ASSIGNABLE_ROLES,
} from "@/lib/roles";

/**
 * Server-side session guard. Redirects to /login if not authenticated.
 * Optionally checks required role or array of allowed roles.
 */
export async function requireAuth(allowedRoles?: UserRole | UserRole[]) {
  const session = await auth();

  if (!session?.user) {
    // Clear session required — login page shows a clear message (TC-005)
    redirect("/login?error=SessionRequired");
  }

  if (allowedRoles) {
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    const userRole = session.user.role as UserRole;
    const hasAccess = roles.some((r) => hasRole(userRole, r));
    if (!hasAccess) {
      redirect("/unauthorized");
    }
  }

  return session;
}

export async function getSession() {
  return auth();
}
