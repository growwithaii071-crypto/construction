import prisma from "@/lib/prisma";
import {
  InvitationStatus,
  MarketplaceJobStatus,
  QuoteStatus,
  UserRole,
} from "@/generated/prisma";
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
  /** How many accepted (won) quotes this trader got recently in this category */
  categoryWonCount: number;
  lastCategoryInviteAt: Date | null;
};

function categoryTokens(category: string): string[] {
  return category
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
}

function categoriesAlign(
  jobCategory: string,
  serviceCategory: string,
  serviceTitle: string
): {
  hard: boolean;
  soft: boolean;
} {
  const job = jobCategory.trim().toLowerCase();
  const svc = serviceCategory.trim().toLowerCase();
  const title = serviceTitle.trim().toLowerCase();
  if (!job) return { hard: false, soft: false };

  const hard = svc.length > 0 && svc === job;
  if (hard) return { hard: true, soft: true };

  const jobTokens = categoryTokens(jobCategory);
  const svcTokens = categoryTokens(serviceCategory);
  const soft =
    jobTokens.some((t) => svc.includes(t) || title.includes(t)) ||
    svcTokens.some((t) => job.includes(t));
  return { hard: false, soft };
}

function parseSpecializations(avatar: string | null): string[] {
  if (!avatar || !avatar.startsWith("{")) return [];
  try {
    const parsed = JSON.parse(avatar) as { specialization?: unknown };
    if (Array.isArray(parsed.specialization)) {
      return parsed.specialization
        .filter((s): s is string => typeof s === "string")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (typeof parsed.specialization === "string" && parsed.specialization.trim()) {
      return parsed.specialization
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  } catch {
    /* ignore malformed avatar json */
  }
  return [];
}

/**
 * Pure helper for tests — sorts candidates into round-robin order:
 * 1) Fewest invites in this category (0 invites → first, so Job 1 gets 1-3, Job 2 gets 4-6, ...)
 * 2) Fewer won/accepted quotes in this category (traders whose quotes were NOT accepted get priority next cycle)
 * 3) Oldest last invite first (true wrap-around cycle)
 * 4) Higher quality score
 * 5) Verified preferred when tied
 */
export function sortTradersForCycle<
  T extends {
    categoryInviteCount: number;
    categoryWonCount?: number;
    lastCategoryInviteAt: Date | null;
    score: number;
    verified: boolean;
  },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.categoryInviteCount !== b.categoryInviteCount) {
      return a.categoryInviteCount - b.categoryInviteCount;
    }
    const aWon = a.categoryWonCount ?? 0;
    const bWon = b.categoryWonCount ?? 0;
    if (aWon !== bWon) {
      return aWon - bWon;
    }
    const aTime = a.lastCategoryInviteAt?.getTime() ?? 0;
    const bTime = b.lastCategoryInviteAt?.getTime() ?? 0;
    if (aTime !== bTime) return aTime - bTime;
    if (b.score !== a.score) return b.score - a.score;
    if (a.verified !== b.verified) return a.verified ? -1 : 1;
    return 0;
  });
}

/**
 * Rank traders for a job with round-robin fairness by trade.
 *
 * Cycle rule:
 * - Every active trader matching the trade (via Services OR registration specialization)
 *   is included in the rotation.
 * - Job 1 invites the first 3 traders; Job 2 invites the next 3 traders; etc.
 * - Once all traders have had a turn, it cycles back — prioritizing traders whose
 *   earlier quotes were NOT successful (not accepted) so everyone gets a fair chance.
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
      avatar: true,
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
          status: true,
          job: { select: { category: true } },
        },
        orderBy: { sentAt: "desc" },
      },
      quotes: {
        where: {
          status: QuoteStatus.ACCEPTED,
          createdAt: { gte: rotationWindowStart },
        },
        select: {
          id: true,
          job: { select: { category: true } },
        },
      },
    },
  });

  const jobTokens = categoryTokens(category);
  const matchesJobCategory = (cat: string) => {
    const c = cat.trim().toLowerCase();
    if (!c) return false;
    if (c === categoryLower) return true;
    return jobTokens.some((t) => c.includes(t));
  };

  const matched: MatchCandidate[] = [];
  const fallback: MatchCandidate[] = [];

  for (const c of contractors) {
    const specs = parseSpecializations(c.avatar);
    const hasServicesOrSpecs = c.contractorServices.length > 0 || specs.length > 0;

    let hardMatch = false;
    let softMatch = false;

    for (const s of c.contractorServices) {
      const align = categoriesAlign(category, s.category, s.title);
      if (align.hard) hardMatch = true;
      if (align.soft) softMatch = true;
    }
    for (const sp of specs) {
      const align = categoriesAlign(category, sp, "");
      if (align.hard) hardMatch = true;
      if (align.soft) softMatch = true;
    }

    const categoryMatch = hardMatch || softMatch;

    const verified = computeVerified({
      onboardingDone: c.stripeOnboardingDone,
      payoutsEnabled: c.stripePayoutsEnabled,
      feePaymentMethodId: c.feePaymentMethodId,
    });

    const categoryInvites = c.jobInvitations.filter((inv) =>
      matchesJobCategory(inv.job.category)
    );
    const categoryInviteCount = categoryInvites.length;
    const lastCategoryInviteAt = categoryInvites[0]?.sentAt ?? null;

    const categoryWonCount = c.quotes.filter((q) =>
      matchesJobCategory(q.job.category)
    ).length;

    const requestVolume = c.contractorServices.reduce(
      (n, s) => n + s._count.requests,
      0
    );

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

    // Quality score (tie-breaker after round-robin cycle)
    let score = 0;
    if (verified) score += 100;
    if (hardMatch) score += 40;
    else if (softMatch) score += 15;
    score += Math.min(requestVolume, 30);
    score += locationBoost;

    const candidate: MatchCandidate = {
      traderId: c.id,
      name: c.name,
      score,
      verified,
      categoryMatch,
      categoryInviteCount,
      categoryWonCount,
      lastCategoryInviteAt,
    };

    if (categoryMatch) {
      matched.push(candidate);
    } else if (hasServicesOrSpecs) {
      fallback.push(candidate);
    }
  }

  // Primary pool: category-aligned traders in round-robin cycle
  const primary = sortTradersForCycle(matched);
  if (primary.length >= opts.limit) {
    return primary.slice(0, opts.limit);
  }

  // If fewer than `limit` traders match the exact trade, backfill with other active traders
  // (also in round-robin order) so every job still reaches up to 3 traders when available.
  const secondary = sortTradersForCycle(fallback);
  return [...primary, ...secondary].slice(0, opts.limit);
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
