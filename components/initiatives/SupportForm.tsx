"use client";

import Link from "next/link";
import { supportAction } from "@/app/actions/initiatives";
import { EmailField, NameField, PostalCodeField } from "@/components/ui/fields";
import { ActionForm, Checkbox, SubmitButton } from "@/components/ui/form";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { supportSchema } from "@/lib/validation";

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
      schema={supportSchema(counting)}
      aria-label={counting ? "Add your name" : "Get involved"}
      success={(firstName) => (
        <FormSuccess
          icon="heart"
          title={`You're in, ${firstName}!`}
          actions={
            <Link href="/initiatives" className="btn btn-primary">
              Browse more initiatives
            </Link>
          }
        >
          <p>
            We&apos;ll keep you posted as {initiativeName} grows. Sharing it
            with neighbours is the fastest way to help.
          </p>
        </FormSuccess>
      )}
    >
      <NameField defaultValue={defaults.name} />
      <EmailField defaultValue={defaults.email} />
      <PostalCodeField
        hint="Confirms you're local. Never shown publicly."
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
