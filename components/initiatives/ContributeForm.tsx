"use client";

import { contributeAction } from "@/app/actions/initiatives";
import { EmailField, NameField } from "@/components/ui/fields";
import {
  ActionForm,
  ChoiceChips,
  SubmitButton,
  TextField,
} from "@/components/ui/form";
import { CONTRIBUTION_PRESETS } from "@/lib/domain/catalog";
import { MASKS } from "@/lib/input";
import { contributionSchema } from "@/lib/validation";

const AMOUNTS = CONTRIBUTION_PRESETS.map((amount) => ({
  value: String(amount),
  label: `$${amount}`,
}));
const FREQUENCIES = [
  { value: "once", label: "One time" },
  { value: "monthly", label: "Monthly" },
];

export function ContributeForm({
  initiativeId,
  defaults,
}: {
  initiativeId: string;
  defaults: { name?: string; email?: string };
}) {
  return (
    <ActionForm
      action={contributeAction.bind(null, initiativeId)}
      schema={contributionSchema}
    >
      <ChoiceChips
        name="preset"
        legend="Amount"
        options={AMOUNTS}
        defaultValue="25"
      />
      <TextField
        name="custom"
        label="Or enter another amount in dollars"
        inputMode="numeric"
        autoComplete="off"
        maxLength={5}
        mask={MASKS.wholeNumber}
        required={false}
      />
      <ChoiceChips
        name="frequency"
        legend="How often"
        options={FREQUENCIES}
        defaultValue="once"
      />
      <NameField label="Name" defaultValue={defaults.name} />
      <EmailField
        label="Email for your receipt"
        defaultValue={defaults.email}
      />
      <SubmitButton
        variant="btn-accent"
        className="btn-block"
        pendingLabel="Processing…"
      >
        Contribute
      </SubmitButton>
    </ActionForm>
  );
}
