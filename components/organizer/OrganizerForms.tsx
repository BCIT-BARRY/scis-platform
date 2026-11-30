"use client";

import {
  editInitiativeAction,
  postUpdateAction,
  proposeInitiativeAction,
  updateNeedsAction,
} from "@/app/actions/organizer";
import {
  ActionForm,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import { INITIATIVE_TYPE_LABEL, INITIATIVE_TYPES } from "@/lib/domain/catalog";
import {
  initiativeEditSchema,
  proposalSchema,
  updateSchema,
  needsSchema,
} from "@/lib/validation";

const TYPES = INITIATIVE_TYPES.map((value) => ({
  value,
  label: INITIATIVE_TYPE_LABEL[value],
}));

type Details = { name: string; city: string; description: string };

function DetailFields({ defaults }: { defaults?: Details }) {
  return (
    <>
      <TextField
        name="name"
        label="Initiative name"
        maxLength={100}
        defaultValue={defaults?.name}
      />
      <TextField
        name="city"
        label="City"
        autoComplete="address-level2"
        maxLength={100}
        defaultValue={defaults?.city}
      />
      <TextArea
        name="description"
        label="Description"
        required={false}
        maxLength={2000}
        rows={6}
        defaultValue={defaults?.description}
      />
    </>
  );
}

export function ProposalForm() {
  return (
    <ActionForm action={proposeInitiativeAction} schema={proposalSchema}>
      <SelectField
        name="type"
        label="Type"
        placeholder="Choose a type"
        options={TYPES}
      />
      <DetailFields />
      <SubmitButton pendingLabel="Submitting…" className="btn-block">
        Submit proposal
      </SubmitButton>
    </ActionForm>
  );
}

export function EditInitiativeForm({
  initiativeId,
  defaults,
}: {
  initiativeId: string;
  defaults: Details;
}) {
  return (
    <ActionForm
      action={editInitiativeAction.bind(null, initiativeId)}
      schema={initiativeEditSchema}
      aria-label="Edit initiative"
    >
      <DetailFields defaults={defaults} />
      <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
    </ActionForm>
  );
}

export function UpdateForm({ initiativeId }: { initiativeId: string }) {
  return (
    <ActionForm
      action={postUpdateAction.bind(null, initiativeId)}
      schema={updateSchema}
      aria-label="Post an update"
    >
      <TextArea name="body" label="Update" maxLength={2000} rows={4} />
      <SubmitButton pendingLabel="Posting…">Post update</SubmitButton>
    </ActionForm>
  );
}

export function NeedsForm({
  initiativeId,
  defaults,
}: {
  initiativeId: string;
  defaults: string[];
}) {
  return (
    <ActionForm
      action={updateNeedsAction.bind(null, initiativeId)}
      schema={needsSchema}
      aria-label="Edit what the initiative needs"
    >
      <TextArea
        name="needs"
        label="What it needs (one per line)"
        required={false}
        maxLength={1500}
        rows={6}
        defaultValue={defaults.join("\n")}
      />
      <SubmitButton pendingLabel="Saving…">Save needs</SubmitButton>
    </ActionForm>
  );
}
