import { timingSafeEqual } from "node:crypto";
import { sessionSecret, sign } from "@/lib/secret";

const scope = (address: string) => `unsubscribe:${address}`;

export function unsubscribeToken(email: string) {
  const secret = sessionSecret();
  if (!secret) return null;
  const address = email.toLowerCase();
  return `${Buffer.from(address).toString("base64url")}.${sign(secret, scope(address))}`;
}

export function unsubscribeAddress(token: string) {
  const secret = sessionSecret();
  const [encoded, signature, ...rest] = token.split(".");
  if (!secret || !encoded || !signature || rest.length) return null;
  const address = Buffer.from(encoded, "base64url").toString();
  const expected = Buffer.from(sign(secret, scope(address)));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual)
    ? address
    : null;
}
