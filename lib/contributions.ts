import type Stripe from "stripe";
import { getInitiative } from "@/lib/data/initiatives";
import {
  contributionByStripe,
  recordContribution,
  refundContribution,
} from "@/lib/data/participation";
import { isUniqueViolation, type Initiative } from "@/lib/data/repo";
import { stripe } from "@/lib/stripe";

type StripeKey = "stripeSessionId" | "stripeInvoiceId";

// The webhook and the confirmation page race; the loser returns the winner's row.
async function recordOnce(
  key: StripeKey,
  initiative: Initiative,
  input: Parameters<typeof recordContribution>[1],
) {
  try {
    return await recordContribution(initiative, input);
  } catch (error) {
    const existing = isUniqueViolation(error)
      ? await contributionByStripe(key, input[key] ?? "")
      : undefined;
    if (!existing) throw error;
    return existing;
  }
}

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
  return recordOnce("stripeSessionId", initiative, {
    userId: meta.userId || null,
    name: meta.name || session.customer_details?.name || "Supporter",
    email: session.customer_details?.email || meta.email || "",
    amountCents: session.amount_total,
    frequency: meta.frequency === "monthly" ? "monthly" : "once",
    stripeSessionId: session.id,
    stripeInvoiceId:
      typeof session.invoice === "string" ? session.invoice : null,
    stripeSubscriptionId: subscriptionId,
    stripePaymentIntentId:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : (session.payment_intent?.id ?? null),
  });
}

// Subscription payments store an invoice id, not a payment intent, so those need a Stripe lookup.
async function contributionForCharge(charge: Stripe.Charge) {
  const intentId =
    typeof charge.payment_intent === "string"
      ? charge.payment_intent
      : charge.payment_intent?.id;
  if (!intentId) return undefined;
  const direct = await contributionByStripe("stripePaymentIntentId", intentId);
  if (direct) return direct;
  const { data } = await stripe().invoicePayments.list({
    payment: { type: "payment_intent", payment_intent: intentId },
    limit: 1,
  });
  const invoice = data[0]?.invoice;
  const invoiceId = typeof invoice === "string" ? invoice : invoice?.id;
  return invoiceId
    ? contributionByStripe("stripeInvoiceId", invoiceId)
    : undefined;
}

// Idempotent: amount_refunded is a running total, so a retry or a stale event changes nothing.
export async function recordRefund(charge: Stripe.Charge) {
  const contribution = await contributionForCharge(charge);
  if (!contribution) {
    console.error(`Refunded charge ${charge.id} has no known contribution`);
    return null;
  }
  return refundContribution(contribution, charge.amount_refunded);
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
  return recordOnce("stripeInvoiceId", initiative, {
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
