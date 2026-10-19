import { NextResponse } from "next/server";
import type Stripe from "stripe";
import {
  recordCheckoutSession,
  recordRenewalInvoice,
} from "@/lib/contributions";
import { stripe } from "@/lib/stripe";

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
    event = stripe().webhooks.constructEvent(
      await request.text(),
      signature,
      secret,
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid signature" },
      { status: 400 },
    );
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    await recordCheckoutSession(event.data.object);
  } else if (event.type === "invoice.paid") {
    await recordRenewalInvoice(event.data.object);
  }
  return NextResponse.json({ received: true });
}
