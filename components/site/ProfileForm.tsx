"use client";

import { updateProfileAction } from "@/app/actions/account";
import {
  ActionForm,
  Checkbox,
  SubmitButton,
  TextField,
} from "@/components/ui/form";

export function ProfileForm({
  defaults,
}: {
  defaults: { name: string; postalCode: string; emailUpdates: boolean };
}) {
  return (
    <ActionForm action={updateProfileAction}>
      <TextField
        name="name"
        label="Full name"
        autoComplete="name"
        defaultValue={defaults.name}
      />
      <TextField
        name="postalCode"
        label="Postal code"
        autoComplete="postal-code"
        maxLength={7}
        required={false}
        defaultValue={defaults.postalCode}
      />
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
