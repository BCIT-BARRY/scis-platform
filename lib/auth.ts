import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/lib/domain/catalog";
import { getInitiative } from "@/lib/data/initiatives";
import { createUser, findUserByEmail, getUser } from "@/lib/data/users";
import { authMode, supabaseServer } from "@/lib/supabase";

export { authMode };

const COOKIE = "scis_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const globalForAuth = globalThis as { scisSessionSecret?: string };

function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production") return null;
  return (globalForAuth.scisSessionSecret ??= randomBytes(32).toString("hex"));
}

const sign = (secret: string, value: string) =>
  createHmac("sha256", secret).update(value).digest("base64url");

function verify(token: string) {
  const secret = sessionSecret();
  const [userId, expires, signature] = token.split(".");
  if (!secret || !userId || !expires || !signature) return null;
  if (Number(expires) < Date.now() / 1000) return null;
  const expected = Buffer.from(sign(secret, `${userId}.${expires}`));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual)
    ? userId
    : null;
}

export { hashPassword, verifyPassword } from "@/lib/password";

async function currentUserId() {
  if (authMode() === "supabase") {
    const supabase = await supabaseServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const existing = await getUser(user.id);
    if (!existing && user.email) {
      const meta = user.user_metadata as {
        name?: string;
        role?: string;
        postalCode?: string;
      };
      // Never attach a session to another profile by email alone.
      if (await findUserByEmail(user.email)) {
        console.error(
          `Auth user ${user.id} has no profile and its email is taken`,
        );
        return null;
      }
      await createUser({
        id: user.id,
        name: meta.name ?? user.email.split("@")[0],
        email: user.email,
        role: meta.role === "organizer" ? "organizer" : "supporter",
        postalCode: meta.postalCode ?? "",
        emailConfirmed: Boolean(user.email_confirmed_at),
      });
    }
    return user.id;
  }
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? verify(token) : null;
}

export const getCurrentUser = cache(async () => {
  const userId = await currentUserId();
  const user = userId ? await getUser(userId) : undefined;
  return user && !user.suspended ? user : null;
});

export function safeNext(next: unknown, fallback = "/dashboard") {
  return typeof next === "string" && /^\/(?![/\\])[^\p{Cc}]*$/u.test(next)
    ? next
    : fallback;
}

export async function requireUser(roles: Role[] | null, next: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (roles && !roles.includes(user.role)) notFound();
  return user;
}

export async function startLocalSession(userId: string) {
  const secret = sessionSecret();
  if (!secret) throw new Error("SESSION_SECRET is not set");
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  const value = `${userId}.${expires}`;
  (await cookies()).set(COOKIE, `${value}.${sign(secret, value)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function signOut() {
  if (authMode() === "supabase") {
    const supabase = await supabaseServer();
    await supabase.auth.signOut();
  }
  (await cookies()).delete(COOKIE);
}

export function homeFor(role: Role) {
  if (role === "admin") return "/admin";
  if (role === "organizer") return "/organizer";
  return "/dashboard";
}

export async function requireOwnedInitiative(initiativeId: string) {
  const user = await requireUser(
    ["organizer"],
    `/organizer/initiatives/${initiativeId}/manage`,
  );
  const initiative = await getInitiative(initiativeId);
  if (!initiative || initiative.ownerId !== user.id) notFound();
  return { user, initiative };
}
