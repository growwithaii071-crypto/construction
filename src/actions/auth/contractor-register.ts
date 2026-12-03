"use server";

import { hash } from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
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
import { ukPostcodeSchema } from "@/lib/uk-postcode";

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

export async function contractorRegisterAction(formData: unknown) {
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

    const displayName = `${name} — ${companyName}`;

    await prisma.user.create({
      data: {
        name: displayName,
        email,
        password: hashedPassword,
        phone,
        postcode,
        role: UserRole.CONTRACTOR,
        isActive: true,
        // Must verify via email link before login
        emailVerified: null,
        // Starter credits so a new contractor can submit quotes (TC-008)
        quoteCredits: 3,
        // store extra info in avatar field temporarily as JSON string
        avatar: JSON.stringify({ companyName, specialization, licenseNumber }),
      },
    });

    let emailSent = true;
    try {
      const verificationToken = await generateEmailVerificationToken(email);
      await sendVerificationEmail(email, verificationToken.token);
    } catch (err) {
      emailSent = false;
      console.error("[CONTRACTOR_REGISTER] verify email send failed", err);
    }

    void notifyAdmins({
      title: "New trader registered",
      message: `${displayName} (${email}) joined as a trader (pending email verification).`,
      type: "SUCCESS",
      link: "/contractors",
    });

    return {
      success: true,
      message: emailSent
        ? "Company registered! Check your email for a verification link before signing in."
        : "Company registered, but we could not send the verification email. Open Verify Email and tap Resend, or ask admin to check SMTP settings.",
      data: { email },
    };
  } catch (error) {
    console.error("[CONTRACTOR_REGISTER]", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}
