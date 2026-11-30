"use client";

import { saveThresholdsAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton, TextField } from "@/components/ui/form";
import type { Thresholds } from "@/lib/domain/stages";
import { thresholdsSchema } from "@/lib/validation";

export function ThresholdsForm({ defaults }: { defaults: Thresholds }) {
  return (
    <ActionForm action={saveThresholdsAction} schema={thresholdsSchema}>
      <TextField
        name="interest"
        label="Supporters needed in Early Interest"
        inputMode="numeric"
        defaultValue={String(defaults.interest)}
      />
      <TextField
        name="forming"
        label="Supporters needed in Community Formation"
        inputMode="numeric"
        defaultValue={String(defaults.forming)}
      />
      <SubmitButton pendingLabel="Saving…" className="btn-block">
        Save thresholds
      </SubmitButton>
    </ActionForm>
  );
}
