import { existsSync, readFileSync, statSync } from "node:fs";
import { expect, test } from "vitest";
import { AUTH_TEMPLATES, authTemplateHtml } from "./auth-templates";

const variable = (name: string) => new RegExp(`\\{\\{\\s*\\.${name}\\s*\\}\\}`);

const TEMPLATES = {
  confirmation: variable("TokenHash"),
  recovery: variable("TokenHash"),
  magic_link: variable("TokenHash"),
  email_change: variable("TokenHash"),
  invite: variable("TokenHash"),
  reauthentication: variable("Token"),
  password_changed_notification: variable("Email"),
  email_changed_notification: variable("OldEmail"),
  phone_changed_notification: variable("Phone"),
  identity_linked_notification: variable("Provider"),
  identity_unlinked_notification: variable("Provider"),
  mfa_factor_enrolled_notification: variable("FactorType"),
  mfa_factor_unenrolled_notification: variable("FactorType"),
};

const config = readFileSync("supabase/config.toml", "utf8");

test("every auth template is declared once", () => {
  expect(Object.keys(AUTH_TEMPLATES).sort()).toEqual(
    Object.keys(TEMPLATES).sort(),
  );
});

test.each(Object.entries(TEMPLATES))(
  "the %s template exists, carries its variable and is wired in config.toml",
  (name, placeholder) => {
    const path = `supabase/templates/${name}.html`;
    expect(existsSync(path)).toBe(true);
    expect(readFileSync(path, "utf8")).toMatch(placeholder);
    expect(config).toContain(`content_path = "./${path}"`);
    expect(config).toContain(`subject = "${AUTH_TEMPLATES[name].subject}"`);
  },
);

test.each(Object.keys(TEMPLATES))(
  "the %s file is the output of pnpm email:templates",
  (name) => {
    expect(readFileSync(`supabase/templates/${name}.html`, "utf8")).toBe(
      authTemplateHtml(name),
    );
  },
);

test.each(
  Object.keys(TEMPLATES).filter((name) => name.endsWith("_notification")),
)(
  "the %s notification is enabled and links to the password reset page",
  (name) => {
    const type = name.replace(/_notification$/, "");
    expect(config).toMatch(
      new RegExp(
        `\\[auth\\.email\\.notification\\.${type}\\]\\s+enabled = true`,
      ),
    );
    expect(readFileSync(`supabase/templates/${name}.html`, "utf8")).toContain(
      'href="{{ .SiteURL }}/reset-password"',
    );
  },
);

test("the invite email is for staff and links through /auth/confirm to the set password form", () => {
  const html = readFileSync("supabase/templates/invite.html", "utf8");

  expect(AUTH_TEMPLATES.invite.subject).toBe(
    "You've been invited to join Sharing & Circular as staff",
  );
  expect(html).toContain(
    "been invited to join Sharing &amp; Circular as staff",
  );
  expect(html).toContain(
    'href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=invite&amp;next=/reset-password/update?invite=1"',
  );
});

test.each(Object.keys(TEMPLATES))(
  "the %s template is accessible and loads brand images from the site",
  (name) => {
    const html = readFileSync(`supabase/templates/${name}.html`, "utf8");

    expect(html).toContain('<html lang="en"');
    expect(html).toContain('src="{{ .SiteURL }}/email/wordmark@2x.png"');
    expect(html).toContain('alt="Sharing &amp; Circular"');
    expect(html).toContain('role="presentation"');
    expect(html).toContain("prefers-color-scheme:dark");
    expect(html).not.toContain("<svg");
    for (const [tag] of html.matchAll(/<img [^>]*>/g)) {
      expect(tag).toMatch(/width="\d+" height="\d+" alt="/);
    }
  },
);

test("email images exist and stay small", () => {
  for (const file of [
    "wordmark@2x.png",
    "seal@2x.png",
    "squiggle@2x.png",
    "hero-warm@2x.jpg",
    "hero-calm@2x.jpg",
  ]) {
    expect(statSync(`public/email/${file}`).size).toBeLessThan(40_000);
  }
});

test("visible template copy has no dashes and short sentences", () => {
  const copy = Object.values(AUTH_TEMPLATES).flatMap((spec) => [
    spec.heading,
    spec.eyebrow,
    spec.reason,
    spec.ignore ?? "",
    ...spec.paragraphs,
  ]);

  for (const text of copy) {
    expect(text).not.toMatch(/[–—]/);
    expect(text).not.toMatch(/\p{L}-\p{L}/u);
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      expect(sentence.split(/\s+/).length).toBeLessThanOrEqual(25);
    }
  }
});

test("local Supabase matches the password rule and throttles auth emails", () => {
  expect(config).toContain("minimum_password_length = 8");
  expect(config).toMatch(/\[auth\.email\][\s\S]*?max_frequency = "60s"/);
});

test("the footer address opens Google Maps in a new tab", () => {
  expect(authTemplateHtml("recovery")).toContain(
    'href="https://www.google.com/maps/search/?api=1&amp;query=1308%20Merritt%20Street%2C%20Victoria%2C%20BC%20V8X%202P6" target="_blank" rel="noopener noreferrer"',
  );
});
