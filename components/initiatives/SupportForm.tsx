"use client";

import Link from "next/link";
import { supportAction } from "@/app/actions/initiatives";
import {
  ActionForm,
  Checkbox,
  SubmitButton,
  TextField,
} from "@/components/ui/form";

export function SupportForm({
  initiativeId,
  initiativeName,
  counting,
  defaults,
}: {
  initiativeId: string;
  initiativeName: string;
  counting: boolean;
  defaults: { name?: string; email?: string; postalCode?: string };
}) {
  return (
    <ActionForm
      action={supportAction.bind(null, initiativeId)}
      aria-label={counting ? "Add your name" : "Get involved"}
      success={(firstName) => (
        <>
          <h3>You&apos;re in, {firstName}!</h3>
          <p className="muted">
            We&apos;ll keep you posted as {initiativeName} grows. Sharing it
            with neighbours is the fastest way to help.
          </p>
          <Link href="/initiatives" className="btn btn-ghost btn-sm">
            Browse more initiatives
          </Link>
        </>
      )}
    >
      <TextField
        name="name"
        label="Full name"
        autoComplete="name"
        defaultValue={defaults.name}
      />
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={defaults.email}
      />
      <TextField
        name="postalCode"
        label="Postal code"
        hint="Confirms you're local. Never shown publicly."
        autoComplete="postal-code"
        maxLength={7}
        required={counting}
        defaultValue={defaults.postalCode}
      />
      <Checkbox name="consent">
        I agree to be contacted about this initiative and accept the{" "}
        <Link href="/privacy">privacy policy</Link>.
      </Checkbox>
      <SubmitButton className="btn-block" pendingLabel="Adding your name…">
        {counting ? "Add my name" : "Express interest"}
      </SubmitButton>
    </ActionForm>
  );
}
