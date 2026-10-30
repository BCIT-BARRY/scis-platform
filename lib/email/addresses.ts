import { requireInProduction } from "@/lib/env";

export type EmailCategory =
  "account" | "notice" | "receipt" | "contact" | "alert";

export const SENDER_NAME = "Sharing & Circular";

export function emailAddresses(domain = requireInProduction("EMAIL_DOMAIN")) {
  if (!domain) throw new Error("EMAIL_DOMAIN is not set");
  return {
    noReply: `${SENDER_NAME} <no-reply@${domain}>`,
    receipts: `${SENDER_NAME} Receipts <receipts@${domain}>`,
    support: `${SENDER_NAME} Support <support@${domain}>`,
    supportMailbox: `support@${domain}`,
  };
}

export function senderFor(category: EmailCategory) {
  const addresses = emailAddresses();
  return category === "receipt" ? addresses.receipts : addresses.noReply;
}
