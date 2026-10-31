import { NextResponse } from "next/server";
import type Stripe from "stripe";
import {
  recordCheckoutSession,
  recordRefund,
  recordRenewalInvoice,
} from "@/lib/contributions";
import { webhooks } from "@/lib/stripe";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 400 },
    );
  }
  let event: Stripe.Event;
  try {
    event = webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      await recordCheckoutSession(event.data.object);
    } else if (event.type === "invoice.paid") {
      await recordRenewalInvoice(event.data.object);
    } else if (event.type === "charge.refunded") {
      await recordRefund(event.data.object);
    }
  } catch (error) {
    // A non 2xx response makes Stripe retry, so a paid session is never dropped.
    console.error(`Stripe event ${event.id} failed`, error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
