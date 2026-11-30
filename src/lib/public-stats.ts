import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { UserRole } from "@/generated/prisma";

export type PublicMarketingStats = {
  contractors: number;
  customers: number;
  activeServices: number;
  reviewCount: number;
  avgRating: number | null;
  /** True when avgRating is backed by enough reviews to show publicly (PUB-002). */
  showAvgRating: boolean;
  featuredReview: {
    rating: number;
    comment: string;
    clientFirstName: string;
  } | null;
};

const MIN_REVIEWS_FOR_PUBLIC_AVG = 3;

function firstName(name: string | null | undefined) {
  const part = (name ?? "").split(" — ")[0]?.trim().split(/\s+/)[0];
  return part && part.length > 1 ? part : "Customer";
}

async function loadPublicMarketingStats(): Promise<PublicMarketingStats> {
  const [contractors, customers, activeServices, reviewAgg, featured] =
    await Promise.all([
      prisma.user.count({
        where: { role: UserRole.CONTRACTOR, isActive: true },
      }),
      prisma.user.count({
        where: { role: UserRole.CLIENT, isActive: true },
      }),
      prisma.service.count({ where: { isActive: true } }),
      prisma.jobReview.aggregate({
        _avg: { rating: true },
        _count: { _all: true },
      }),
      prisma.jobReview.findFirst({
        where: {
          rating: { gte: 4 },
          comment: { not: null },
        },
        orderBy: { createdAt: "desc" },
        select: {
          rating: true,
          comment: true,
          client: { select: { name: true } },
        },
      }),
    ]);

  const reviewCount = reviewAgg._count._all;
  const avg =
    reviewAgg._avg.rating != null
      ? Math.round(reviewAgg._avg.rating * 10) / 10
      : null;

  return {
    contractors,
    customers,
    activeServices,
    reviewCount,
    avgRating: avg,
    showAvgRating: reviewCount >= MIN_REVIEWS_FOR_PUBLIC_AVG && avg != null,
    featuredReview:
      featured?.comment && featured.comment.trim().length > 12
        ? {
            rating: featured.rating,
            comment: featured.comment.trim().slice(0, 280),
            clientFirstName: firstName(featured.client.name),
          }
        : null,
  };
}

/** Cached public marketing stats — never invent numbers (PUB-002). */
export const getPublicMarketingStats = unstable_cache(
  loadPublicMarketingStats,
  ["public-marketing-stats-v1"],
  { revalidate: 300 }
);

export function formatStatCount(n: number): string {
  if (n <= 0) return "0";
  if (n < 20) return String(n);
  if (n < 100) return `${Math.floor(n / 10) * 10}+`;
  if (n < 1000) return `${Math.floor(n / 50) * 50}+`;
  const k = n / 1000;
  return `${k >= 10 ? Math.floor(k) : Math.round(k * 10) / 10}k+`;
}
