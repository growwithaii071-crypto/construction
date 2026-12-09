"use server";

import { hash } from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { UserRole } from "@/generated/prisma";
import { notifyAdmins } from "@/lib/notifications";
import {
  checkRateLimit,
  getClientIp,
  rateLimitMessage,
  RATE_LIMITS,
} from "@/lib/rate-limit";
import { ukPostcodeSchema } from "@/lib/uk-postcode";
import { createAndSendSignupOtp, verifySignupOtp } from "@/lib/signup-otp";
import { sendWelcomeEmail } from "@/lib/email";

const ContractorRegisterSchema = z
  .object({
    name: z.string().min(2),
    companyName: z.string().min(2),
    email: z.string().trim().email().transform((v) => v.toLowerCase()),
    phone: z.string().min(10),
    postcode: ukPostcodeSchema,
    specialization: z.array(z.string()).min(1, "Select at least one specialization"),
    licenseNumber: z.string().optional(),
    password: z
      .string()
      .min(8)
      .regex(/[A-Z]/)
      .regex(/[a-z]/)
      .regex(/[0-9]/)
      .regex(/[^A-Za-z0-9]/),
    confirmPassword: z.string().min(1),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

interface ActionResult {
  success: boolean;
  message: string;
  data?: { email: string; step?: "otp" };
}

/** Step 1 — validate trader form, send OTP. Account NOT created yet. */
export async function contractorRegisterAction(formData: unknown): Promise<ActionResult> {
  const parsed = ContractorRegisterSchema.safeParse(formData);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
    return { success: false, message: firstError };
  }

  const {
    name,
    companyName,
    email,
    phone,
    postcode,
    specialization,
    licenseNumber,
    password,
  } = parsed.data;

  const ip = await getClientIp();
  const limited = checkRateLimit(
    `register:ip:${ip}`,
    RATE_LIMITS.registerIp.limit,
    RATE_LIMITS.registerIp.windowMs
  );
  if (!limited.ok) {
    return { success: false, message: rateLimitMessage(limited.retryAfterSec) };
  }
  const otpIp = checkRateLimit(
    `signup-otp:ip:${ip}`,
    RATE_LIMITS.signupOtpIp.limit,
    RATE_LIMITS.signupOtpIp.windowMs
  );
  if (!otpIp.ok) {
    return { success: false, message: rateLimitMessage(otpIp.retryAfterSec) };
  }
  const otpEmail = checkRateLimit(
    `signup-otp:email:${email}`,
    RATE_LIMITS.signupOtpEmail.limit,
    RATE_LIMITS.signupOtpEmail.windowMs
  );
  if (!otpEmail.ok) {
    return { success: false, message: rateLimitMessage(otpEmail.retryAfterSec) };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return {
        success: false,
        message:
          "This email is already registered. Please sign in — you cannot use the same Gmail/email again.",
      };
    }

    const passwordHash = await hash(password, 12);
    await createAndSendSignupOtp(email, {
      role: "CONTRACTOR",
      name,
      companyName,
      email,
      passwordHash,
      phone,
      postcode,
      specialization,
      licenseNumber,
    });

    return {
      success: true,
      message: "OTP sent to your email. Enter the 6-digit code to create your trader account.",
      data: { email, step: "otp" },
    };
  } catch (error) {
    console.error("[CONTRACTOR_REGISTER]", error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Could not send OTP. Please try again.",
    };
  }
}

const ConfirmSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
});

/** Step 2 — verify OTP, then create trader account. */
export async function confirmContractorRegisterOtpAction(
  formData: unknown
): Promise<ActionResult> {
  const parsed = ConfirmSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid OTP",
    };
  }

  const { email, otp } = parsed.data;

  try {
    const verified = await verifySignupOtp(email, otp);
    if (!verified.ok) {
      return { success: false, message: verified.message };
    }

    const payload = verified.payload;
    if (payload.role !== "CONTRACTOR") {
      return { success: false, message: "Invalid signup session. Start again." };
    }

    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existing) {
      return {
        success: false,
        message: "This email is already registered. Please sign in.",
      };
    }

    const displayName = `${payload.name} — ${payload.companyName}`;
    await prisma.user.create({
      data: {
        name: displayName,
        email: payload.email,
        password: payload.passwordHash,
        phone: payload.phone,
        postcode: payload.postcode,
        role: UserRole.CONTRACTOR,
        isActive: true,
        emailVerified: new Date(),
        quoteCredits: 3,
        avatar: JSON.stringify({
          companyName: payload.companyName,
          specialization: payload.specialization,
          licenseNumber: payload.licenseNumber,
        }),
      },
    });

    void sendWelcomeEmail(payload.name, payload.email).catch(() => {});

    void notifyAdmins({
      title: "New trader registered",
      message: `${displayName} (${payload.email}) joined as a trader (OTP verified).`,
      type: "SUCCESS",
      link: "/contractors",
    });

    return {
      success: true,
      message: "Email verified! Trader account created. You can sign in now.",
      data: { email: payload.email },
    };
  } catch (error) {
    console.error("[CONFIRM_CONTRACTOR_OTP]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

export async function resendContractorRegisterOtpAction(
  emailRaw: string
): Promise<ActionResult> {
  const email = emailRaw.trim().toLowerCase();
  if (!email) return { success: false, message: "Email is required." };

  const ip = await getClientIp();
  const otpIp = checkRateLimit(
    `signup-otp:ip:${ip}`,
    RATE_LIMITS.signupOtpIp.limit,
    RATE_LIMITS.signupOtpIp.windowMs
  );
  if (!otpIp.ok) {
    return { success: false, message: rateLimitMessage(otpIp.retryAfterSec) };
  }
  const otpEmail = checkRateLimit(
    `signup-otp:email:${email}`,
    RATE_LIMITS.signupOtpEmail.limit,
    RATE_LIMITS.signupOtpEmail.windowMs
  );
  if (!otpEmail.ok) {
    return { success: false, message: rateLimitMessage(otpEmail.retryAfterSec) };
  }

  try {
    const pending = await prisma.signupOtp.findFirst({
      where: { email },
      orderBy: { createdAt: "desc" },
    });
    if (!pending) {
      return {
        success: false,
        message: "No pending signup found. Please fill the form again.",
      };
    }
    const payload = pending.payload as Extract<
      import("@/lib/signup-otp").SignupPayload,
      { role: "CONTRACTOR" }
    >;
    if (payload.role !== "CONTRACTOR") {
      return { success: false, message: "Invalid signup session." };
    }
    await createAndSendSignupOtp(email, payload);
    return {
      success: true,
      message: "A new OTP has been sent to your email.",
      data: { email, step: "otp" },
    };
  } catch (error) {
    console.error("[RESEND_CONTRACTOR_OTP]", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Could not resend OTP.",
    };
  }
}
