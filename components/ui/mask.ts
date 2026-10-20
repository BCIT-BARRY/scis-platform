import type { FocusEvent, FormEvent } from "react";
import { caretAfterFormat, type Mask } from "@/lib/input";

export function maskProps(mask?: Mask) {
  if (!mask) return {};
  const { filter, blur } = mask;
  const format = mask.format ?? filter;
  return {
    ref(input: HTMLInputElement | null) {
      if (!input || !filter) return;
      const block = (event: InputEvent) => {
        const clean = event.data && filter(event.data);
        if (clean === null || clean === event.data) return;
        event.preventDefault();
        if (clean) document.execCommand("insertText", false, clean);
      };
      input.addEventListener("beforeinput", block);
      return () => input.removeEventListener("beforeinput", block);
    },
    onInput(event: FormEvent<HTMLInputElement>) {
      const input = event.currentTarget;
      const next = format?.(input.value);
      if (next === undefined || next === input.value) return;
      const { value, selectionStart } = input;
      input.value = next;
      if (selectionStart === null || !filter) return;
      const caret = caretAfterFormat(
        value,
        selectionStart,
        next,
        (char) => filter(char) !== "",
      );
      input.setSelectionRange(caret, caret);
    },
    onBlur(event: FocusEvent<HTMLInputElement>) {
      const input = event.currentTarget;
      const next = blur?.(input.value);
      if (next !== undefined && next !== input.value) input.value = next;
    },
  };
}
