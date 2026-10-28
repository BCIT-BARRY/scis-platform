"use client";

import { updateProfileAction } from "@/app/actions/account";
import { NameField, PostalCodeField } from "@/components/ui/fields";
import { ActionForm, Checkbox, SubmitButton } from "@/components/ui/form";
import { profileSchema } from "@/lib/validation";

export function ProfileForm({
  defaults,
}: {
  defaults: { name: string; postalCode: string; emailUpdates: boolean };
}) {
  return (
    <ActionForm action={updateProfileAction} schema={profileSchema}>
      <NameField defaultValue={defaults.name} />
      <PostalCodeField required={false} defaultValue={defaults.postalCode} />
      <fieldset className="field">
        <legend>Communication preferences</legend>
        <Checkbox name="emailUpdates" defaultChecked={defaults.emailUpdates}>
          Email me when initiatives I support post an update
        </Checkbox>
      </fieldset>
      <SubmitButton pendingLabel="Saving…" className="btn-block">
        Save changes
      </SubmitButton>
    </ActionForm>
  );
}
