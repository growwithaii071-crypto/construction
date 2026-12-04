import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";
import { ensureDefaultEmailTemplates } from "@/lib/email-templates";
import { getAppUrl } from "@/lib/app-url";

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "HomeCreww";

type SendOptions = {
  to: string;
  subject: string;
  html: string;
};

function renderVars(template: string, vars: Record<string, string>) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? "");
}

function wrapBase(content: string) {
  const logoUrl = `${getAppUrl()}/images/homecreww-logo.jpg`;
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:#ffffff;padding:24px 40px;text-align:center;border-bottom:1px solid #eef2f7;">
            <img src="${logoUrl}" alt="${appName}" width="180" height="auto" style="display:inline-block;max-width:180px;height:auto;" />
          </td>
        </tr>
        <tr><td style="padding:36px 40px;">${content}</td></tr>
        <tr>
          <td style="background:#f8f8f8;padding:18px 40px;text-align:center;border-top:1px solid #e5e5e5;">
            <p style="color:#999;margin:0;font-size:12px;">© ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Reject demo/placeholder hosts that only cause DNS errors (e.g. smtp.example.com). */
export function isUsableSmtpHost(host: string | null | undefined): boolean {
  const h = (host ?? "").trim().toLowerCase();
  if (!h) return false;
  if (
    h === "smtp.example.com" ||
    h === "example.com" ||
    h.endsWith(".example.com") ||
    h.endsWith(".example.org") ||
    h === "localhost" ||
    h === "127.0.0.1"
  ) {
    return false;
  }
  return true;
}

async function getSmtpConfig() {
  const db = await prisma.smtpSettings
    .findFirst({ where: { isActive: true }, orderBy: { updatedAt: "desc" } })
    .catch(() => null);

  if (db?.host) {
    if (!isUsableSmtpHost(db.host)) {
      console.warn(
        `[EMAIL] Ignoring placeholder SMTP host "${db.host}". Update Admin → Settings → Email.`
      );
      // Soft-disable so OTP/login stop hitting a fake host
      await prisma.smtpSettings
        .update({ where: { id: db.id }, data: { isActive: false } })
        .catch(() => null);
    } else {
      return {
        host: db.host.trim(),
        port: db.port,
        secure: db.secure || db.port === 465,
        user: db.username,
        pass: db.password,
        from: db.fromName ? `${db.fromName} <${db.fromEmail}>` : db.fromEmail,
      };
    }
  }

  const envHost = process.env.EMAIL_SERVER_HOST?.trim() || "";
  if (!envHost || !isUsableSmtpHost(envHost)) return null;

  return {
    host: envHost,
    port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
    secure: Number(process.env.EMAIL_SERVER_PORT) === 465,
    user: process.env.EMAIL_SERVER_USER ?? "",
    pass: process.env.EMAIL_SERVER_PASSWORD ?? "",
    from: process.env.EMAIL_FROM ?? "noreply@buildpro.in",
  };
}

async function sendEmail({ to, subject, html }: SendOptions) {
  const smtp = await getSmtpConfig();

  if (!smtp) {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 [EMAIL — SMTP not configured]");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log("────────────────────────────────────");
    console.log(html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 400));
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    return { success: true, logged: true };
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
  });

  try {
    await transporter.sendMail({ from: smtp.from, to, subject, html });
    return { success: true };
  } catch (err) {
    console.error("[EMAIL] sendMail failed", err);
    return {
      success: false,
      message: err instanceof Error ? err.message : "Failed to send email",
    };
  }
}

/** Send using an admin-managed template key */
export async function sendTemplateEmail(
  templateKey: string,
  to: string,
  vars: Record<string, string>
) {
  try {
    await ensureDefaultEmailTemplates();

    const template = await prisma.emailTemplate.findUnique({ where: { key: templateKey } });
    if (!template || !template.isActive) {
      console.warn(`[EMAIL] Template "${templateKey}" missing or inactive`);
      return { success: false, message: "Template inactive" };
    }

    const base = getAppUrl();
    const merged = {
      appName,
      appUrl: base,
      loginUrl: `${base}/login`,
      servicesUrl: `${base}/services`,
      ...vars,
    };

    const subject = renderVars(template.subject, merged);
    const body = renderVars(template.bodyHtml, merged);

    return await sendEmail({
      to,
      subject,
      html: wrapBase(body),
    });
  } catch (err) {
    console.error(`[EMAIL] Failed to send ${templateKey} to ${to}`, err);
    return { success: false, message: "Send failed" };
  }
}

function assertOtpEmailSent(
  result: { success: boolean; message?: string; logged?: boolean },
  kind: string
) {
  if (!result.success) {
    const detail = result.message ?? "";
    if (/EBUSY|ENOTFOUND|getaddrinfo|example\.com/i.test(detail)) {
      throw new Error(
        `Failed to send ${kind} OTP: SMTP host is invalid or unreachable. Open Admin → Settings → Email and save a real host (e.g. smtp.gmail.com), not smtp.example.com.`
      );
    }
    throw new Error(
      detail
        ? `Failed to send ${kind} OTP: ${detail}`
        : `Failed to send ${kind} OTP email`
    );
  }
  if (result.logged) {
    throw new Error(
      "SMTP is not configured. Save a real mail server in Admin → Settings → Email (host like smtp.gmail.com), then try again."
    );
  }
}

