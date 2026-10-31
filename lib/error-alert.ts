import { createHash } from "node:crypto";
import { isProduction } from "@/lib/env";
import { sendEmail } from "@/lib/email";

export type ErrorReport = {
  source: "server" | "client";
  name: string;
  digest?: string;
  path: string;
};

const WINDOW_MS = 60 * 60 * 1000;
const MAX_ALERTS_PER_WINDOW = 10;

// shortcut: per instance memory, each serverless instance throttles alone, move to a DB table if alerts repeat
const lastSent = new Map<string, number>();
let windowStart = 0;
// Separate budgets so client reports can never use up server alert slots.
const windowCount = { server: 0, client: 0 };

const clean = (value: string, max: number) =>
  value.replace(/[^\w./:@ -]/g, "").slice(0, max);

export const errorPath = (url: string) => clean(url.split(/[?#]/)[0], 120);

export const errorSignature = ({ source, name, digest, path }: ErrorReport) =>
  createHash("sha256")
    .update([source, name, digest || path].join("|"))
    .digest("hex")
    .slice(0, 12);

export function shouldAlert(
  signature: string,
  source: ErrorReport["source"] = "server",
  now = Date.now(),
) {
  if (now - windowStart >= WINDOW_MS) {
    windowStart = now;
    windowCount.server = 0;
    windowCount.client = 0;
  }
  const previous = lastSent.get(signature);
  if (previous !== undefined && now - previous < WINDOW_MS) return false;
  if (windowCount[source] >= MAX_ALERTS_PER_WINDOW) return false;
  windowCount[source] += 1;
  lastSent.set(signature, now);
  for (const [key, at] of lastSent) {
    if (now - at >= WINDOW_MS) lastSent.delete(key);
  }
  return true;
}

export const resetErrorAlerts = () => {
  lastSent.clear();
  windowStart = 0;
  windowCount.server = 0;
  windowCount.client = 0;
};

const adminRecipients = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);

export async function alertError(report: ErrorReport): Promise<boolean> {
  if (!isProduction()) return false;
  const safe: ErrorReport = {
    source: report.source,
    name: clean(report.name, 60) || "Error",
    digest: report.digest && clean(report.digest, 40),
    path: errorPath(report.path),
  };
  const signature = errorSignature(safe);
  if (!shouldAlert(signature, safe.source)) return false;
  const recipients = adminRecipients();
  if (recipients.length === 0) return false;
  const details = [
    { label: "Source", value: safe.source },
    { label: "Error", value: safe.name },
    { label: "Page", value: safe.path || "unknown" },
    ...(safe.digest ? [{ label: "Digest", value: safe.digest }] : []),
    { label: "Signature", value: signature },
  ];
  const results = await Promise.all(
    recipients.map((to) =>
      sendEmail({
        to,
        category: "alert",
        heading: "An error reached a visitor on the live site",
        subject: `Error alert on the live site (${safe.source})`,
        text: "The details below hold no personal data.",
        details,
      }),
    ),
  );
  return results.some(Boolean);
}
