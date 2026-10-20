"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import { initialFormState, type FormState } from "@/lib/forms";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

const FormStateContext = createContext<FormState>(initialFormState);

export function ActionForm({
  action,
  children,
  success,
  className = "form",
  "aria-label": ariaLabel,
}: {
  action: Action;
  children: ReactNode;
  success?: (message: string) => ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      const heading =
        successRef.current?.querySelector<HTMLElement>("h1, h2, h3");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
    if (state.status !== "error") return;
    const firstInvalid = formRef.current?.querySelector<HTMLElement>(
      "[aria-invalid='true']",
    );
    (firstInvalid ?? alertRef.current)?.focus();
  }, [state]);

  if (state.status === "success" && success) {
    return (
      <div ref={successRef} role="status" className="stack">
        {success(state.message ?? "")}
      </div>
    );
  }

  return (
    <FormStateContext value={state}>
      <form
        ref={formRef}
        action={formAction}
        className={className}
        noValidate
        aria-label={ariaLabel}
      >
        {state.status === "error" && (
          <div
            ref={alertRef}
            tabIndex={-1}
            role="alert"
            className="alert alert-error"
          >
            {state.message}
          </div>
        )}
        {state.status === "success" && state.message && (
          <div role="status" className="alert alert-success">
            {state.message}
          </div>
        )}
        {children}
      </form>
    </FormStateContext>
  );
}

export const useFormState = () => useContext(FormStateContext);

function useField(name: string, defaultValue?: string) {
  const state = useContext(FormStateContext);
  const id = useId();
  return {
    id,
    error: state.errors?.[name],
    value: state.values?.[name] ?? defaultValue,
    describedBy: (hint?: ReactNode, error?: string) =>
      [hint && `${id}-hint`, error && `${id}-error`]
        .filter(Boolean)
        .join(" ") || undefined,
  };
}

type FieldProps = {
  name: string;
  label: string;
  hint?: ReactNode;
  defaultValue?: string;
  required?: boolean;
};

function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {!required && <span className="hint"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  name,
  label,
  hint,
  defaultValue,
  required = true,
  ...input
}: FieldProps & Omit<ComponentProps<"input">, "name" | "defaultValue">) {
  const field = useField(name, defaultValue);
  return (
    <FieldShell {...field} label={label} hint={hint} required={required}>
      <input
        id={field.id}
        name={name}
        className="input"
        defaultValue={field.value}
        key={field.value}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.describedBy(hint, field.error)}
        aria-required={required || undefined}
        {...input}
      />
    </FieldShell>
  );
}

export function TextArea({
  name,
  label,
  hint,
  defaultValue,
  required = true,
  ...textarea
}: FieldProps & Omit<ComponentProps<"textarea">, "name" | "defaultValue">) {
  const field = useField(name, defaultValue);
  return (
    <FieldShell {...field} label={label} hint={hint} required={required}>
      <textarea
        id={field.id}
        name={name}
        className="input"
        defaultValue={field.value}
        key={field.value}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.describedBy(hint, field.error)}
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
        aria-describedby={field.describedBy(hint, field.error)}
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
  const submitted = useContext(FormStateContext).values;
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
          aria-describedby={field.error ? `${field.id}-error` : undefined}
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
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {field.error && <p className="field-error">{field.error}</p>}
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
