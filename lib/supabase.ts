import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const authMode: "supabase" | "local" =
  supabaseUrl && supabaseAnonKey ? "supabase" : "local";

export async function supabaseServer() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase Auth is not configured");
  }
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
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
