"use client";

import Link from "next/link";
import { contactAction } from "@/app/actions/site";
import { EmailField, NameField } from "@/components/ui/fields";
import { ActionForm, SubmitButton, TextArea } from "@/components/ui/form";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { contactSchema } from "@/lib/validation";

export function ContactForm({
  defaults,
  topic,
  messageLabel = "Your message",
  submitLabel = "Send message",
}: {
  defaults: { name?: string; email?: string };
  topic?: string;
  messageLabel?: string;
  submitLabel?: string;
}) {
  return (
    <ActionForm
      action={contactAction}
      schema={contactSchema}
      success={() => (
        <FormSuccess
          icon="check"
          title="Message sent"
          actions={
            <Link href="/initiatives" className="btn btn-primary">
              Browse initiatives
            </Link>
          }
        >
          <p>Thanks. We&apos;ll get back to you soon, by email.</p>
        </FormSuccess>
      )}
    >
      {topic && <input type="hidden" name="topic" value={topic} />}
      <div className="form-pair">
        <NameField label="Your name" defaultValue={defaults.name} />
        <EmailField defaultValue={defaults.email} />
      </div>
      <TextArea name="message" label={messageLabel} maxLength={2000} />
      <SubmitButton className="btn-block">{submitLabel}</SubmitButton>
    </ActionForm>
  );
}
