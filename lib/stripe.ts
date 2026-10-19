import Stripe from "stripe";
import { requireInProduction } from "@/lib/env";

export const stripeMode = (): "stripe" | "direct" =>
  requireInProduction("STRIPE_SECRET_KEY") ? "stripe" : "direct";

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY)
    throw new Error("Stripe is not configured");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function createCheckoutSession(input: {
  initiativeId: string;
  initiativeName: string;
  amountCents: number;
  frequency: "once" | "monthly";
  name: string;
  email: string;
  userId: string | null;
}) {
  const monthly = input.frequency === "monthly";
  const session = await stripe().checkout.sessions.create({
    mode: monthly ? "subscription" : "payment",
    customer_email: input.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "cad",
          unit_amount: input.amountCents,
          product_data: {
            name: `${monthly ? "Monthly contribution" : "Contribution"} to ${input.initiativeName}`,
          },
          ...(monthly ? { recurring: { interval: "month" } } : {}),
        },
      },
    ],
    metadata: {
      initiativeId: input.initiativeId,
      name: input.name,
      email: input.email,
      userId: input.userId ?? "",
      frequency: input.frequency,
    },
    ...(monthly
      ? {
          subscription_data: {
            metadata: {
              initiativeId: input.initiativeId,
              name: input.name,
              email: input.email,
              userId: input.userId ?? "",
            },
          },
        }
      : {
          payment_intent_data: {
            description: `Contribution to ${input.initiativeName}`,
          },
        }),
    success_url: `${siteUrl()}/contribute/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/initiatives/${input.initiativeId}/contribute?cancelled=1`,
  });
  return session;
}
