import { expect, test } from "vitest";
import { likePattern } from "./postgres";

test("search text is matched literally, not as LIKE wildcards", () => {
  expect(likePattern(" 100%_off\\ ")).toBe("%100\\%\\_off\\\\%");
  expect(likePattern("tool")).toBe("%tool%");
});
