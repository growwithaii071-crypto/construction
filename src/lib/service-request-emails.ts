import { notifyUserWithEmail } from "@/lib/marketplace-notify";
import { formatMoney } from "@/lib/money";

/**
 * Confirmation to the customer (in-app + email) after a service request is sent,
 * including the request details.
 */
export async function notifyClientServiceRequestSent(opts: {
  clientId: string;
  serviceTitle: string;
  traderName: string;
  category?: string | null;
  location?: string | null;
  budget?: number | null;
  message?: string | null;
}) {
  const traderShort = opts.traderName.split(" — ")[0] ?? opts.traderName;

  await notifyUserWithEmail({
    userId: opts.clientId,
    title: "Request sent",
    message: `Your request for “${opts.serviceTitle}” was sent to ${traderShort}.`,
    type: "SUCCESS",
    link: "/customer/requests",
    emailKey: "service_request_sent",
    emailVars: {
      serviceTitle: opts.serviceTitle,
      traderName: traderShort,
      category: opts.category || "—",
      location: opts.location || "—",
      budget: opts.budget != null ? formatMoney(opts.budget) : "—",
      message: opts.message?.trim() || "—",
    },
  });
}
