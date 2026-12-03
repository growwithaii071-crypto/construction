import { randomInt } from "crypto";
import { compare, hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { sendSignupOtpEmail } from "@/lib/email";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

export type SignupPayload =
  | {
      role: "CLIENT";
      name: string;
      email: string;
      passwordHash: string;
      phone: string | null;
      postcode: string;
    }
  | {
      role: "CONTRACTOR";
      name: string;
      companyName: string;
      email: string;
      passwordHash: string;
      phone: string;
      postcode: string;
      specialization: string[];
      licenseNumber?: string;
    };

export function generateOtpCode(): string {
  return String(randomInt(100000, 999999));
}

export async function createAndSendSignupOtp(email: string, payload: SignupPayload) {
  const normalized = email.trim().toLowerCase();
  const code = generateOtpCode();
  const codeHash = await hash(code, 10);
  const expires = new Date(Date.now() + OTP_TTL_MS);

  await prisma.signupOtp.deleteMany({ where: { email: normalized } });
  await prisma.signupOtp.create({
    data: {
      email: normalized,
      codeHash,
      payload,
      attempts: 0,
      expires,
    },
  });

  await sendSignupOtpEmail(normalized, code);
  return { expires };
}

export async function verifySignupOtp(email: string, code: string) {
  const normalized = email.trim().toLowerCase();
  const row = await prisma.signupOtp.findFirst({
    where: { email: normalized },
    orderBy: { createdAt: "desc" },
  });

  if (!row) {
    return { ok: false as const, message: "No OTP found. Please request a new code." };
  }
  if (row.expires < new Date()) {
    await prisma.signupOtp.deleteMany({ where: { email: normalized } });
    return { ok: false as const, message: "OTP expired. Please request a new code." };
  }
  if (row.attempts >= MAX_ATTEMPTS) {
    await prisma.signupOtp.deleteMany({ where: { email: normalized } });
    return {
      ok: false as const,
      message: "Too many wrong attempts. Please request a new code.",
    };
  }

  const match = await compare(code.trim(), row.codeHash);
  if (!match) {
    await prisma.signupOtp.update({
      where: { id: row.id },
      data: { attempts: { increment: 1 } },
    });
    return { ok: false as const, message: "Incorrect OTP. Please try again." };
  }

  const payload = row.payload as SignupPayload;
  await prisma.signupOtp.deleteMany({ where: { email: normalized } });
  return { ok: true as const, payload };
}
