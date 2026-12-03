"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";
import { UserRole } from "@/generated/prisma";
import { revalidatePath } from "next/cache";
import { sendTemplateEmail } from "@/lib/email";
import { getAppUrl } from "@/lib/app-url";
import { createNotification, notifyAdmins } from "@/lib/notifications";

const RequestServiceSchema = z.object({
  serviceId: z.string().min(1),
  message: z.string().optional(),
  location: z.string().optional(),
  budget: z.coerce
    .number({ message: "Budget is required." })
    .min(1, "Enter your budget in £ (minimum £1)."),
});

export async function requestServiceAction(formData: unknown) {
  const session = await requireAuth([UserRole.CLIENT]);

  const parsed = RequestServiceSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const openStatuses = ["PENDING", "ACCEPTED", "IN_PROGRESS"] as const;
    const openCount = await prisma.serviceRequest.count({
      where: {
        clientId: session.user.id,
        status: { in: [...openStatuses] },
      },
    });
    if (openCount >= 3) {
      return {
        success: false,
        message:
          "You already have 3 open requests. Complete or cancel one before sending another.",
      };
    }

    const existing = await prisma.serviceRequest.findFirst({
      where: {
        serviceId: parsed.data.serviceId,
        clientId: session.user.id,
        status: { in: [...openStatuses] },
      },
    });
    if (existing) {
      return { success: false, message: "You have already requested this service." };
    }

    const service = await prisma.service.findUnique({
      where: { id: parsed.data.serviceId },
      include: {
        contractor: { select: { id: true, name: true, email: true } },
      },
    });

    if (!service || !service.isActive) {
      return { success: false, message: "Service not found or inactive." };
    }

    await prisma.serviceRequest.create({
      data: {
        serviceId: parsed.data.serviceId,
        clientId: session.user.id,
        message: parsed.data.message,
        location: parsed.data.location,
        budget: parsed.data.budget,
      },
    });

    const clientName = session.user.name ?? "Client";
    void sendTemplateEmail("service_request_created", service.contractor.email, {
      contractorName: service.contractor.name,
      clientName,
      serviceTitle: service.title,
      category: service.category ?? "—",
      location: parsed.data.location || "—",
      budget: parsed.data.budget != null ? `£${parsed.data.budget}` : "—",
      message: parsed.data.message || "—",
      requestsUrl: `${getAppUrl()}/construction/requests`,
    }).catch(() => {});

    void createNotification({
      userId: service.contractor.id,
      title: "New service request",
      message: `${clientName} requested “${service.title}”.`,
      type: "INFO",
      link: "/construction/requests",
    });

    void notifyAdmins({
      title: "New marketplace request",
      message: `${clientName} requested “${service.title}” from ${service.contractor.name}.`,
      type: "INFO",
      link: "/projects",
    });

    revalidatePath("/customer/services");
    return { success: true, message: "Request sent to trader!" };
  } catch (error) {
    console.error("[REQUEST_SERVICE]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}
