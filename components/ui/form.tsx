"use client";

import {
  useActionState,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import type { z } from "zod";
import { Icon } from "@/components/site/Decor";
import {
  fieldErrors,
  formValues,
  HONEYPOT_FIELD,
  initialFormState,
  STARTED_FIELD,
  type FormState,
} from "@/lib/forms";
import type { Mask } from "@/lib/input";
import { FieldShell, FormContext, useField } from "./form-context";
import { maskProps } from "./mask";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;
type Errors = Record<string, string | undefined>;
type Restart = {
  from: FormState;
  to: FormState;
  focus?: string;
};

export type SuccessControls = {
  values: Record<string, string>;
  reset: (overrides?: Record<string, string>, focus?: string) => void;
};

const controlsOf = (form: HTMLFormElement) =>
  Array.from(form.elements).filter(
    (element): element is HTMLInputElement =>
      "name" in element && !!element.name,
  );

export function ActionForm({
  action,
  schema,
  children,
  success,
  className = "form",
  "aria-label": ariaLabel,
}: {
  action: Action;
  schema?: z.ZodType;
  children: ReactNode;
  success?: (message: string, controls: SuccessControls) => ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const [restart, setRestart] = useState<Restart | null>(null);
  const view = restart?.from === state ? restart.to : state;
  const [shown, setShown] = useState<{ for: FormState; errors: Errors }>({
    for: view,
    errors: {},
  });
  const [typed, setTyped] = useState<{
    for: FormState;
    values: Record<string, string>;
  } | null>(null);
  const [announcement, setAnnouncement] = useState({ text: "", count: 0 });
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const touched = useRef(new Set<string>());
  const attempted = useRef(false);

  useEffect(() => {
    if (view.status === "success") {
      const heading =
        successRef.current?.querySelector<HTMLElement>("h1, h2, h3");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
    if (restart?.to === view) {
      touched.current.clear();
      attempted.current = false;
      if (restart.focus) {
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${restart.focus}"]`)
          ?.focus();
      }
    }
    if (view.status !== "error") return;
    const firstInvalid = formRef.current?.querySelector<HTMLElement>(
      "[aria-invalid='true'], [data-invalid]",
    );
    (firstInvalid ?? alertRef.current)?.focus();
  }, [view, restart]);

  function announce(text: string) {
    setAnnouncement(({ count }) => ({ text, count: count + 1 }));
  }

  function refresh(changed?: string): Record<string, string> {
    const form = formRef.current;
    if (!form || !schema) return {};
    const result = schema.safeParse(formValues(new FormData(form)));
    const errors = result.success ? {} : fieldErrors(result.error);
    const fields = new Set([
      ...(attempted.current
        ? controlsOf(form).map((control) => control.name)
        : touched.current),
      ...(shown.for === view ? Object.keys(shown.errors) : []),
    ]);
    if (changed && view.errors?.[changed]) fields.add(changed);
    setShown({
      for: view,
      errors: Object.fromEntries([...fields].map((n) => [n, errors[n]])),
    });
    return errors;
  }

  function onBlur(event: FocusEvent<HTMLFormElement>) {
    const { name } = event.target as unknown as HTMLInputElement;
    const next = event.relatedTarget as HTMLElement | null;
    if (!name || next?.matches('[type="submit"]')) return;
    touched.current.add(name);
    const message = refresh()[name];
    if (message) announce(message);
  }

  function onInput(event: FormEvent<HTMLFormElement>) {
    setTyped({
      for: view,
      values: formValues(new FormData(event.currentTarget)),
    });
    refresh((event.target as HTMLInputElement).name);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (!schema) return;
    attempted.current = true;
    const errors = refresh();
    const invalid = controlsOf(event.currentTarget).filter(
      (control) => control.name in errors,
    );
    if (!invalid.length) return;
    event.preventDefault();
    invalid[0].focus();
    const count = new Set(invalid.map((control) => control.name)).size;
    announce(
      `Please fix the ${count} highlighted ${count === 1 ? "field" : "fields"}.`,
    );
  }

  function keepFocusOnSubmit(event: MouseEvent<HTMLFormElement>) {
    if ((event.target as HTMLElement).closest('[type="submit"]')) {
      event.preventDefault();
    }
  }

  function reset(overrides?: Record<string, string>, focus?: string) {
    setRestart({
      from: state,
      to: { status: "idle", values: { ...view.values, ...overrides } },
      focus,
    });
  }

  if (view.status === "success" && success) {
    return (
      <div ref={successRef}>
        {success(view.message ?? "", { values: view.values ?? {}, reset })}
      </div>
    );
  }

  return (
    <FormContext
      value={{
        state: view,
        errors: shown.for === view ? shown.errors : {},
        values: typed?.for === view ? typed.values : undefined,
      }}
    >
      <form
        ref={formRef}
        action={formAction}
        className={className}
        noValidate
        aria-label={ariaLabel}
        onBlur={onBlur}
        onInput={onInput}
        onSubmit={onSubmit}
        onMouseDown={keepFocusOnSubmit}
      >
        {view.status === "error" && (
          <div
            ref={alertRef}
            tabIndex={-1}
            role="alert"
            className="alert alert-error"
          >
            {view.message}
          </div>
        )}
        {view.status === "success" && view.message && (
          <div role="status" className="alert alert-success alert-saved">
            <Icon name="check" size={20} />
            {view.message}
          </div>
        )}
        <div aria-live="polite" className="visually-hidden">
          <p key={announcement.count}>{announcement.text}</p>
        </div>
        <div aria-hidden className="visually-hidden">
          <input name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </div>
        <input
          type="hidden"
          name={STARTED_FIELD}
          ref={(input) => {
            if (input && !input.value) input.defaultValue = String(Date.now());
          }}
        />
        {children}
      </form>
    </FormContext>
  );
}

type FieldProps = {
  name: string;
  label: string;
  hint?: ReactNode;
  defaultValue?: string;
  required?: boolean;
};

export type TextFieldProps = FieldProps &
  Omit<ComponentProps<"input">, "name" | "defaultValue"> & {
    mask?: Mask;
    meta?: ReactNode;
    adornment?: ReactNode;
    errorHidden?: boolean;
  };

export function TextField({
  name,
  label,
  hint,
  defaultValue,
  required = true,
  mask,
  meta,
  adornment,
  errorHidden,
  ...input
}: TextFieldProps) {
  const field = useField(name, defaultValue);
  const control = (
    <input
      id={field.id}
      name={name}
      className="input"
      defaultValue={field.value}
      key={field.value}
      aria-invalid={field.error ? true : undefined}
      aria-describedby={field.describedBy({ hint, meta })}
      aria-required={required || undefined}
      {...maskProps(mask)}
      {...input}
    />
  );
  return (
    <FieldShell
      {...field}
      label={label}
      hint={hint}
      meta={meta}
      required={required}
      errorHidden={errorHidden}
    >
      {adornment ? (
        <div className="input-wrap">
          {control}
          {adornment}
        </div>
      ) : (
        control
      )}
    </FieldShell>
  );
}

const COUNTER_FROM = 0.8;

export function TextArea({
  name,
  label,
  hint,
  defaultValue,
  required = true,
  ...textarea
}: FieldProps & Omit<ComponentProps<"textarea">, "name" | "defaultValue">) {
  const field = useField(name, defaultValue);
  const { maxLength } = textarea;
  const count = field.live.length;
  const meta = maxLength && count >= maxLength * COUNTER_FROM && (
    <p className="hint counter" data-full={count >= maxLength || undefined}>
      {count} / {maxLength}
    </p>
  );
  return (
    <FieldShell
      {...field}
      label={label}
      hint={hint}
      meta={meta || undefined}
      required={required}
    >
      <textarea
        id={field.id}
        name={name}
        className="input"
        defaultValue={field.value}
        key={field.value}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.describedBy({ hint, meta })}
        aria-required={required || undefined}
        {...textarea}
      />
    </FieldShell>
  );
}

export function SelectField({
  name,
  label,
  hint,
  defaultValue = "",
  required = true,
  placeholder,
  options,
}: FieldProps & {
  placeholder: string;
  options: readonly { value: string; label: string }[];
}) {
  const field = useField(name, defaultValue);
  return (
    <FieldShell {...field} label={label} hint={hint} required={required}>
      <select
        id={field.id}
        name={name}
        className="input"
        defaultValue={field.value}
        key={field.value}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.describedBy({ hint })}
        aria-required={required || undefined}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Checkbox({
  name,
  children,
  defaultChecked,
}: {
  name: string;
  children: ReactNode;
  defaultChecked?: boolean;
}) {
  const field = useField(name);
  const submitted = useContext(FormContext).state.values;
  const checked = submitted ? field.value === "on" : defaultChecked;
  return (
    <div className="field">
      <label className="check" htmlFor={field.id}>
        <input
          id={field.id}
          type="checkbox"
          name={name}
          defaultChecked={checked}
          key={String(checked)}
          aria-invalid={field.error ? true : undefined}
          aria-describedby={field.describedBy({})}
        />
        <span>{children}</span>
      </label>
      {field.error && (
        <p id={`${field.id}-error`} className="field-error">
          {field.error}
        </p>
      )}
    </div>
  );
}

export function ChoiceChips({
  name,
  legend,
  options,
  defaultValue,
}: {
  name: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  defaultValue: string;
}) {
  const field = useField(name, defaultValue);
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      <div className="chips" style={{ marginTop: 6 }}>
        {options.map((option) => (
          <label className="chip" key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={field.value === option.value}
              key={`${option.value}-${field.value}`}
              data-invalid={field.error ? true : undefined}
              aria-describedby={field.describedBy({})}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {field.error && (
        <p id={`${field.id}-error`} className="field-error">
          {field.error}
        </p>
      )}
    </fieldset>
  );
}

export function SubmitButton({
  children,
  pendingLabel = "Sending…",
  variant = "btn-primary",
  className = "",
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={`btn ${variant} ${className}`}
      disabled={pending}
      aria-disabled={pending}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
