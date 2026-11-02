import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { requireInProduction } from "@/lib/env";

export function supabaseConfig() {
  const url = requireInProduction("NEXT_PUBLIC_SUPABASE_URL");
  const key = requireInProduction("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  return url && key ? { url, key } : null;
}

export const authMode = (): "supabase" | "local" =>
  supabaseConfig() ? "supabase" : "local";

export const authCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
});

export function supabaseAdmin() {
  const config = supabaseConfig();
  const key = requireInProduction("SUPABASE_SECRET_KEY");
  if (!config || !key) {
    throw new Error("Supabase admin access is not configured");
  }
  return createClient(config.url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function supabaseServer() {
  const config = supabaseConfig();
  if (!config) throw new Error("Supabase Auth is not configured");
  const cookieStore = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions(),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          for (const { name, value, options } of toSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a server component; the proxy refreshes the session instead.
        }
      },
    },
  });
}
