import { z } from "zod";

export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

export function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && !key.startsWith("$"))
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
