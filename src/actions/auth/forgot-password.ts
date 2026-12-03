"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { ForgotPasswordSchema } from "@/schemas/auth";
import { generatePasswordResetToken } from "@/lib/tokens";
import {
  createAndSendPasswordResetOtp,
  verifyPasswordResetOtp,
} from "@/lib/password-reset-otp";
import {
  checkRateLimit,
  getClientIp,
  rateLimitMessage,
  RATE_LIMITS,
} from "@/lib/rate-limit";

interface ActionResult {
  success: boolean;
  message: string;
  data?: { email: string; step?: "otp" | "password"; resetToken?: string };
}

/** Step 1 — send OTP to email (no email enumeration). */
export async function forgotPasswordAction(formData: unknown): Promise<ActionResult> {
  const parsed = ForgotPasswordSchema.safeParse(formData);

  if (!parsed.success) {
    return { success: false, message: "Please enter a valid email address." };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const ip = await getClientIp();

  const ipLimit = checkRateLimit(
    `forgot:ip:${ip}`,
    RATE_LIMITS.forgotIp.limit,
    RATE_LIMITS.forgotIp.windowMs
  );
  if (!ipLimit.ok) {
    return { success: false, message: rateLimitMessage(ipLimit.retryAfterSec) };
  }
  const emailLimit = checkRateLimit(
    `forgot:email:${email}`,
    RATE_LIMITS.forgotEmail.limit,
    RATE_LIMITS.forgotEmail.windowMs
  );
  if (!emailLimit.ok) {
    return { success: false, message: rateLimitMessage(emailLimit.retryAfterSec) };
  }
  const otpIp = checkRateLimit(
    `signup-otp:ip:${ip}`,
    RATE_LIMITS.signupOtpIp.limit,
    RATE_LIMITS.signupOtpIp.windowMs
  );
  if (!otpIp.ok) {
    return { success: false, message: rateLimitMessage(otpIp.retryAfterSec) };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    // Always advance to OTP step. Only send if account exists.
    if (user) {
      try {
        await createAndSendPasswordResetOtp(email);
      } catch (err) {
        console.error("[FORGOT_PASSWORD] OTP send failed", err);
        return {
          success: false,
          message:
            err instanceof Error
              ? err.message
              : "Could not send OTP. Check SMTP settings.",
        };
      }
    }

    return {
      success: true,
      message: "If an account exists with this email, a 6-digit OTP has been sent.",
      data: { email, step: "otp" },
    };
  } catch (error) {
    console.error("[FORGOT_PASSWORD_ACTION]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

const ConfirmOtpSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
});

/** Step 2 — verify OTP, issue short-lived reset token for password form. */
export async function confirmForgotPasswordOtpAction(
  formData: unknown
): Promise<ActionResult> {
  const parsed = ConfirmOtpSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid OTP",
    };
  }

  const { email, otp } = parsed.data;

  try {
    const verified = await verifyPasswordResetOtp(email, otp);
    if (!verified.ok) {
      return { success: false, message: verified.message };
    }

    const user = await prisma.user.findUnique({ where: { email: verified.email } });
    if (!user) {
      return { success: false, message: "Incorrect OTP. Please try again." };
    }

    const resetToken = await generatePasswordResetToken(verified.email);

    return {
      success: true,
      message: "OTP verified. Set your new password.",
      data: {
        email: verified.email,
        step: "password",
        resetToken: resetToken.token,
      },
    };
  } catch (error) {
    console.error("[CONFIRM_FORGOT_OTP]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

export async function resendForgotPasswordOtpAction(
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
  const emailLimit = checkRateLimit(
    `forgot:email:${email}`,
    RATE_LIMITS.forgotEmail.limit,
    RATE_LIMITS.forgotEmail.windowMs
  );
  if (!emailLimit.ok) {
    return { success: false, message: rateLimitMessage(emailLimit.retryAfterSec) };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      await createAndSendPasswordResetOtp(email);
    }
    return {
      success: true,
      message: "If an account exists with this email, a new OTP has been sent.",
      data: { email, step: "otp" },
    };
  } catch (error) {
    console.error("[RESEND_FORGOT_OTP]", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Could not resend OTP.",
    };
  }
}
