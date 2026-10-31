"use client";

import { inviteStaffAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { EmailField } from "@/components/ui/fields";
import { inviteStaffSchema } from "@/lib/validation";

export function InviteStaffForm() {
  return (
    <ActionForm action={inviteStaffAction} schema={inviteStaffSchema}>
      <EmailField
        label="Staff email"
        autoComplete="off"
        hint="They get one email to set a password and join as a Site Admin."
      />
      <SubmitButton pendingLabel="Sending…">Send invite</SubmitButton>
    </ActionForm>
  );
}
