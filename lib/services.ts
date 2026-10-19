import { dataMode } from "@/lib/data";
import { emailMode } from "@/lib/email";
import { geocodingKey } from "@/lib/maps";
import { stripeMode } from "@/lib/stripe";
import { authMode } from "@/lib/supabase";

export const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export function serviceStatus() {
  const data = dataMode();
  const auth = authMode();
  const payments = stripeMode();
  return [
    {
      name: "Database",
      ok: data === "postgres",
      detail:
        data === "postgres"
          ? "Supabase Postgres via Drizzle"
          : "In memory. Data resets on restart. Set DATABASE_URL.",
    },
    {
      name: "Accounts",
      ok: auth === "supabase",
      detail:
        auth === "supabase"
          ? "Supabase Auth"
          : "Local email and password accounts. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    },
    {
      name: "Payments",
      ok: payments === "stripe",
      detail:
        payments === "stripe"
          ? "Stripe Checkout, one time and monthly"
          : "Not connected. Contributions are recorded as pledges. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET.",
    },
    {
      name: "Email",
      ok: emailMode === "resend",
      detail:
        emailMode === "resend"
          ? "Resend"
          : "Not connected. Emails are written to the server log. Set RESEND_API_KEY.",
    },
    {
      name: "Map",
      ok: Boolean(mapsKey && geocodingKey),
      detail:
        mapsKey && geocodingKey
          ? "Google Maps and Geocoding"
          : "Schematic map. Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and GOOGLE_MAPS_API_KEY.",
    },
  ];
}

export const previewMode = () => serviceStatus().some((s) => !s.ok);
