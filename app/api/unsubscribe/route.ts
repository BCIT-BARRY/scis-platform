import { NextResponse } from "next/server";
import { unsubscribeUpdates } from "@/lib/data/users";

export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  const ok = await unsubscribeUpdates(token);
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
}
