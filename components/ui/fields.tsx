"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/site/Decor";
import { MASKS } from "@/lib/input";
import {
  LOGIN_PASSWORD_MAX,
  PASSWORD_MAX,
  PASSWORD_RULES,
} from "@/lib/validation";
import { useField } from "./form-context";
import { TextField, type TextFieldProps } from "./form";

type Preset = Omit<TextFieldProps, "name" | "label"> & {
  name?: string;
  label?: string;
};

export function EmailField({ label = "Email", ...props }: Preset) {
  return (
    <TextField
      name="email"
      label={label}
      type="email"
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      mask={MASKS.email}
      {...props}
    />
  );
}

export function NameField({ label = "Full name", ...props }: Preset) {
  return (
    <TextField
      name="name"
      label={label}
      autoComplete="name"
      autoCapitalize="words"
      mask={MASKS.name}
      {...props}
    />
  );
}

export function PostalCodeField({ label = "Postal code", ...props }: Preset) {
  return (
    <TextField
      name="postalCode"
      label={label}
      autoComplete="postal-code"
      autoCapitalize="characters"
      autoCorrect="off"
      spellCheck={false}
      maxLength={7}
      mask={MASKS.postalCode}
      {...props}
    />
  );
}

export function PasswordField({
  name = "password",
  label = "Password",
  current = false,
  showRules = false,
  matches,
  ...props
}: Preset & { current?: boolean; showRules?: boolean; matches?: string }) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const selection = useRef<[number | null, number | null]>([null, null]);
  const field = useField(name);
  const other = useField(matches ?? name);
  const matching = !!matches && field.live !== "" && field.live === other.live;

  useEffect(() => {
    const [start, end] = selection.current;
    if (start === null || end === null) return;
    const frame = requestAnimationFrame(() =>
      input.current?.setSelectionRange(start, end),
    );
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  function toggle() {
    const { current } = input;
    if (current) {
      selection.current = [current.selectionStart, current.selectionEnd];
    }
    setVisible((shown) => !shown);
  }

  const meta = (showRules || matches || capsLock) && (
    <>
      {showRules && (
        <ul className="rules" aria-label="Password requirements">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.met(field.live);
            return (
              <li
                key={rule.label}
                data-state={met ? "met" : field.error ? "failed" : "idle"}
              >
                <span className="rule-mark" aria-hidden="true">
                  {met && <Icon name="check" size={14} />}
                </span>
                {rule.label}
                {met && <span className="visually-hidden"> (done)</span>}
              </li>
            );
          })}
        </ul>
      )}
      {matches && (
        <p className="rule-match" role="status">
          {matching && (
            <>
              <Icon name="check" size={16} />
              Passwords match
            </>
          )}
        </p>
      )}
      {capsLock && (
        <p className="caps-warning" role="status">
          Caps Lock is on
        </p>
      )}
    </>
  );

  return (
    <TextField
      ref={input}
      name={name}
      label={label}
      type={visible ? "text" : "password"}
      autoComplete={current ? "current-password" : "new-password"}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      maxLength={current ? LOGIN_PASSWORD_MAX : PASSWORD_MAX}
      meta={meta || undefined}
      errorHidden={showRules}
      onKeyDown={(event) => setCapsLock(event.getModifierState("CapsLock"))}
      onKeyUp={(event) => setCapsLock(event.getModifierState("CapsLock"))}
      onBlur={() => setCapsLock(false)}
      adornment={
        <button
          type="button"
          className="input-toggle"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggle}
        >
          <Icon name={visible ? "eyeOff" : "eye"} size={22} />
        </button>
      }
      {...props}
    />
  );
}
