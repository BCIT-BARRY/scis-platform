"use client";

import { contactAction } from "@/app/actions/site";
import {
  ActionForm,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";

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
      success={() => (
        <>
          <h2>Message sent</h2>
          <p className="muted">Thanks. We&apos;ll get back to you soon.</p>
        </>
      )}
    >
      {topic && <input type="hidden" name="topic" value={topic} />}
      <div className="form-pair">
        <TextField
          name="name"
          label="Your name"
          autoComplete="name"
          defaultValue={defaults.name}
        />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={defaults.email}
        />
      </div>
      <TextArea name="message" label={messageLabel} maxLength={2000} />
      <SubmitButton className="btn-block">{submitLabel}</SubmitButton>
    </ActionForm>
  );
}
