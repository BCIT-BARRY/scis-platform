"use client";

import { saveResourceAction } from "@/app/actions/admin";
import {
  ActionForm,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import { FormSuccess } from "@/components/ui/FormSuccess";
import {
  RESOURCE_TOPICS,
  RESOURCE_TYPE_LABEL,
  RESOURCE_TYPES,
} from "@/lib/domain/catalog";
import type { Resource } from "@/lib/data";
import { resourceSchema } from "@/lib/validation";

const TYPE_OPTIONS = RESOURCE_TYPES.map((value) => ({
  value,
  label: RESOURCE_TYPE_LABEL[value],
}));
const TOPIC_OPTIONS = RESOURCE_TOPICS.map((value) => ({
  value,
  label: value,
}));
const BLANK = { title: "", type: "", topic: "", description: "", url: "" };

export function ResourceForm({ resource }: { resource?: Resource }) {
  return (
    <ActionForm
      action={saveResourceAction}
      schema={resourceSchema}
      success={
        resource
          ? undefined
          : (_, controls) => (
              <FormSuccess icon="check" title="Resource added">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => controls.reset(BLANK, "title")}
                >
                  Add another
                </button>
              </FormSuccess>
            )
      }
    >
      {resource && <input type="hidden" name="id" value={resource.id} />}
      <TextField name="title" label="Title" defaultValue={resource?.title} />
      <div className="form-pair">
        <SelectField
          name="type"
          label="Type"
          placeholder="Choose a type"
          options={TYPE_OPTIONS}
          defaultValue={resource?.type}
        />
        <SelectField
          name="topic"
          label="Topic"
          placeholder="Choose a topic"
          options={TOPIC_OPTIONS}
          defaultValue={resource?.topic}
        />
      </div>
      <TextArea
        name="description"
        label="Description"
        maxLength={500}
        defaultValue={resource?.description}
      />
      <TextField
        name="url"
        label="Link"
        required={false}
        inputMode="url"
        defaultValue={resource?.url}
        hint="Leave empty to show Coming soon."
      />
      <SubmitButton pendingLabel="Saving…">
        {resource ? "Save resource" : "Add resource"}
      </SubmitButton>
    </ActionForm>
  );
}
