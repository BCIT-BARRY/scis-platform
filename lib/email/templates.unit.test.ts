import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const TEMPLATES = {
  confirmation: /\{\{\s*\.ConfirmationURL\s*\}\}/,
  recovery: /\{\{\s*\.ConfirmationURL\s*\}\}/,
  magic_link: /\{\{\s*\.ConfirmationURL\s*\}\}/,
  email_change: /\{\{\s*\.ConfirmationURL\s*\}\}/,
  invite: /\{\{\s*\.ConfirmationURL\s*\}\}/,
  reauthentication: /\{\{\s*\.Token\s*\}\}/,
};

test.each(Object.entries(TEMPLATES))(
  "the %s template exists, carries its link or code and is wired in config.toml",
  (name, placeholder) => {
    const path = `supabase/templates/${name}.html`;
    expect(existsSync(path)).toBe(true);
    expect(readFileSync(path, "utf8")).toMatch(placeholder);
    expect(readFileSync("supabase/config.toml", "utf8")).toContain(
      `content_path = "./${path}"`,
    );
  },
);

test("local Supabase matches the password rule and throttles auth emails", () => {
  const config = readFileSync("supabase/config.toml", "utf8");

  expect(config).toContain("minimum_password_length = 8");
  expect(config).toMatch(/\[auth\.email\][\s\S]*?max_frequency = "60s"/);
});
