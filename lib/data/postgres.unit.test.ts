import { expect, test } from "vitest";
import { likePattern } from "./postgres";

test("search text is matched literally, not as LIKE wildcards", () => {
  expect(likePattern(" 100%_off\\ ")).toBe("%100\\%\\_off\\\\%");
  expect(likePattern("tool")).toBe("%tool%");
});

test("NUL bytes are dropped because Postgres rejects them in text", () => {
  expect(likePattern("to\u0000ol")).toBe("%tool%");
  expect(likePattern("\u0000")).toBe("%%");
});
