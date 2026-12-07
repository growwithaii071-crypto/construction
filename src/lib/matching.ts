import prisma from "@/lib/prisma";
import { InvitationStatus, MarketplaceJobStatus, UserRole } from "@/generated/prisma";
import { getPricingConfig } from "@/lib/pricing";
import { notifyUserWithEmail } from "@/lib/marketplace-notify";
import { computeVerified } from "@/lib/stripe";
import { postcodesMatch } from "@/lib/uk-postcode";
import { formatMoney } from "@/lib/money";

export type MatchCandidate = {
  traderId: string;
  name: string;
  score: number;
  verified: boolean;
  categoryMatch: boolean;
  /** How many invites this trader got recently in this category (lower = next in cycle) */
  categoryInviteCount: number;
  lastCategoryInviteAt: Date | null;
};

function categoryTokens(category: string): string[] {
  return category
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
}

function categoriesAlign(jobCategory: string, serviceCategory: string, serviceTitle: string): {
  hard: boolean;
  soft: boolean;
} {
  const job = jobCategory.trim().toLowerCase();
  const svc = serviceCategory.trim().toLowerCase();
  const title = serviceTitle.trim().toLowerCase();
  const hard = svc === job;
  if (hard) return { hard: true, soft: true };

  const tokens = categoryTokens(jobCategory);
  const soft = tokens.some(
    (t) => svc.includes(t) || title.includes(t) || job.includes(svc.split(" ")[0] ?? "")
  );
  return { hard: false, soft };
}

/**
 * Rank traders for a job with round-robin fairness by trade.
 *
 * Cycle rule: for the same category (e.g. Plumbing), the next job prefers traders
 * who have NOT been invited recently for that category. After everyone has had a turn,
 * it wraps back to the earliest-invited traders.
 */
export async function findMatchingTraders(opts: {
  category: string;
  location?: string | null;
  excludeTraderIds?: string[];
  limit: number;
}): Promise<MatchCandidate[]> {
  const exclude = new Set(opts.excludeTraderIds ?? []);
  const category = opts.category.trim();
  const location = opts.location?.trim() ?? "";
  const categoryLower = category.toLowerCase();

  // Look back far enough that a full rotation of traders can complete before recycling
  const rotationWindowStart = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  const contractors = await prisma.user.findMany({
    where: {
      role: UserRole.CONTRACTOR,
      isActive: true,
      id: exclude.size ? { notIn: [...exclude] } : undefined,
    },
    select: {
      id: true,
      name: true,
      postcode: true,
      stripeOnboardingDone: true,
      stripePayoutsEnabled: true,
      feePaymentMethodId: true,
      contractorServices: {
        where: { isActive: true },
        select: {
          category: true,
          description: true,
          title: true,
          _count: { select: { requests: true } },
        },
      },
      jobInvitations: {
        where: { sentAt: { gte: rotationWindowStart } },
        select: {
          id: true,
          sentAt: true,
          job: { select: { category: true } },
        },
        orderBy: { sentAt: "desc" },
      },
    },
  });

  const ranked: MatchCandidate[] = [];

  for (const c of contractors) {
    if (c.contractorServices.length === 0) continue;

    let hardMatch = false;
    let softMatch = false;
    for (const s of c.contractorServices) {
      const align = categoriesAlign(category, s.category, s.title);
      if (align.hard) hardMatch = true;
      if (align.soft) softMatch = true;
    }
    const categoryMatch = hardMatch || softMatch;
    if (!categoryMatch) continue;

    const verified = computeVerified({
      onboardingDone: c.stripeOnboardingDone,
      payoutsEnabled: c.stripePayoutsEnabled,
      feePaymentMethodId: c.feePaymentMethodId,
    });

    const categoryInvites = c.jobInvitations.filter((inv) => {
      const jobCat = inv.job.category.trim().toLowerCase();
      if (jobCat === categoryLower) return true;
      // Soft category rotation: same trade family shares the cycle
      const tokens = categoryTokens(category);
      return tokens.some((t) => jobCat.includes(t));
    });
    const categoryInviteCount = categoryInvites.length;
    const lastCategoryInviteAt = categoryInvites[0]?.sentAt ?? null;

    const requestVolume = c.contractorServices.reduce((n, s) => n + s._count.requests, 0);

    let locationBoost = 0;
    if (location) {
      if (c.postcode && postcodesMatch(c.postcode, location)) {
        locationBoost = 25;
      } else {
        const hay = c.contractorServices
          .map((s) => `${s.title} ${s.description} ${s.category}`)
          .join(" ")
          .toLowerCase();
        if (hay.includes(location.toLowerCase())) locationBoost = 8;
      }
    }

    // Quality score (secondary to rotation)
    let score = 0;
    if (verified) score += 100;
    if (hardMatch) score += 40;
    else if (softMatch) score += 15;
    score += Math.min(requestVolume, 30);
    score += locationBoost;

    ranked.push({
      traderId: c.id,
      name: c.name,
      score,
      verified,
      categoryMatch: true,
      categoryInviteCount,
      lastCategoryInviteAt,
    });
  }

  /**
   * Round-robin sort:
   * 1) Fewest category invites first (never invited → first)
   * 2) Oldest last invite first (so after a full cycle, earlier batch returns)
   * 3) Higher quality score
   * 4) Verified preferred when still tied
   */
  ranked.sort((a, b) => {
    if (a.categoryInviteCount !== b.categoryInviteCount) {
      return a.categoryInviteCount - b.categoryInviteCount;
    }
    const aTime = a.lastCategoryInviteAt?.getTime() ?? 0;
    const bTime = b.lastCategoryInviteAt?.getTime() ?? 0;
    if (aTime !== bTime) return aTime - bTime;
    if (b.score !== a.score) return b.score - a.score;
    if (a.verified !== b.verified) return a.verified ? -1 : 1;
    return 0;
  });

  return ranked.slice(0, opts.limit);
}

