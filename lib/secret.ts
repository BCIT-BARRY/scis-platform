import { createHmac, randomBytes } from "node:crypto";

const globalForSecret = globalThis as { scisSessionSecret?: string };

export function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production") return null;
  return (globalForSecret.scisSessionSecret ??=
    randomBytes(32).toString("hex"));
}

export const sign = (secret: string, value: string) =>
  createHmac("sha256", secret).update(value).digest("base64url");
