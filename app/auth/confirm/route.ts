import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth";
import { supabaseConfig, supabaseServer } from "@/lib/supabase";

const TYPES: EmailOtpType[] = ["email", "recovery", "invite", "email_change"];

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = TYPES.find((t) => t === searchParams.get("type"));
  if (tokenHash && type && supabaseConfig()) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(
        `${origin}${safeNext(searchParams.get("next"))}`,
      );
    }
  }
  return NextResponse.redirect(`${origin}/login?error=link`);
}