function addHours(date: Date, hours: number) {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

/** Create invitations for a job (initial match). */
export async function inviteTradersToJob(
  jobId: string,
  opts?: { maxToCreate?: number }
) {
  const config = await getPricingConfig();
  const job = await prisma.marketplaceJob.findUnique({ where: { id: jobId } });
  if (!job || job.status === MarketplaceJobStatus.CANCELLED) {
    return { invited: 0 as const, traders: [] as string[] };
  }

  const existing = await prisma.jobInvitation.findMany({
    where: { jobId },
    select: { traderId: true, status: true },
  });
  const exclude = existing.map((e) => e.traderId);

  // Occupied slots = still in play (waiting or quoted). Declined/expired can be replaced.
  // QUOTED must NOT free a slot — that was allowing 6+ traders to quote.
  const occupied = existing.filter(
    (e) =>
      e.status === InvitationStatus.SENT ||
      e.status === InvitationStatus.VIEWED ||
      e.status === InvitationStatus.QUOTED
  ).length;
  const slotsLeft = Math.max(0, config.matchingInviteCount - occupied);
  if (slotsLeft === 0) return { invited: 0 as const, traders: [] as string[] };

  let need = slotsLeft;
  if (opts?.maxToCreate != null) {
    need = Math.min(need, Math.max(0, opts.maxToCreate));
  }
  if (need === 0) return { invited: 0 as const, traders: [] as string[] };

  const candidates = await findMatchingTraders({
    category: job.category,
    location: job.location,
    excludeTraderIds: exclude,
    limit: need,
  });

  const now = new Date();
  const expiresAt = addHours(now, config.invitationExpiryHours);
  const maxRank = existing.length;

  const created: string[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i]!;
    const inv = await prisma.jobInvitation.create({
      data: {
        jobId,
        traderId: c.traderId,
        status: InvitationStatus.SENT,
        rank: maxRank + i + 1,
        sentAt: now,
        expiresAt,
      },
    });
    created.push(c.traderId);

    const budgetLabel =
      job.budgetMin != null || job.budgetMax != null
        ? `${job.budgetMin != null ? formatMoney(job.budgetMin) : "—"} – ${
            job.budgetMax != null ? formatMoney(job.budgetMax) : "—"
          }`
        : "Not specified";

    void notifyUserWithEmail({
      userId: c.traderId,
      title: "New job invitation",
      message: `You’ve been invited to quote on “${job.title}” (${job.category}). Expires in ${config.invitationExpiryHours}h.`,
      type: "INFO",
      link: `/construction/invitations/${inv.id}`,
      emailKey: "marketplace_job_invitation",
      emailVars: {
        jobTitle: job.title,
        category: job.category,
        location: job.location?.trim() || "UK",
        budget: budgetLabel,
        expiresHours: String(config.invitationExpiryHours),
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      entity: "marketplace_job",
      entityId: jobId,
      action: "invitations_sent",
      after: { traderIds: created, count: created.length, cycle: true },
    },
  });

  return { invited: created.length, traders: created };
}

/**
 * Expire stale invitations and top up to matchingInviteCount (reassignments).
 * Call on job views / invitation actions / cron.
 */
export async function maintainLiveInvitations(jobId: string) {
  const config = await getPricingConfig();
  const job = await prisma.marketplaceJob.findUnique({ where: { id: jobId } });
  if (
    !job ||
    (job.status !== MarketplaceJobStatus.OPEN &&
      job.status !== MarketplaceJobStatus.QUOTES_RECEIVED)
  ) {
    return { expired: 0, invited: 0 };
  }

  const now = new Date();
  const expiredResult = await prisma.jobInvitation.updateMany({
    where: {
      jobId,
      status: { in: [InvitationStatus.SENT, InvitationStatus.VIEWED] },
      expiresAt: { lt: now },
    },
    data: { status: InvitationStatus.EXPIRED },
  });

  const allInvites = await prisma.jobInvitation.findMany({
    where: { jobId },
    select: { status: true },
  });

  const occupied = allInvites.filter(
    (i) =>
      i.status === InvitationStatus.SENT ||
      i.status === InvitationStatus.VIEWED ||
      i.status === InvitationStatus.QUOTED
  ).length;

  if (occupied >= config.matchingInviteCount) {
    return { expired: expiredResult.count, invited: 0 };
  }

  const reassigned = allInvites.filter((i) =>
    [InvitationStatus.DECLINED, InvitationStatus.EXPIRED].includes(
      i.status as typeof InvitationStatus.DECLINED
    )
  ).length;

  if (reassigned >= config.maxReassignments) {
    return { expired: expiredResult.count, invited: 0 };
  }

  const slotsLeft = config.matchingInviteCount - occupied;
  let invited = 0;
  if (slotsLeft > 0) {
    const room = Math.min(slotsLeft, config.maxReassignments - reassigned);
    if (room > 0) {
      const res = await inviteTradersToJob(jobId, { maxToCreate: room });
      invited = res.invited;
    }
  }

  return { expired: expiredResult.count, invited };
}

/** Pure helper for tests — sorts candidates into round-robin order. */
export function sortTradersForCycle<
  T extends {
    categoryInviteCount: number;
    lastCategoryInviteAt: Date | null;
    score: number;
    verified: boolean;
  },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.categoryInviteCount !== b.categoryInviteCount) {
      return a.categoryInviteCount - b.categoryInviteCount;
    }
    const aTime = a.lastCategoryInviteAt?.getTime() ?? 0;
    const bTime = b.lastCategoryInviteAt?.getTime() ?? 0;
    if (aTime !== bTime) return aTime - bTime;
    if (b.score !== a.score) return b.score - a.score;
    if (a.verified !== b.verified) return a.verified ? -1 : 1;
    return 0;
  });
}
