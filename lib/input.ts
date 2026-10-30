export const stripWhitespace = (value: string) => value.replace(/\s+/g, "");

export const collapseSpaces = (value: string) =>
  value.trim().replace(/\s+/g, " ");

const unseen = /[\u200B-\u200D\uFEFF]|(?![\t\n\r])\p{Cc}/gu;

export const cleanLine = (value: string) =>
  collapseSpaces(value.replace(unseen, ""));

export const cleanBlock = (value: string) =>
  value
    .replace(unseen, "")
    .split(/\r\n|\r|\n/)
    .map(collapseSpaces)
    .filter(Boolean)
    .join("\n");

const postalCharacters = (value: string) =>
  value.replace(/[^a-z0-9]/gi, "").toUpperCase();

export function formatPostalCode(value: string) {
  const code = postalCharacters(value).slice(0, 6);
  return code.length > 3 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
}

export type Mask = {
  filter?: (value: string) => string;
  format?: (value: string) => string;
  blur?: (value: string) => string;
};

export const MASKS = {
  name: { blur: cleanLine },
  email: { filter: stripWhitespace },
  postalCode: { filter: postalCharacters, format: formatPostalCode },
  wholeNumber: { filter: (value: string) => value.replace(/\D/g, "") },
} satisfies Record<string, Mask>;

export function caretAfterFormat(
  before: string,
  caret: number,
  after: string,
  keeps: (char: string) => boolean,
) {
  let remaining = [...before.slice(0, caret)].filter(keeps).length;
  if (!remaining) return 0;
  for (let index = 0; index < after.length; index++) {
    if (keeps(after[index]) && --remaining === 0) return index + 1;
  }
  return after.length;
}
