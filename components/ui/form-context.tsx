"use client";

import { createContext, useContext, useId, type ReactNode } from "react";
import { initialFormState, type FormState } from "@/lib/forms";

export type FormView = {
  state: FormState;
  errors: Record<string, string | undefined>;
  values: Record<string, string> | undefined;
};

export const FormContext = createContext<FormView>({
  state: initialFormState,
  errors: {},
  values: undefined,
});

export function useField(name: string, defaultValue?: string) {
  const { state, errors, values } = useContext(FormContext);
  const id = useId();
  const submitted = state.values?.[name] ?? defaultValue;
  const error = name in errors ? errors[name] : state.errors?.[name];
  return {
    id,
    error,
    value: submitted,
    live: values?.[name] ?? submitted ?? "",
    describedBy: (parts: { hint?: ReactNode; meta?: ReactNode }) =>
      [
        parts.hint && `${id}-hint`,
        parts.meta && `${id}-meta`,
        error && `${id}-error`,
      ]
        .filter(Boolean)
        .join(" ") || undefined,
  };
}

export function FieldShell({
  id,
  label,
  hint,
  meta,
  error,
  required,
  errorHidden,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  meta?: ReactNode;
  error?: string;
  required?: boolean;
  errorHidden?: boolean;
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
        <p
          id={`${id}-error`}
          className={`field-error${errorHidden ? " visually-hidden" : ""}`}
        >
          {error}
        </p>
      )}
      {meta && <div id={`${id}-meta`}>{meta}</div>}
    </div>
  );
}
