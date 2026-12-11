import prisma from "@/lib/prisma";

export const DEFAULT_EMAIL_TEMPLATES = [
  {
    key: "welcome",
    name: "Welcome Email",
    description: "Sent after a user registers successfully",
    subject: "Welcome to {{appName}}, {{userName}}!",
    variables: ["userName", "userEmail", "appName", "loginUrl", "privacyUrl"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Welcome, {{userName}}!</h2>
      <p style="color:#555;line-height:1.6;">Your {{appName}} account is ready. Sign in to browse services, hire traders, or manage your business.</p>
      <div style="text-align:center;margin:32px 0;">
        <a href="{{loginUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Go to Login</a>
      </div>
      <p style="color:#666;font-size:13px;line-height:1.6;margin:24px 0 0;">
        Please read our
        <a href="{{privacyUrl}}" style="color:#ea580c;font-weight:600;">Privacy Notice</a>
        — it explains what data we hold, why, our legitimate interests, where we got it, and how you can object or ask for deletion.
      </p>
    `,
  },
  {
    key: "password_reset",
    name: "Password Reset",
    description: "Sent when a user requests a password reset",
    subject: "Reset your password — {{appName}}",
    variables: ["userName", "resetUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Reset Your Password</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, we received a request to reset your password. This link expires in <strong>1 hour</strong>.</p>
      <div style="text-align:center;margin:32px 0;">
        <a href="{{resetUrl}}" style="background:#1e3a5f;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Reset Password</a>
      </div>
      <p style="color:#c00;font-size:13px;">If you did not request this, ignore this email.</p>
    `,
  },
  {
    key: "service_request_created",
    name: "New Service Request (to Trader)",
    description: "Sent to trader when a client requests their service",
    subject: "New job request: {{serviceTitle}}",
    variables: ["contractorName", "clientName", "serviceTitle", "category", "location", "budget", "message", "requestsUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">New Service Request</h2>
      <p style="color:#555;line-height:1.6;">Hi {{contractorName}}, <strong>{{clientName}}</strong> requested your service <strong>{{serviceTitle}}</strong>.</p>
      <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Category</td><td style="padding:8px;border-bottom:1px solid #eee;">{{category}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Location</td><td style="padding:8px;border-bottom:1px solid #eee;">{{location}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Budget</td><td style="padding:8px;border-bottom:1px solid #eee;">{{budget}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Message</td><td style="padding:8px;border-bottom:1px solid #eee;">{{message}}</td></tr>
      </table>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{requestsUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View Request</a>
      </div>
    `,
  },
  {
    key: "service_request_accepted",
    name: "Request Accepted (to Client)",
    description: "Sent to client when a trader accepts their request",
    subject: "Your request was accepted — {{serviceTitle}}",
    variables: ["clientName", "contractorName", "serviceTitle", "messagesUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Request Accepted 🎉</h2>
      <p style="color:#555;line-height:1.6;">Hi {{clientName}}, <strong>{{contractorName}}</strong> accepted your request for <strong>{{serviceTitle}}</strong>. You can now message them.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{messagesUrl}}" style="background:#7c3aed;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Open Chat</a>
      </div>
    `,
  },
  {
    key: "service_request_rejected",
    name: "Request Rejected (to Client)",
    description: "Sent to client when a trader rejects their request",
    subject: "Update on your request — {{serviceTitle}}",
    variables: ["clientName", "contractorName", "serviceTitle", "servicesUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Request Update</h2>
      <p style="color:#555;line-height:1.6;">Hi {{clientName}}, unfortunately <strong>{{contractorName}}</strong> could not take your request for <strong>{{serviceTitle}}</strong>. You can browse other traders.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{servicesUrl}}" style="background:#7c3aed;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Browse Services</a>
      </div>
    `,
  },
  {
    key: "service_request_in_progress",
    name: "Work Started (to Client)",
    description: "Sent when a trader marks job as in progress",
    subject: "Work started — {{serviceTitle}}",
    variables: ["clientName", "contractorName", "serviceTitle", "messagesUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Work In Progress</h2>
      <p style="color:#555;line-height:1.6;">Hi {{clientName}}, <strong>{{contractorName}}</strong> has started work on <strong>{{serviceTitle}}</strong>.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{messagesUrl}}" style="background:#7c3aed;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Message Trader</a>
      </div>
    `,
  },
  {
    key: "service_request_completed",
    name: "Job Completed (to Client)",
    description: "Sent when a trader marks job as completed",
    subject: "Job completed — {{serviceTitle}}",
    variables: ["clientName", "contractorName", "serviceTitle", "requestsUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Job Completed ✓</h2>
      <p style="color:#555;line-height:1.6;">Hi {{clientName}}, <strong>{{contractorName}}</strong> marked <strong>{{serviceTitle}}</strong> as completed.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{requestsUrl}}" style="background:#16a34a;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View Request</a>
      </div>
    `,
  },
  {
    key: "new_message",
    name: "New Chat Message",
    description: "Sent when the other party sends a chat message",
    subject: "New message from {{senderName}} — {{serviceTitle}}",
    variables: ["recipientName", "senderName", "serviceTitle", "messagePreview", "messagesUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">New Message</h2>
      <p style="color:#555;line-height:1.6;">Hi {{recipientName}}, <strong>{{senderName}}</strong> sent you a message about <strong>{{serviceTitle}}</strong>:</p>
      <blockquote style="background:#f8f8f8;border-left:4px solid #ea580c;margin:16px 0;padding:12px 16px;color:#444;">{{messagePreview}}</blockquote>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{messagesUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Reply in Chat</a>
      </div>
    `,
  },
  {
    key: "marketplace_job_invitation",
    name: "New Job Invitation (to Trader)",
    description: "Sent to trader when a homeowner posts a job they are matched to",
    subject: "New job to quote: {{jobTitle}}",
    variables: [
      "userName",
      "jobTitle",
      "category",
      "location",
      "budget",
      "expiresHours",
      "actionUrl",
      "appName",
    ],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">New job invitation</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, you’ve been invited to quote on <strong>{{jobTitle}}</strong>.</p>
      <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Category</td><td style="padding:8px;border-bottom:1px solid #eee;">{{category}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Location</td><td style="padding:8px;border-bottom:1px solid #eee;">{{location}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Budget</td><td style="padding:8px;border-bottom:1px solid #eee;">{{budget}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Expires</td><td style="padding:8px;border-bottom:1px solid #eee;">in {{expiresHours}} hours</td></tr>
      </table>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View &amp; quote</a>
      </div>
    `,
  },
  {
    key: "marketplace_new_quote",
    name: "New Marketplace Quote",
    description: "Customer: trader submitted a quote",
    subject: "New quote on {{jobTitle}} — {{amount}}",
    variables: ["userName", "jobTitle", "amount", "traderName", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">New quote received</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, <strong>{{traderName}}</strong> quoted <strong>{{amount}}</strong> on <strong>{{jobTitle}}</strong>.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Review quote</a>
      </div>
    `,
  },
  {
    key: "marketplace_payment_success",
    name: "Marketplace Payment Success",
    description: "Customer & trader: job funded",
    subject: "Payment confirmed — {{jobTitle}}",
    variables: ["userName", "jobTitle", "amount", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Payment successful</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, payment for <strong>{{jobTitle}}</strong> ({{amount}}) is confirmed.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#16a34a;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View job</a>
      </div>
    `,
  },
  {
    key: "marketplace_job_started",
    name: "Marketplace Job Started",
    description: "Customer: trader started work",
    subject: "Work started — {{jobTitle}}",
    variables: ["userName", "jobTitle", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Work started</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, the trader started work on <strong>{{jobTitle}}</strong>.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#0B2A4A;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Track job</a>
      </div>
    `,
  },
  {
    key: "marketplace_job_completed",
    name: "Marketplace Job Completed",
    description: "Customer: confirm to release payout",
    subject: "Please confirm — {{jobTitle}}",
    variables: ["userName", "jobTitle", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Work marked complete</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, please confirm <strong>{{jobTitle}}</strong> to release payment (or raise a dispute if protected).</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Confirm or review</a>
      </div>
    `,
  },
  {
    key: "service_request_sent",
    name: "Request Sent Confirmation (to Customer)",
    description: "Sent to the customer right after they send a service request, with the request details",
    subject: "Request sent: {{serviceTitle}}",
    variables: ["userName", "serviceTitle", "traderName", "category", "location", "budget", "message", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Your request has been sent</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, your request for <strong>{{serviceTitle}}</strong> has been sent to <strong>{{traderName}}</strong>. They will reply in your messages.</p>
      <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Service</td><td style="padding:8px;border-bottom:1px solid #eee;">{{serviceTitle}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Trader</td><td style="padding:8px;border-bottom:1px solid #eee;">{{traderName}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Category</td><td style="padding:8px;border-bottom:1px solid #eee;">{{category}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Location</td><td style="padding:8px;border-bottom:1px solid #eee;">{{location}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Budget</td><td style="padding:8px;border-bottom:1px solid #eee;">{{budget}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Your message</td><td style="padding:8px;border-bottom:1px solid #eee;">{{message}}</td></tr>
      </table>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View my requests</a>
      </div>
    `,
  },
  {
    key: "marketplace_job_posted",
    name: "Job Posted Confirmation (to Homeowner)",
    description: "Sent to homeowner when they post a new job",
    subject: "Your job is live — {{jobTitle}}",
    variables: ["userName", "jobTitle", "category", "location", "invitedCount", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Your job has been posted</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, your job <strong>{{jobTitle}}</strong> is now live on {{appName}}.</p>
      <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Category</td><td style="padding:8px;border-bottom:1px solid #eee;">{{category}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Location</td><td style="padding:8px;border-bottom:1px solid #eee;">{{location}}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#888;">Traders invited</td><td style="padding:8px;border-bottom:1px solid #eee;">{{invitedCount}}</td></tr>
      </table>
      <p style="color:#555;line-height:1.6;">We’ll email you as soon as traders send quotes or updates.</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View your job</a>
      </div>
    `,
  },
  {
    key: "marketplace_quote_accepted",
    name: "Quote Accepted (to Trader)",
    description: "Sent to trader when a homeowner accepts their quote",
    subject: "Your quote was accepted — {{jobTitle}}",
    variables: ["userName", "jobTitle", "note", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Your quote was accepted!</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, the customer accepted your quote for <strong>{{jobTitle}}</strong>.</p>
      <p style="color:#555;line-height:1.6;">{{note}}</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#16a34a;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View job</a>
      </div>
    `,
  },
  {
    key: "marketplace_quote_changes_requested",
    name: "Quote Changes Requested (to Trader)",
    description: "Sent to trader when a homeowner asks to revise a quote",
    subject: "Quote revision requested — {{jobTitle}}",
    variables: ["userName", "jobTitle", "note", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Quote changes requested</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, the homeowner asked you to revise your quote for <strong>{{jobTitle}}</strong>:</p>
      <blockquote style="background:#fff7ed;border-left:4px solid #ea580c;margin:16px 0;padding:12px 16px;color:#444;">{{note}}</blockquote>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Update quote</a>
      </div>
    `,
  },
  {
    key: "marketplace_activity_update",
    name: "Marketplace Activity Update",
    description: "General notification email for job/quote/review updates",
    subject: "{{title}} — {{appName}}",
    variables: ["userName", "title", "message", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">{{title}}</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}},</p>
      <p style="color:#555;line-height:1.6;">{{message}}</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#0B2A4A;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Open on {{appName}}</a>
      </div>
    `,
  },
  {
    key: "marketplace_review_reminder",
    name: "Review Reminder (to Homeowner)",
    description: "Sent up to 3 times after job completion until homeowner submits a review",
    subject: "Leave a review for {{jobTitle}} (Reminder {{reminderNumber}} of 3)",
    variables: ["userName", "jobTitle", "reminderNumber", "message", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">How did your job go?</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}},</p>
      <p style="color:#555;line-height:1.6;">{{message}}</p>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">Leave a review</a>
      </div>
    `,
  },
  {
    key: "marketplace_dispute",
    name: "Marketplace Dispute",
    description: "Trader/admin: dispute raised",
    subject: "Dispute opened — {{jobTitle}}",
    variables: ["userName", "jobTitle", "reason", "actionUrl", "appName"],
    bodyHtml: `
      <h2 style="color:#1e3a5f;margin:0 0 16px;">Dispute opened</h2>
      <p style="color:#555;line-height:1.6;">Hi {{userName}}, a dispute was raised on <strong>{{jobTitle}}</strong>.</p>
      <blockquote style="background:#fff7ed;border-left:4px solid #ea580c;margin:16px 0;padding:12px 16px;color:#444;">{{reason}}</blockquote>
      <div style="text-align:center;margin:28px 0;">
        <a href="{{actionUrl}}" style="background:#0B2A4A;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;display:inline-block;">View details</a>
      </div>
    `,
  },
] as const;

export async function ensureDefaultEmailTemplates() {
  if (!prisma.emailTemplate) {
    throw new Error(
      "Prisma client is missing EmailTemplate. Run `npx prisma generate` and restart the dev server."
    );
  }

  for (const t of DEFAULT_EMAIL_TEMPLATES) {
    const isWelcome = t.key === "welcome";
    await prisma.emailTemplate.upsert({
      where: { key: t.key },
      create: {
        key: t.key,
        name: t.name,
        description: t.description,
        subject: t.subject,
        bodyHtml: t.bodyHtml.trim(),
        variables: [...t.variables],
        isActive: true,
      },
      // Keep welcome in sync so the first message always includes the privacy notice link
      update: isWelcome
        ? {
            bodyHtml: t.bodyHtml.trim(),
            variables: [...t.variables],
            description: t.description,
          }
        : {},
    });
  }
}
