import { randomInt } from "crypto";
import { compare, hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { sendPasswordResetOtpEmail } from "@/lib/email";

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function generateOtpCode(): string {
  return String(randomInt(100000, 999999));
}

export async function createAndSendPasswordResetOtp(email: string) {
  const normalized = email.trim().toLowerCase();
  const code = generateOtpCode();
  const codeHash = await hash(code, 10);
  const expires = new Date(Date.now() + OTP_TTL_MS);

  await prisma.passwordResetOtp.deleteMany({ where: { email: normalized } });
  await prisma.passwordResetOtp.create({
    data: { email: normalized, codeHash, attempts: 0, expires },
  });

  await sendPasswordResetOtpEmail(normalized, code);
  return { expires };
}

export async function verifyPasswordResetOtp(email: string, code: string) {
  const normalized = email.trim().toLowerCase();
  const row = await prisma.passwordResetOtp.findFirst({
    where: { email: normalized },
    orderBy: { createdAt: "desc" },
  });

  if (!row) {
    return { ok: false as const, message: "No OTP found. Please request a new code." };
  }
  if (row.expires < new Date()) {
    await prisma.passwordResetOtp.deleteMany({ where: { email: normalized } });
    return { ok: false as const, message: "OTP expired. Please request a new code." };
  }
  if (row.attempts >= MAX_ATTEMPTS) {
    await prisma.passwordResetOtp.deleteMany({ where: { email: normalized } });
    return {
      ok: false as const,
      message: "Too many wrong attempts. Please request a new code.",
    };
  }

  const match = await compare(code.trim(), row.codeHash);
  if (!match) {
    await prisma.passwordResetOtp.update({
      where: { id: row.id },
      data: { attempts: { increment: 1 } },
    });
    return { ok: false as const, message: "Incorrect OTP. Please try again." };
  }

  await prisma.passwordResetOtp.deleteMany({ where: { email: normalized } });
  return { ok: true as const, email: normalized };
}
