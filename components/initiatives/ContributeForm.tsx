"use client";

import { contributeAction } from "@/app/actions/initiatives";
import {
  ActionForm,
  ChoiceChips,
  SubmitButton,
  TextField,
} from "@/components/ui/form";
import { CONTRIBUTION_PRESETS } from "@/lib/domain/catalog";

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
    <ActionForm action={contributeAction.bind(null, initiativeId)}>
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
        required={false}
      />
      <ChoiceChips
        name="frequency"
        legend="How often"
        options={FREQUENCIES}
        defaultValue="once"
      />
      <TextField
        name="name"
        label="Name"
        autoComplete="name"
        defaultValue={defaults.name}
      />
      <TextField
        name="email"
        label="Email for your receipt"
        type="email"
        autoComplete="email"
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
