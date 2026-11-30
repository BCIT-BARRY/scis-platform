"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { updateProfile } from "@/lib/data/users";
import { parseForm, parseFormAsync, type FormState } from "@/lib/forms";
import { profileSchema } from "@/lib/validation";

export async function updateProfileAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser(null, "/profile");
  const parsed = await parseFormAsync(profileSchema, formData);
  if (!parsed.ok) return parsed.state;
  await updateProfile(user, {
    name: parsed.data.name,
    postalCode: parsed.data.postalCode,
    emailUpdates: parsed.data.emailUpdates === "on",
  });
  revalidatePath("/", "layout");
  return { status: "success", message: "Saved.", values: parsed.values };
}
