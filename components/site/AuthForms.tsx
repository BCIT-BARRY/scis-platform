"use client";

import Link from "next/link";
import {
  logInAction,
  requestResetAction,
  signUpAction,
  updatePasswordAction,
} from "@/app/actions/auth";
import {
  ActionForm,
  ChoiceChips,
  SubmitButton,
  TextField,
} from "@/components/ui/form";

const ROLES = [
  { value: "supporter", label: "Support initiatives" },
  { value: "organizer", label: "Propose or run an initiative" },
];

export function SignUpForm({
  defaultRole,
}: {
  defaultRole: "supporter" | "organizer";
}) {
  return (
    <ActionForm
      action={signUpAction}
      success={(email) => (
        <>
          <h2>Check your email</h2>
          <p className="muted">
            If {email} is new here, we sent a confirmation link to finish
            creating your account. Already registered?{" "}
            <Link href="/login">Log in</Link>.
          </p>
        </>
      )}
    >
      <ChoiceChips
        name="role"
        legend="I want to"
        options={ROLES}
        defaultValue={defaultRole}
      />
      <TextField name="name" label="Full name" autoComplete="name" />
      <TextField name="email" label="Email" type="email" autoComplete="email" />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
      />
      <TextField
        name="postalCode"
        label="Postal code"
        hint="Helps us show initiatives near you."
        autoComplete="postal-code"
        maxLength={7}
        required={false}
      />
      <p className="small muted">
        By creating an account you accept the{" "}
        <Link href="/terms">terms of service</Link> and{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
      <SubmitButton pendingLabel="Creating account…" className="btn-block">
        Create account
      </SubmitButton>
    </ActionForm>
  );
}

export function LogInForm({ next }: { next: string }) {
  return (
    <ActionForm action={logInAction}>
      {next && <input type="hidden" name="next" value={next} />}
      <TextField name="email" label="Email" type="email" autoComplete="email" />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
      />
      <p className="small">
        <Link href="/reset-password">Forgot your password?</Link>
      </p>
      <SubmitButton pendingLabel="Logging in…" className="btn-block">
        Log in
      </SubmitButton>
    </ActionForm>
  );
}

export function ResetRequestForm() {
  return (
    <ActionForm
      action={requestResetAction}
      success={(email) => (
        <>
          <h2>Check your email</h2>
          <p className="muted">
            If {email} has an account, a reset link is on its way.
          </p>
        </>
      )}
    >
      <TextField name="email" label="Email" type="email" autoComplete="email" />
      <SubmitButton pendingLabel="Sending…" className="btn-block">
        Send reset link
      </SubmitButton>
    </ActionForm>
  );
}

export function NewPasswordForm() {
  return (
    <ActionForm action={updatePasswordAction}>
      <TextField
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
      />
      <TextField
        name="confirm"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
      />
      <SubmitButton pendingLabel="Saving…" className="btn-block">
        Save new password
      </SubmitButton>
    </ActionForm>
  );
}
