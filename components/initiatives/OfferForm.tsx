"use client";

import Link from "next/link";
import { offerAction } from "@/app/actions/initiatives";
import {
  ActionForm,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import type { OfferKind } from "@/lib/domain/catalog";

export function OfferForm({
  initiativeId,
  kind,
  noteLabel,
  defaults,
}: {
  initiativeId: string;
  kind: OfferKind;
  noteLabel: string;
  defaults: { name?: string; email?: string };
}) {
  return (
    <ActionForm
      action={offerAction.bind(null, initiativeId)}
      success={(firstName) => (
        <>
          <h2>Thanks, {firstName}.</h2>
          <p className="muted">
            Your offer went straight to the organizers. They&apos;ll be in touch
            by email.
          </p>
          <Link href={`/initiatives/${initiativeId}`} className="btn btn-ghost">
            Back to the initiative
          </Link>
        </>
      )}
    >
      <input type="hidden" name="kind" value={kind} />
      <TextField
        name="name"
        label="Your name"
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
      <TextArea
        name="note"
        label={noteLabel}
        required={false}
        maxLength={1000}
      />
      <SubmitButton>Send to organizers</SubmitButton>
    </ActionForm>
  );
}
