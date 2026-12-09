import prisma from "@/lib/prisma";
import { InvitationStatus, MarketplaceJobStatus } from "@/generated/prisma";

/**
 * Creates a MarketplaceJob + direct JobInvitation for a specific trader
 * so "Browse & Request Service" uses the exact same Quote → Accept → Start → Complete → Review
 * flow as "Post a Job".
 */
export async function createDirectJobForServiceRequest(params: {
  serviceRequestId: string;
  clientId: string;
  traderId: string;
  title: string;
  category: string;
  description?: string | null;
  location?: string | null;
  budget?: number | null;
}) {
  const job = await prisma.marketplaceJob.create({
    data: {
      clientId: params.clientId,
      title: params.title,
      category: params.category,
      description:
        params.description?.trim() || `Direct service request for ${params.title}`,
      location: params.location?.trim() || null,
      budgetMax: params.budget ?? null,
      status: MarketplaceJobStatus.OPEN,
    },
  });

  await prisma.jobInvitation.create({
    data: {
      jobId: job.id,
      traderId: params.traderId,
      status: InvitationStatus.SENT,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.serviceRequest.update({
    where: { id: params.serviceRequestId },
    data: { marketplaceJobId: job.id },
  });

  return job;
}
