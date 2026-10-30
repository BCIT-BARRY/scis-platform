"use server";

import { saveContactMessage } from "@/lib/data/participation";
import { blocked, parseForm, type FormState } from "@/lib/forms";
import { throttled } from "@/lib/throttle";
import { contactSchema } from "@/lib/validation";

export async function contactAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(contactSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (await throttled("contact", parsed.data.email)) {
    return blocked(parsed.values);
  }
  const { topic, ...data } = parsed.data;
  await saveContactMessage({
    ...data,
    message: topic ? `[${topic}] ${data.message}` : data.message,
  });
  return { status: "success" };
}
