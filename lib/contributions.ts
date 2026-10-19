import type Stripe from "stripe";
import { getInitiative } from "@/lib/data/initiatives";
import {
  contributionByStripe,
  recordContribution,
} from "@/lib/data/participation";

// Idempotent: Stripe retries webhooks and the confirmation page may arrive first.
export async function recordCheckoutSession(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") return null;
  const existing = await contributionByStripe("stripeSessionId", session.id);
  if (existing) return existing;
  const meta = session.metadata ?? {};
  const initiative = meta.initiativeId
    ? await getInitiative(meta.initiativeId)
    : undefined;
  if (!initiative) {
    console.error(
      `Paid checkout session ${session.id} has no known initiative`,
    );
    throw new Error("Unknown initiative");
  }
  if (!session.amount_total) return null;
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : (session.subscription?.id ?? null);
  return recordContribution(initiative, {
    userId: meta.userId || null,
    name: meta.name || session.customer_details?.name || "Supporter",
    email: session.customer_details?.email || meta.email || "",
    amountCents: session.amount_total,
    frequency: meta.frequency === "monthly" ? "monthly" : "once",
    stripeSessionId: session.id,
    stripeInvoiceId:
      typeof session.invoice === "string" ? session.invoice : null,
    stripeSubscriptionId: subscriptionId,
  });
}

// Monthly renewals arrive as invoice.paid without a checkout session.
export async function recordRenewalInvoice(invoice: Stripe.Invoice) {
  if (invoice.billing_reason !== "subscription_cycle") return null;
  const existing = await contributionByStripe("stripeInvoiceId", invoice.id);
  if (existing) return existing;
  const details = invoice.parent?.subscription_details;
  const meta = details?.metadata ?? {};
  const initiative = meta.initiativeId
    ? await getInitiative(meta.initiativeId)
    : undefined;
  if (!initiative || !invoice.amount_paid) return null;
  const subscriptionId =
    typeof details?.subscription === "string"
      ? details.subscription
      : (details?.subscription?.id ?? null);
  return recordContribution(initiative, {
    userId: meta.userId || null,
    name: meta.name || invoice.customer_name || "Supporter",
    email: meta.email || invoice.customer_email || "",
    amountCents: invoice.amount_paid,
    frequency: "monthly",
    stripeSessionId: null,
    stripeInvoiceId: invoice.id,
    stripeSubscriptionId: subscriptionId,
  });
}
