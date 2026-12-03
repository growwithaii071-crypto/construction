"use server";

import { hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { RegisterSchema } from "@/schemas/auth";
import { UserRole } from "@/generated/prisma";
import { sendVerificationEmail } from "@/lib/email";
import { generateEmailVerificationToken } from "@/lib/tokens";
import { notifyAdmins } from "@/lib/notifications";
import {
  checkRateLimit,
  getClientIp,
  rateLimitMessage,
  RATE_LIMITS,
} from "@/lib/rate-limit";

interface ActionResult {
  success: boolean;
  message: string;
  data?: { email: string };
}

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

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return {
        success: false,
        message:
          "This email is already registered. Please sign in — you cannot use the same Gmail/email again.",
      };
    }

    const hashedPassword = await hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone ?? null,
        postcode,
        role: UserRole.CLIENT,
        isActive: true,
        // Must verify via email link before login
        emailVerified: null,
      },
    });

    let emailSent = true;
    try {
      const verificationToken = await generateEmailVerificationToken(email);
      await sendVerificationEmail(email, verificationToken.token);
    } catch (err) {
      emailSent = false;
      console.error("[REGISTER_ACTION] verify email send failed", err);
    }

    void notifyAdmins({
      title: "New client registered",
      message: `${name} (${email}) joined as a client (pending email verification).`,
      type: "SUCCESS",
      link: "/clients",
    });

    return {
      success: true,
      message: emailSent
        ? "Account created! Check your email for a verification link before signing in."
        : "Account created, but we could not send the verification email. Open Verify Email and tap Resend, or ask admin to check SMTP settings.",
      data: { email },
    };
  } catch (error) {
    console.error("[REGISTER_ACTION]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}
