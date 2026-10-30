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

export type Limited = "ip" | "email" | null;

export async function throttle(
  scope: string,
  email?: string,
): Promise<Limited> {
  const ip = (await clientIp()) ?? "unknown";
  const recorded: string[] = [];
  // Recording before counting closes the race; a refused request then removes its own records so it never counts.
  const over = async (key: string, max: number, windowMs: number) => {
    recorded.push(await repo.addAttempt(key));
    const since = new Date(Date.now() - windowMs);
    return (await repo.countAttempts(key, since)) > max;
  };
  const refuse = async (reason: Limited) => {
    await Promise.all(recorded.map((id) => repo.removeAttempt(id)));
    return reason;
  };

  if (await over(`ip:${ip}`, limit("THROTTLE_IP_MAX", 10), MINUTE_MS)) {
    return refuse("ip");
  }
  if (!email) return null;
  const address = `email:${scope}:${email.toLowerCase()}`;
  if (await over(`${address}:${ip}`, limit("THROTTLE_EMAIL_MAX", 5), HOUR_MS)) {
    return refuse("email");
  }
  if (await over(address, limit("THROTTLE_EMAIL_TOTAL_MAX", 20), HOUR_MS)) {
    return refuse("email");
  }
  return null;
}

export const throttled = async (scope: string, email?: string) =>
  (await throttle(scope, email)) !== null;
