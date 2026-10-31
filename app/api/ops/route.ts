import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dataMode } from "@/lib/data";
import { db } from "@/lib/db/client";
import { scrub } from "@/lib/ops";

const FIELDS = new Set([
  "event",
  "category",
  "visitor_id",
  "device_id",
  "page_url",
  "page_title",
  "referrer",
  "ui_event",
  "ui_element",
  "ui_text",
  "ui_key",
  "ui_x",
  "ui_y",
  "scroll_depth",
  "time_on_page_ms",
  "screen",
  "viewport",
  "screen_dpr",
  "orientation",
  "touch_points",
  "cpu_cores",
  "device_memory_gb",
  "gpu",
  "platform",
  "device_model",
  "device_vendor",
  "ua_brands",
  "ua_mobile",
  "ua_platform_version",
  "ua_arch",
  "ua_bitness",
  "ua_full_version",
  "connection_type",
  "effective_type",
  "downlink_mbps",
  "rtt_ms",
  "save_data",
  "color_scheme",
  "reduced_motion",
  "cookies_enabled",
  "online",
  "language",
  "timezone",
  "error_type",
  "error_message",
  "error_stack",
  "fingerprint",
  "client",
]);
const MAX_BYTES = 64_000;
const MAX_EVENTS = 50;

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > MAX_BYTES) return new NextResponse(null, { status: 413 });
  let batch: unknown;
  try {
    batch = JSON.parse(body);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (!Array.isArray(batch)) return new NextResponse(null, { status: 400 });
  if (dataMode() !== "postgres") return new NextResponse(null, { status: 204 });

  const h = request.headers;
  const user = await getCurrentUser().catch(() => null);
  const server = {
    ip: h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? undefined,
    user_agent: h.get("user-agent") ?? undefined,
    host: h.get("host") ?? undefined,
    request_id: h.get("x-vercel-id") ?? h.get("x-request-id") ?? undefined,
    country: h.get("x-vercel-ip-country") ?? undefined,
    region: h.get("x-vercel-ip-country-region") ?? undefined,
    city: decodeURIComponent(h.get("x-vercel-ip-city") ?? "") || undefined,
    latitude: h.get("x-vercel-ip-latitude") ?? undefined,
    longitude: h.get("x-vercel-ip-longitude") ?? undefined,
    asn: h.get("x-vercel-ip-as-number") ?? undefined,
    http_method: "POST",
    http_path: "/api/ops",
    fetch_site: h.get("sec-fetch-site") ?? undefined,
    fetch_mode: h.get("sec-fetch-mode") ?? undefined,
    fetch_dest: h.get("sec-fetch-dest") ?? undefined,
    category: "request",
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    release: process.env.NEXT_PUBLIC_COMMIT_SHA || undefined,
    actor_id: user?.id,
    actor_email: user?.email,
    actor_name: user?.name,
    actor_role: user?.role,
  };

  const database = db();
  await Promise.allSettled(
    batch.slice(0, MAX_EVENTS).map((entry) => {
      if (typeof entry !== "object" || entry === null) return null;
      const clean: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(entry)) {
        if (FIELDS.has(key)) clean[key] = scrub(key, value);
      }
      return database.execute(
        sql`select public.ops_log(${JSON.stringify({ ...clean, ...server })}::jsonb)`,
      );
    }),
  );
  return new NextResponse(null, { status: 204 });
}
