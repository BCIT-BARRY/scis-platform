"use client";

import Link from "next/link";
import { offerAction } from "@/app/actions/initiatives";
import { EmailField, NameField } from "@/components/ui/fields";
import { ActionForm, SubmitButton, TextArea } from "@/components/ui/form";
import { FormSuccess } from "@/components/ui/FormSuccess";
import type { OfferKind } from "@/lib/domain/catalog";
import { offerSchema } from "@/lib/validation";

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
      schema={offerSchema}
      success={(firstName) => (
        <FormSuccess
          icon="heart"
          title={`Thanks, ${firstName}.`}
          actions={
            <Link
              href={`/initiatives/${initiativeId}`}
              className="btn btn-primary"
            >
              Back to the initiative
            </Link>
          }
        >
          <p>
            Your offer went straight to the organizers. They&apos;ll be in touch
            by email.
          </p>
        </FormSuccess>
      )}
    >
      <input type="hidden" name="kind" value={kind} />
      <NameField label="Your name" defaultValue={defaults.name} />
      <EmailField defaultValue={defaults.email} />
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
