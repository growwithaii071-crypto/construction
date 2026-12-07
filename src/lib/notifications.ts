import prisma from "@/lib/prisma";
import { UserRole } from "@/generated/prisma";

export type NotificationType = "INFO" | "SUCCESS" | "WARNING" | "ERROR";

type CreateNotificationInput = {
  userId: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
  /**
   * Logical event id (NOT-001 / TC-033). When set, a second create with the same
   * userId+eventKey is skipped so one acceptance does not spam identical cards.
   * Omit for intentional reminders or one-off messages.
   */
  eventKey?: string;
};

/** Create a single in-app notification (fire-and-forget safe). Dedupes by eventKey when provided. */
export async function createNotification(input: CreateNotificationInput) {
  try {
    if (input.eventKey) {
      const existing = await prisma.notification.findFirst({
        where: { userId: input.userId, eventKey: input.eventKey },
        select: { id: true },
      });
      if (existing) return { created: false as const, id: existing.id };
    }

    const row = await prisma.notification.create({
      data: {
        userId: input.userId,
        title: input.title,
        message: input.message,
        type: input.type ?? "INFO",
        link: input.link,
        eventKey: input.eventKey ?? null,
      },
      select: { id: true },
    });
    return { created: true as const, id: row.id };
  } catch (err) {
    console.error("[NOTIFICATION]", err);
    return { created: false as const, id: null };
  }
}

/** Notify many users with the same payload. */
export async function notifyUsers(
  userIds: string[],
  payload: Omit<CreateNotificationInput, "userId">
) {
  const unique = [...new Set(userIds.filter(Boolean))];
  await Promise.all(unique.map((userId) => createNotification({ ...payload, userId })));
}

/** Notify all ADMIN + SUPER_ADMIN users. */
export async function notifyAdmins(payload: Omit<CreateNotificationInput, "userId">) {
  try {
    const admins = await prisma.user.findMany({
      where: {
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] },
        isActive: true,
      },
      select: { id: true },
    });
    await notifyUsers(
      admins.map((a) => a.id),
      payload
    );
  } catch (err) {
    console.error("[NOTIFY_ADMINS]", err);
  }
}

/**
 * Collapse identical logical alerts for display (legacy rows without eventKey).
 * Keeps the newest card per eventKey, or per title+link when eventKey is missing.
 */
export function collapseDuplicateNotifications<
  T extends {
    id: string;
    title: string;
    link: string | null;
    eventKey?: string | null;
    createdAt: Date | string;
    isRead: boolean;
  },
>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key =
      item.eventKey && item.eventKey.length > 0
        ? `ek:${item.eventKey}`
        : `tl:${item.title}::${item.link ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/**
 * Drop alerts that clearly belong to another portal (defense in depth).
 * Notifications are already stored per userId — this only filters cross-link leaks.
 */
export function filterNotificationsForRole<
  T extends { link: string | null },
>(items: T[], role?: string | null): T[] {
  if (!role) return items;

  return items.filter((item) => {
    const link = item.link ?? "";
    if (!link) return true;

    if (role === UserRole.CLIENT) {
      if (link.startsWith("/construction")) return false;
      if (link.startsWith("/dashboard") || link === "/projects" || link.startsWith("/projects/")) {
        return false;
      }
      return true;
    }

    if (role === UserRole.CONTRACTOR) {
      if (link.startsWith("/customer")) return false;
      return true;
    }

    // Staff / admin: keep all of their own user-scoped alerts
    return true;
  });
}
