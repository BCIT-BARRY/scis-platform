import { createServerClient } from "@supabase/ssr";
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";
import { fromNext, recordRequest } from "@/lib/request-log";
import { authCookieOptions, supabaseConfig } from "@/lib/supabase";

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const config = supabaseConfig();
  let response = NextResponse.next({ request });
  const record = (userId: string | null) =>
    event.waitUntil(recordRequest(fromNext(request), response.status, userId));
  if (!config) {
    record(null);
    return response;
  }

  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions(),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  record(user?.id ?? null);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images|favicon.ico).*)"],
};
