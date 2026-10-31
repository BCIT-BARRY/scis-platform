"use server";

import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import {
  authMode,
  hashPassword,
  requireUser,
  safeNext,
  signOut,
  startLocalSession,
  verifyPassword,
} from "@/lib/auth";
import { createUser, findUserByEmail, setPasswordHash } from "@/lib/data/users";
import { blocked, parseForm, type FormState } from "@/lib/forms";
import { supabaseServer } from "@/lib/supabase";
import { throttle } from "@/lib/throttle";
import {
  loginSchema,
  newPasswordSchema,
  resetRequestSchema,
  signupSchema,
} from "@/lib/validation";

const OTP_TYPES: EmailOtpType[] = [
  "email",
  "recovery",
  "invite",
  "email_change",
];

const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const failed = (
  message: string,
  values: Record<string, string>,
): FormState => ({
  status: "error",
  message,
  values,
});

const scrub = (state: FormState): FormState => ({
  ...state,
  values: { ...state.values, password: "", confirm: "" },
});

async function beginLocalSession(
  userId: string,
  values: Record<string, string>,
) {
  try {
    await startLocalSession(userId);
    return null;
  } catch {
    return failed("Accounts are not available in this preview.", values);
  }
}

export async function signOutAction() {
  await signOut();
  redirect("/");
}

export async function signUpAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(signupSchema, formData);
  if (!parsed.ok) return scrub(parsed.state);
  const { password, ...profile } = parsed.data;
  const values = { ...parsed.values, password: "" };
  const limited = await throttle("signup", profile.email);
  if (limited === "ip") return blocked(values);
  // Same reply as a real send, so a flood on one address never shows its owner a block.
  if (limited) return { status: "success", message: profile.email, values };

  if (authMode() === "supabase") {
    const supabase = await supabaseServer();
    const { data, error } = await supabase.auth.signUp({
      email: profile.email,
      password,
      options: {
        emailRedirectTo: `${siteUrl()}/auth/callback`,
        data: {
          name: profile.name,
          role: profile.role,
          postalCode: profile.postalCode,
        },
      },
    });
    if (error) {
      return failed(
        "We could not create your account. Try again in a minute.",
        values,
      );
    }
    if (data.session) redirect("/dashboard");
    // Supabase answers the same for a taken email, so this never reveals one.
    return { status: "success", message: profile.email, values };
  }

  if (await findUserByEmail(profile.email)) {
    return {
      status: "error",
      message: "An account with that email already exists. Log in instead.",
      errors: { email: "This email is already registered" },
      values,
    };
  }
  const user = await createUser({
    ...profile,
    passwordHash: hashPassword(password),
    emailConfirmed: false,
  });
  const unavailable = await beginLocalSession(user.id, values);
  if (unavailable) return unavailable;
  redirect("/dashboard");
}

export async function logInAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.ok) return scrub(parsed.state);
  const { email, password } = parsed.data;
  const values = { email };
  const invalid = failed("That email and password do not match.", values);

  if (authMode() === "supabase") {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return error.code === "email_not_confirmed"
        ? failed(
            "Confirm your email first. Check your inbox for the link.",
            values,
          )
        : invalid;
    }
  } else {
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) return invalid;
    if (user.suspended) return failed("This account is suspended.", values);
    const unavailable = await beginLocalSession(user.id, values);
    if (unavailable) return unavailable;
  }

  redirect(safeNext(formData.get("next")));
}

export async function confirmLinkAction(formData: FormData) {
  const tokenHash = formData.get("token_hash");
  const type = OTP_TYPES.find((t) => t === formData.get("type"));
  const next = safeNext(formData.get("next"));
  if (typeof tokenHash === "string" && tokenHash && type) {
    if (authMode() === "supabase") {
      const supabase = await supabaseServer();
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (!error) redirect(next);
    }
  }
  redirect(`/login?error=link&next=${encodeURIComponent(next)}`);
}

export async function requestResetAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(resetRequestSchema, formData);
  if (!parsed.ok) return scrub(parsed.state);
  const { email } = parsed.data;
  const limited = await throttle("reset", email);
  if (limited === "ip") return blocked(parsed.values);
  if (limited)
    return { status: "success", message: email, values: parsed.values };

  if (authMode() === "supabase") {
    const supabase = await supabaseServer();
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent("/reset-password/update")}`,
    });
  }
  // Same reply either way so the form never reveals which emails exist.
  return { status: "success", message: email, values: parsed.values };
}

export async function resendConfirmationAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(resetRequestSchema, formData);
  if (!parsed.ok) return scrub(parsed.state);
  const { email } = parsed.data;
  const limited = await throttle("resend", email);
  if (limited === "ip") return blocked(parsed.values);
  if (limited) {
    return {
      status: "success",
      message: `We sent a new email to ${email}.`,
      values: parsed.values,
    };
  }

  if (authMode() === "supabase") {
    const supabase = await supabaseServer();
    await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${siteUrl()}/auth/callback` },
    });
  }
  // Same reply either way so the form never reveals which emails exist.
  return {
    status: "success",
    message: `We sent a new email to ${email}.`,
    values: parsed.values,
  };
}

export async function updatePasswordAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser(null, "/reset-password/update");
  const parsed = parseForm(newPasswordSchema, formData);
  if (!parsed.ok) return scrub(parsed.state);

  if (authMode() === "supabase") {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });
    if (error) {
      return failed(
        "We could not save your password. Request a new reset link and try again.",
        {},
      );
    }
  } else {
    await setPasswordHash(user.id, hashPassword(parsed.data.password));
  }
  redirect(safeNext(formData.get("next")));
}
