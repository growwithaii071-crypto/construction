import { UserRole } from "@/generated/prisma";

const ROLE_HIERARCHY: UserRole[] = [
  UserRole.VIEWER,
  UserRole.CLIENT,
  UserRole.CONTRACTOR,
  UserRole.FOREMAN,
  UserRole.SITE_ENGINEER,
  UserRole.ACCOUNTANT,
  UserRole.PROJECT_MANAGER,
  UserRole.ADMIN,
  UserRole.SUPER_ADMIN,
];

export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(requiredRole);
}

export function isAdmin(role: UserRole): boolean {
  return hasRole(role, UserRole.ADMIN);
}

export function isProjectManager(role: UserRole): boolean {
  return hasRole(role, UserRole.PROJECT_MANAGER);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  PROJECT_MANAGER: "Project Manager",
  SITE_ENGINEER: "Site Engineer",
  FOREMAN: "Foreman",
  ACCOUNTANT: "Accountant",
  CLIENT: "Client",
  CONTRACTOR: "Contractor",
  VIEWER: "Viewer",
};

export const SELF_REGISTER_ROLES: UserRole[] = [UserRole.CLIENT];

export const ASSIGNABLE_ROLES: UserRole[] = [
  UserRole.VIEWER,
  UserRole.CLIENT,
  UserRole.CONTRACTOR,
  UserRole.FOREMAN,
  UserRole.SITE_ENGINEER,
  UserRole.ACCOUNTANT,
  UserRole.PROJECT_MANAGER,
  UserRole.ADMIN,
];
