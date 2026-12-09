import prisma from "@/lib/prisma";
import { MarketplaceJobStatus } from "@/generated/prisma";
import { createNotification } from "@/lib/notifications";
import { sendTemplateEmail } from "@/lib/email";
import { getAppUrl } from "@/lib/app-url";

/**
 * 3-step review reminder schedule after job completion:
 * - Reminder 1: immediately on completion (day 0)
 * - Reminder 2: 2 days after completion
 * - Reminder 3: 5 days after completion (final reminder)
 */
const REMINDER_DAYS: Record<1 | 2 | 3, number> = {
  1: 0,
  2: 2,
  3: 5,
};

export async function sendReviewReminderStep(
  jobId: string,
  step: 1 | 2 | 3
): Promise<boolean> {
  const job = await prisma.marketplaceJob.findUnique({
    where: { id: jobId },
    select: {
      id: true,
      title: true,
      clientId: true,
      status: true,
      review: { select: { id: true } },
      client: { select: { email: true, name: true } },
    },
  });

  if (!job || job.review) return false;
  if (
    job.status !== MarketplaceJobStatus.COMPLETED &&
    job.status !== MarketplaceJobStatus.PAID_OUT
  ) {
    return false;
  }

  const eventKey = `review_reminder:${job.id}:${step}`;
  const existing = await prisma.notification.findFirst({
    where: { userId: job.clientId, eventKey },
    select: { id: true },
  });
  if (existing) return false;

  const title =
    step === 1
      ? "Please review your completed job"
      : step === 2
        ? "Reminder: leave a review for your trader"
        : "Final reminder: share your review";

  const message =
    step === 1
      ? `“${job.title}” is complete — take 30 seconds to rate your trader.`
      : `You haven’t reviewed “${job.title}” yet. Your feedback helps other homeowners.`;

  const link = `/customer/jobs/${job.id}`;

  await createNotification({
    userId: job.clientId,
    title,
    message,
    type: "INFO",
    link,
    eventKey,
  });

  if (job.client.email) {
    const base = getAppUrl();
    await sendTemplateEmail("marketplace_review_reminder", job.client.email, {
      userName: job.client.name.split(" — ")[0] ?? job.client.name,
      jobTitle: job.title,
      reminderNumber: String(step),
      message,
      actionUrl: `${base}${link}`,
    }).catch((err) => console.error("[REVIEW_REMINDER_EMAIL]", err));
  }

  return true;
}

/**
 * Cron job: send up to 3 review reminders (email + in-app) for completed/paid-out
 * jobs that still do not have a review.
 */
export async function processReviewReminders(limit = 50) {
  const now = Date.now();
  const jobs = await prisma.marketplaceJob.findMany({
    where: {
      status: { in: [MarketplaceJobStatus.COMPLETED, MarketplaceJobStatus.PAID_OUT] },
      review: { is: null },
    },
    select: {
      id: true,
      completedAt: true,
      confirmedAt: true,
      updatedAt: true,
    },
    take: limit,
    orderBy: { updatedAt: "desc" },
  });

  let sent = 0;
  for (const job of jobs) {
    const doneAt = (job.completedAt ?? job.confirmedAt ?? job.updatedAt).getTime();
    const daysElapsed = (now - doneAt) / (1000 * 60 * 60 * 24);

    for (const step of [1, 2, 3] as const) {
      if (daysElapsed >= REMINDER_DAYS[step]) {
        const didSend = await sendReviewReminderStep(job.id, step);
        if (didSend) {
          sent += 1;
          break; // at most one reminder per cron run per job
        }
      }
    }
  }

  return { scanned: jobs.length, sent };
}
