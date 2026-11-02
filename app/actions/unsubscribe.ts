"use server";

import { redirect } from "next/navigation";
import { unsubscribeUpdates } from "@/lib/data/users";

export async function unsubscribeAction(formData: FormData) {
  const token = String(formData.get("t") ?? "");
  redirect(
    (await unsubscribeUpdates(token)) ? "/unsubscribe?done=1" : "/unsubscribe",
  );
}
