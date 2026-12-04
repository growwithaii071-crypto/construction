"use server";

import { z } from "zod";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import prisma from "@/lib/prisma";
import { createAndSendLoginOtp } from "@/lib/login-otp";
import {
  checkRateLimit,
  getClientIp,
  rateLimitMessage,
  RATE_LIMITS,
} from "@/lib/rate-limit";

interface ActionResult {
  success: boolean;
  message: string;
  data?: { email: string; step?: "otp" };
  redirectTo?: string;
}

const EmailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .transform((v) => v.toLowerCase());

/** Step 1 — send login OTP only for existing active accounts. */
export async function requestLoginOtpAction(emailRaw: string): Promise<ActionResult> {
  const parsed = EmailSchema.safeParse(emailRaw);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid email" };
  }
  const email = parsed.data;
  const ip = await getClientIp();

  const ipLimit = checkRateLimit(
    `login:ip:${ip}`,
    RATE_LIMITS.loginIp.limit,
    RATE_LIMITS.loginIp.windowMs
  );
  if (!ipLimit.ok) {
    return { success: false, message: rateLimitMessage(ipLimit.retryAfterSec) };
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
    `login-otp:email:${email}`,
    RATE_LIMITS.signupOtpEmail.limit,
    RATE_LIMITS.signupOtpEmail.windowMs
  );
  if (!otpEmail.ok) {
    return { success: false, message: rateLimitMessage(otpEmail.retryAfterSec) };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return {
        success: false,
        message:
          "No account found with this email. Please register first as a Client or Trader.",
      };
    }
    if (!user.isActive) {
      return {
        success: false,
        message: "This account is inactive. Please contact support.",
      };
    }

    await createAndSendLoginOtp(email);
    return {
      success: true,
      message: "A 6-digit OTP has been sent to your email.",
      data: { email, step: "otp" },
    };
  } catch (error) {
    console.error("[REQUEST_LOGIN_OTP]", error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Could not send OTP. Check SMTP settings.",
    };
  }
}

const ConfirmSchema = z.object({
  email: EmailSchema,
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
});

/** Step 2 — verify OTP via NextAuth otp provider and create session. */
export async function confirmLoginOtpAction(
  formData: unknown,
  callbackUrl?: string
): Promise<ActionResult> {
  const parsed = ConfirmSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid OTP",
    };
  }

  const { email, otp } = parsed.data;
  const ip = await getClientIp();
  const limited = checkRateLimit(
    `login:${ip}:${email}`,
    RATE_LIMITS.loginEmail.limit,
    RATE_LIMITS.loginEmail.windowMs
  );
  if (!limited.ok) {
    return { success: false, message: rateLimitMessage(limited.retryAfterSec) };
  }

  try {
    await signIn("otp", {
      email,
      otp,
      redirect: false,
    });

    return {
      success: true,
      message: "Login successful!",
      redirectTo: callbackUrl ?? "/dashboard",
      data: { email },
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Incorrect or expired OTP. Please request a new code.",
      };
    }
    console.error("[CONFIRM_LOGIN_OTP]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

export async function resendLoginOtpAction(emailRaw: string): Promise<ActionResult> {
  return requestLoginOtpAction(emailRaw);
}
