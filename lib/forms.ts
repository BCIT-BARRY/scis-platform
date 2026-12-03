import { z } from "zod";
import { geocodeCity } from "@/lib/maps";

export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

export const HONEYPOT_FIELD = "website";
export const STARTED_FIELD = "$startedAt";

export const blocked = (values: Record<string, string> = {}): FormState => ({
  status: "error",
  message: "Something went wrong. Please wait a moment and try again.",
  values,
});

export function looksAutomated(formData: FormData, now = Date.now()) {
  if (formData.get(HONEYPOT_FIELD)) return true;
  const started = Number(formData.get(STARTED_FIELD));
  return (
    !started || now - started < Number(process.env.FORM_MIN_FILL_MS ?? 2000)
  );
}

export function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (
      typeof value === "string" &&
      !key.startsWith("$") &&
      key !== HONEYPOT_FIELD
    )
      values[key] = value.replaceAll("\0", "");
  }
  return values;
}

export function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    errors[String(issue.path[0] ?? "form")] ??= issue.message;
  }
  return errors;
}

export function parseForm<S extends z.ZodType>(schema: S, formData: FormData) {
  const values = formValues(formData);

  if (process.env.NODE_ENV !== "test" && looksAutomated(formData)) {
    return { ok: false as const, state: blocked(values) };
  }
  const result = schema.safeParse(values);
  if (result.success) return { ok: true as const, data: result.data, values };
  const errors = fieldErrors(result.error);
  return {
    ok: false as const,
    state: {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors,
      values,
    } satisfies FormState,
  };
}

export async function parseFormAsync<S extends z.ZodType>(
  schema: S,
  formData: FormData,
) {
  const values = formValues(formData);

  if (values.city) {
    const location = await geocodeCity(values.city);

    console.log(values.city)
    console.log(await geocodeCity("Victoria, BC"));

    if (location == null) {
      return {
        ok: false as const,
        state: {
          status: "error",
          message: "Please fix the highlighted fields.",
          errors: {
            city: "Please enter a valid Canadian City.",
          },
          values,
        } satisfies FormState,
      };
    }
  }

  return parseForm(schema, formData);
}
