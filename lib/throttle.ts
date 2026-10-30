import { headers } from "next/headers";
import { repo } from "@/lib/data";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const limit = (name: string, fallback: number) =>
  Number(process.env[name] ?? fallback);

async function clientIp() {
  try {
    const list = await headers();
    // Vercel sets both headers itself, so a client cannot spoof them.
    return (
      list.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
      list.get("x-real-ip") ||
      null
    );
  } catch {
    return null;
  }
}

async function over(key: string, max: number, windowMs: number) {
  const since = new Date(Date.now() - windowMs);
  await repo.addAttempt(key);
  return (await repo.countAttempts(key, since)) > max;
}

export async function throttled(scope: string, email?: string) {
  const ip = (await clientIp()) ?? "unknown";
  if (await over(`ip:${ip}`, limit("THROTTLE_IP_MAX", 10), MINUTE_MS)) {
    return true;
  }
  if (!email) return false;
  const address = `email:${scope}:${email.toLowerCase()}`;
  if (await over(address, limit("THROTTLE_EMAIL_TOTAL_MAX", 20), HOUR_MS)) {
    return true;
  }
  return over(`${address}:${ip}`, limit("THROTTLE_EMAIL_MAX", 5), HOUR_MS);
}
