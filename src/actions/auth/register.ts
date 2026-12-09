"use server";

import { hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { RegisterSchema } from "@/schemas/auth";
import { UserRole } from "@/generated/prisma";
import { notifyAdmins } from "@/lib/notifications";
import {
  checkRateLimit,
  getClientIp,
  rateLimitMessage,
  RATE_LIMITS,
} from "@/lib/rate-limit";
import { createAndSendSignupOtp, verifySignupOtp } from "@/lib/signup-otp";
import { sendWelcomeEmail } from "@/lib/email";
import { z } from "zod";

interface ActionResult {
  success: boolean;
  message: string;
  data?: { email: string; step?: "otp" };
}

/** Step 1 — validate form, send OTP. Account is NOT created yet. */
export async function registerAction(formData: unknown): Promise<ActionResult> {
  const parsed = RegisterSchema.safeParse(formData);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
    return { success: false, message: firstError };
  }

  const { name, email, password, phone, postcode } = parsed.data;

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
      role: "CLIENT",
      name,
      email,
      passwordHash,
      phone: phone ?? null,
      postcode,
    });

    return {
      success: true,
      message: "OTP sent to your email. Enter the 6-digit code to create your account.",
      data: { email, step: "otp" },
    };
  } catch (error) {
    console.error("[REGISTER_ACTION]", error);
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

/** Step 2 — verify OTP, then create the account. */
export async function confirmRegisterOtpAction(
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
    if (payload.role !== "CLIENT") {
      return { success: false, message: "Invalid signup session. Start again." };
    }

    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existing) {
      return {
        success: false,
        message: "This email is already registered. Please sign in.",
      };
    }

    await prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email,
        password: payload.passwordHash,
        phone: payload.phone,
        postcode: payload.postcode,
        role: UserRole.CLIENT,
        isActive: true,
        emailVerified: new Date(),
      },
    });

    void sendWelcomeEmail(payload.name, payload.email).catch(() => {});

    void notifyAdmins({
      title: "New client registered",
      message: `${payload.name} (${payload.email}) joined as a client (OTP verified).`,
      type: "SUCCESS",
      link: "/clients",
    });

    return {
      success: true,
      message: "Email verified! Account created. You can sign in now.",
      data: { email: payload.email },
    };
  } catch (error) {
    console.error("[CONFIRM_REGISTER_OTP]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

/** Resend OTP for an in-progress client signup (reuses latest payload). */
export async function resendRegisterOtpAction(emailRaw: string): Promise<ActionResult> {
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

    const payload = pending.payload as {
      role: "CLIENT";
      name: string;
      email: string;
      passwordHash: string;
      phone: string | null;
      postcode: string;
    };
    if (payload.role !== "CLIENT") {
      return { success: false, message: "Invalid signup session." };
    }

    await createAndSendSignupOtp(email, payload);
    return {
      success: true,
      message: "A new OTP has been sent to your email.",
      data: { email, step: "otp" },
    };
  } catch (error) {
    console.error("[RESEND_REGISTER_OTP]", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Could not resend OTP.",
    };
  }
}
