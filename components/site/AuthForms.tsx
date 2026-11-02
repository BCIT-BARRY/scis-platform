"use client";

import Link from "next/link";
import {
  logInAction,
  requestResetAction,
  resendConfirmationAction,
  signUpAction,
  updatePasswordAction,
} from "@/app/actions/auth";
import {
  EmailField,
  NameField,
  PasswordField,
  PostalCodeField,
} from "@/components/ui/fields";
import {
  ActionForm,
  ChoiceChips,
  SubmitButton,
  type SuccessControls,
} from "@/components/ui/form";
import { FormSuccess } from "@/components/ui/FormSuccess";
import {
  loginSchema,
  newPasswordSchema,
  resetRequestSchema,
  signupSchema,
} from "@/lib/validation";

const ROLES = [
  { value: "supporter", label: "Support initiatives" },
  { value: "organizer", label: "Propose or run an initiative" },
];

function InboxHelp({
  controls,
  retryFocus,
  resendTo,
}: {
  controls: SuccessControls;
  retryFocus: string;
  resendTo?: string;
}) {
  return (
    <>
      {resendTo ? (
        <>
          <p className="small muted">No email after a minute? Check spam.</p>
          <ActionForm
            action={resendConfirmationAction}
            schema={resetRequestSchema}
          >
            <input type="hidden" name="email" value={resendTo} />
            <SubmitButton variant="btn-ghost" pendingLabel="Sending…">
              Send a new email
            </SubmitButton>
          </ActionForm>
        </>
      ) : (
        <p className="small muted">
          No email after a minute? Check spam, or{" "}
          <button
            type="button"
            className="link-button"
            onClick={() => controls.reset({}, retryFocus)}
          >
            try again
          </button>
          .
        </p>
      )}
      <p className="small muted">
        Wrong address?{" "}
        <button
          type="button"
          className="link-button"
          onClick={() => controls.reset({ email: "" }, "email")}
        >
          Use a different email
        </button>
      </p>
    </>
  );
}

export function SignUpForm({
  defaultRole,
}: {
  defaultRole: "supporter" | "organizer";
}) {
  return (
    <ActionForm
      action={signUpAction}
      schema={signupSchema}
      success={(email, controls) => (
        <FormSuccess icon="mail" title="Check your inbox">
          <p>
            We sent a confirmation link to <strong>{email}</strong>. Open it to
            finish creating your account.
          </p>
          <InboxHelp
            controls={controls}
            retryFocus="password"
            resendTo={email}
          />
        </FormSuccess>
      )}
    >
      <ChoiceChips
        name="role"
        legend="I want to"
        options={ROLES}
        defaultValue={defaultRole}
      />
      <NameField />
      <EmailField />
      <PasswordField showRules />
      <PostalCodeField
        hint="Helps us show initiatives near you."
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
    <ActionForm action={logInAction} schema={loginSchema}>
      {next && <input type="hidden" name="next" value={next} />}
      <EmailField />
      <PasswordField current />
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
      schema={resetRequestSchema}
      success={(email, controls) => (
        <FormSuccess
          icon="mail"
          title="Check your inbox"
          actions={
            <Link href="/login" className="btn btn-ghost">
              Back to log in
            </Link>
          }
        >
          <p>
            If an account exists for <strong>{email}</strong>, a reset link is
            on its way.
          </p>
          <InboxHelp controls={controls} retryFocus="email" />
        </FormSuccess>
      )}
    >
      <EmailField />
      <SubmitButton pendingLabel="Sending…" className="btn-block">
        Send reset link
      </SubmitButton>
    </ActionForm>
  );
}

export function NewPasswordForm({ next }: { next?: string }) {
  return (
    <ActionForm action={updatePasswordAction} schema={newPasswordSchema}>
      {next && <input type="hidden" name="next" value={next} />}
      <PasswordField label="New password" showRules />
      <PasswordField
        name="confirm"
        label="Confirm new password"
        matches="password"
      />
      <SubmitButton pendingLabel="Saving…" className="btn-block">
        Save new password
      </SubmitButton>
    </ActionForm>
  );
}