export async function sendSignupOtpEmail(email: string, code: string) {
  const result = await sendEmail({
    to: email.trim().toLowerCase(),
    subject: `Your ${appName} verification code: ${code}`,
    html: wrapBase(`
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Verify your email</h2>
      <p style="color:#555;line-height:1.6;">
        Enter this 6-digit code to finish creating your account. It expires in
        <strong>10 minutes</strong>.
      </p>
      <div style="text-align:center;margin:28px 0;">
        <div style="display:inline-block;background:#F3F6FA;border:1px solid #e2e8f0;border-radius:12px;padding:16px 28px;font-size:32px;font-weight:800;letter-spacing:8px;color:#0B2A4A;">
          ${code}
        </div>
      </div>
      <p style="color:#999;font-size:12px;">If you did not request this, you can ignore this email.</p>
    `),
  });
  assertOtpEmailSent(result, "signup");
  return result;
}

export async function sendLoginOtpEmail(email: string, code: string) {
  const result = await sendEmail({
    to: email.trim().toLowerCase(),
    subject: `Your ${appName} login code: ${code}`,
    html: wrapBase(`
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Sign in to ${appName}</h2>
      <p style="color:#555;line-height:1.6;">
        Enter this 6-digit code to sign in. It expires in
        <strong>10 minutes</strong>.
      </p>
      <div style="text-align:center;margin:28px 0;">
        <div style="display:inline-block;background:#F3F6FA;border:1px solid #e2e8f0;border-radius:12px;padding:16px 28px;font-size:32px;font-weight:800;letter-spacing:8px;color:#0B2A4A;">
          ${code}
        </div>
      </div>
      <p style="color:#c00;font-size:13px;">If you did not request this, ignore this email.</p>
    `),
  });
  assertOtpEmailSent(result, "login");
  return result;
}

export async function sendVerificationEmail(email: string, token: string) {
  const verifyUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(token)}`;
  const result = await sendEmail({
    to: email.trim().toLowerCase(),
    subject: `Verify your email — ${appName}`,
    html: wrapBase(`
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Verify Your Email</h2>
      <p style="color:#555;line-height:1.6;">Click below to verify your account. Link expires in 24 hours.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="${verifyUrl}" style="background:#1e3a5f;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Verify Email</a>
      </div>
      <p style="color:#999;font-size:12px;word-break:break-all;">Or paste this link: ${verifyUrl}</p>
    `),
  });
  if (!result.success) {
    throw new Error("Failed to send verification email");
  }
  // SMTP missing → email only printed to server logs (not delivered)
  if ("logged" in result && result.logged) {
    throw new Error(
      "SMTP is not configured. Save email settings in Admin → Settings → Email."
    );
  }
  return result;
}

export async function sendPasswordResetEmail(email: string, token: string, userName = "there") {
  const resetUrl = `${getAppUrl()}/reset-password?token=${token}`;
  await sendTemplateEmail("password_reset", email, {
    userName,
    resetUrl,
  });
}

export async function sendPasswordResetOtpEmail(email: string, code: string) {
  const result = await sendEmail({
    to: email.trim().toLowerCase(),
    subject: `Your ${appName} password reset code: ${code}`,
    html: wrapBase(`
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Reset your password</h2>
      <p style="color:#555;line-height:1.6;">
        Enter this 6-digit code to reset your password. It expires in
        <strong>10 minutes</strong>.
      </p>
      <div style="text-align:center;margin:28px 0;">
        <div style="display:inline-block;background:#F3F6FA;border:1px solid #e2e8f0;border-radius:12px;padding:16px 28px;font-size:32px;font-weight:800;letter-spacing:8px;color:#0B2A4A;">
          ${code}
        </div>
      </div>
      <p style="color:#c00;font-size:13px;">If you did not request this, ignore this email.</p>
    `),
  });
  assertOtpEmailSent(result, "password reset");
  return result;
}

export async function sendWelcomeEmail(name: string, email: string) {
  await sendTemplateEmail("welcome", email, {
    userName: name,
    userEmail: email,
    loginUrl: `${getAppUrl()}/login`,
  });
}

export async function testSmtpConnection() {
  const smtp = await getSmtpConfig();
  if (!smtp) return { success: false, message: "No SMTP configured. Save settings first." };

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    });
    await transporter.verify();
    return { success: true, message: "SMTP connection successful!" };
  } catch (err) {
    console.error("[SMTP_TEST]", err);
    return {
      success: false,
      message: err instanceof Error ? err.message : "SMTP connection failed",
    };
  }
}

export { appName, getAppUrl };
/** @deprecated Use getAppUrl() — snapshot at import time may be wrong on Vercel. */
export const appUrl = getAppUrl();
