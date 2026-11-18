import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
const batchSend = vi.hoisted(() => vi.fn());
const network = vi.hoisted(() => ({ down: false }));
vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: (...args: unknown[]) => {
        if (network.down) throw new TypeError("network");
        return send(...args);
      },
    };
    batch = { send: batchSend };
  },
}));

async function load(env: Record<string, string> = {}) {
  vi.resetModules();
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("EMAIL_DOMAIN", "example.org");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example.org");
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return import("./email");
}

const base = {
  to: "pat@example.org",
  subject: "Hello",
  text: "Hi Pat.",
};

beforeEach(() => {
  network.down = false;
  send.mockReset().mockResolvedValue({ data: {}, error: null });
  batchSend.mockReset().mockResolvedValue({ data: [], error: null });
});
afterEach(() => vi.unstubAllEnvs());

test.each([
  ["account", "Sharing & Circular <no-reply@example.org>"],
  ["notice", "Sharing & Circular <no-reply@example.org>"],
  ["receipt", "Sharing & Circular Receipts <receipts@example.org>"],
  ["contact", "Sharing & Circular <no-reply@example.org>"],
] as const)(
  "%s mail is sent from the right address and tagged",
  async (category, from) => {
    const { sendEmail } = await load();
    await sendEmail({ ...base, category });

    const [payload] = send.mock.calls[0];
    expect(payload.from).toBe(from);
    expect(payload.replyTo).toBe(
      "Sharing & Circular Support <support@example.org>",
    );
    expect(payload.tags).toEqual([{ name: "category", value: category }]);
  },
);

test.each(["RESEND_API_KEY", "EMAIL_DOMAIN"])(
  "production refuses to send without %s",
  async (name) => {
    const { sendEmail } = await load({ VERCEL_ENV: "production", [name]: "" });

    await expect(sendEmail({ ...base, category: "account" })).rejects.toThrow(
      `${name} is not set`,
    );
    expect(send).not.toHaveBeenCalled();
  },
);

test("a configured key without a domain fails outside production too", async () => {
  const { sendEmail } = await load({ EMAIL_DOMAIN: "" });

  await expect(sendEmail({ ...base, category: "account" })).rejects.toThrow(
    "EMAIL_DOMAIN is not set",
  );
});

test("an explicit reply to wins over the support address", async () => {
  const { sendEmail } = await load();
  await sendEmail({ ...base, category: "contact", replyTo: "visitor@x.test" });

  expect(send.mock.calls[0][0].replyTo).toBe("visitor@x.test");
});

test("every message carries html and text with absolute links and a button", async () => {
  const { sendEmail } = await load();
  await sendEmail({
    ...base,
    text: "Open /organizer now.",
    category: "notice",
    action: { label: "Manage initiative", href: "/organizer/x" },
  });

  const { html, text } = send.mock.calls[0][0];
  expect(html).toContain("<table");
  expect(html).toContain('href="https://site.example.org/organizer/x"');
  expect(html).toContain("https://site.example.org/email/seal@2x.png");
  expect(html).toContain("Reply to this email to reach our team.");
  expect(text).toContain("Open /organizer now.");
  expect(text).toContain(
    "Manage initiative: https://site.example.org/organizer/x",
  );
  expect(text).toContain("Reply to this email to reach our team.");
});

test("user content is html escaped", async () => {
  const { sendEmail } = await load();
  await sendEmail({
    ...base,
    text: `<script>alert("x")</script> & friends`,
    category: "contact",
  });

  const { html, text } = send.mock.calls[0][0];
  expect(html).not.toContain("<script>");
  expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
  expect(text).toContain("<script>");
});

test("links typed by a visitor stay plain escaped text", async () => {
  const { sendEmail } = await load();
  await sendEmail({
    ...base,
    text: `Pat (pat@example.org) wrote:

Visit https://evil.example.com/pay now & see /organizer`,
    category: "contact",
  });

  const { html, text } = send.mock.calls[0][0];
  expect(html).not.toContain('<a href="https://evil');
  expect(html).toContain(
    "Visit https://evil.example.com/pay now &amp; see /organizer",
  );
  expect(text).toContain("see /organizer");
});

test("supporter notices carry a List-Unsubscribe header and a footer line", async () => {
  const { sendEmail } = await load();
  await sendEmail({ ...base, category: "notice", unsubscribe: true });
  await sendEmail({ ...base, category: "notice" });

  const [withHeader, without] = send.mock.calls.map(([payload]) => payload);
  const oneClick =
    /^<(https:\/\/site\.example\.org\/api\/unsubscribe\?t=[\w.-]+)>, /;
  expect(withHeader.headers["List-Unsubscribe"]).toMatch(oneClick);
  expect(withHeader.headers["List-Unsubscribe"]).toContain(
    "<mailto:support@example.org?subject=unsubscribe>",
  );
  expect(withHeader.headers["List-Unsubscribe-Post"]).toBe(
    "List-Unsubscribe=One-Click",
  );
  expect(withHeader.text).toContain(
    "reply to this email with the word unsubscribe, or open https://site.example.org/unsubscribe?t=",
  );
  expect(withHeader.html).toContain(
    '<a href="https://site.example.org/unsubscribe?t=',
  );
  expect(without.headers).toBeUndefined();
  expect(without.text).not.toContain("unsubscribe");
});

test("without a signing secret the unsubscribe falls back to the mailto only", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SESSION_SECRET", "");
  vi.stubEnv("VERCEL_ENV", "preview");
  const { sendEmail } = await load();
  await sendEmail({ ...base, category: "notice", unsubscribe: true });

  const [{ headers, text }] = send.mock.calls[0];
  expect(headers).toEqual({
    "List-Unsubscribe": "<mailto:support@example.org?subject=unsubscribe>",
  });
  expect(text).toContain("with the word unsubscribe.");
});

test("a batch is sent in chunks of 100 with the same content as single mail", async () => {
  const { sendEmailBatch } = await load();
  const messages = Array.from({ length: 250 }, (_, i) => ({
    ...base,
    to: `person${i}@example.org`,
    category: "notice" as const,
    unsubscribe: true,
  }));

  await sendEmailBatch(messages, "update-1");

  expect(batchSend.mock.calls.map(([payloads]) => payloads.length)).toEqual([
    100, 100, 50,
  ]);
  expect(batchSend.mock.calls.map(([, options]) => options)).toEqual([
    { idempotencyKey: "update-1-0" },
    { idempotencyKey: "update-1-100" },
    { idempotencyKey: "update-1-200" },
  ]);
  expect(batchSend.mock.calls[0][0][0]).toMatchObject({
    to: "person0@example.org",
    headers: { "List-Unsubscribe": expect.any(String) },
  });
  expect(send).not.toHaveBeenCalled();
});

test("a failed batch chunk is logged and the next chunk still goes out", async () => {
  const { sendEmailBatch } = await load();
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  batchSend
    .mockResolvedValueOnce({
      data: null,
      error: { name: "rate_limit_exceeded" },
    })
    .mockResolvedValueOnce({ data: [], error: null });

  await sendEmailBatch(
    Array.from({ length: 101 }, (_, i) => ({
      ...base,
      to: `p${i}@example.org`,
      category: "notice" as const,
    })),
  );

  expect(batchSend).toHaveBeenCalledTimes(2);
  expect(error.mock.calls.flat().join(" ")).toContain("rate_limit_exceeded");
  error.mockRestore();
});

test("without an API key a batch is logged, not sent", async () => {
  const { sendEmailBatch } = await load({ RESEND_API_KEY: "" });
  const info = vi.spyOn(console, "info").mockImplementation(() => {});

  await sendEmailBatch([
    { ...base, category: "notice" },
    { ...base, to: "lee@example.org", category: "notice" },
  ]);

  expect(batchSend).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledTimes(2);
  info.mockRestore();
});

test("the idempotency key reaches Resend", async () => {
  const { sendEmail } = await load();
  await sendEmail({
    ...base,
    category: "receipt",
    idempotencyKey: "receipt-1",
  });

  expect(send.mock.calls[0][1]).toEqual({ idempotencyKey: "receipt-1" });
});

test("a failed send is logged without the recipient or body and does not throw", async () => {
  const { sendEmail } = await load();
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  send.mockResolvedValue({
    data: null,
    error: { name: "rate_limit_exceeded" },
  });

  await expect(sendEmail({ ...base, category: "notice" })).resolves.toBe(false);
  network.down = true;
  await expect(sendEmail({ ...base, category: "notice" })).resolves.toBe(false);

  const logged = error.mock.calls.flat().join(" ");
  expect(logged).toContain("notice");
  expect(logged).toContain("rate_limit_exceeded");
  expect(logged).not.toContain("pat@example.org");
  expect(logged).not.toContain("Hi Pat");
  error.mockRestore();
});

test("without an API key mail is logged, not sent", async () => {
  const { sendEmail } = await load({ RESEND_API_KEY: "" });
  const info = vi.spyOn(console, "info").mockImplementation(() => {});

  await sendEmail({ ...base, category: "account" });

  expect(send).not.toHaveBeenCalled();
  expect(info.mock.calls.flat().join(" ")).toContain("Hi Pat.");
  info.mockRestore();
});

test("the README names the variables production requires", () => {
  const readme = readFileSync("README.md", "utf8");

  for (const name of ["RESEND_API_KEY", "EMAIL_DOMAIN", "SCIS_CONTACT_EMAIL"]) {
    expect(readme).toContain(name);
  }
});

test("the README lists every sender address", () => {
  const readme = readFileSync("README.md", "utf8");

  for (const local of ["no-reply", "receipts", "support"]) {
    expect(readme).toContain(`${local}@EMAIL_DOMAIN`);
  }
});

test("the layout is accessible, email safe and supports dark mode", async () => {
  const { sendEmail } = await load();
  await sendEmail({
    ...base,
    category: "notice",
    action: { label: "Open it", href: "/organizer" },
  });

  const { html } = send.mock.calls[0][0];
  expect(html).toContain('<html lang="en"');
  expect(html).toContain("prefers-color-scheme:dark");
  expect(html).toContain('name="color-scheme" content="light dark"');
  expect(html).not.toContain("<svg");
  expect(html).not.toContain("@import");
  expect(html).toMatch(/<h1[^>]*>Hi Pat\.<\/h1>/);
  expect(html).toContain("mso-padding-alt:14px 32px");
  expect(html).toContain("Sharing &amp; Circular Innovations Society");
  for (const [tag] of html.matchAll(/<img [^>]*>/g)) {
    expect(tag).toMatch(/width="\d+" height="\d+" alt="/);
  }
});

test("a receipt shows its summary block in html and text", async () => {
  const { sendEmail } = await load();
  await sendEmail({
    ...base,
    category: "receipt",
    heading: "Thank you.",
    details: [
      { label: "Amount", value: "$25.00", large: true },
      { label: "Initiative", value: "Tools <b>& more</b>" },
    ],
  });

  const { html, text } = send.mock.calls[0][0];
  expect(html).toContain("$25.00");
  expect(html).toContain("Tools &lt;b&gt;&amp; more&lt;/b&gt;");
  expect(text).toContain("Amount: $25.00");
  expect(text).toContain("Initiative: Tools <b>& more</b>");
  expect(text.indexOf("Thank you.")).toBeLessThan(text.indexOf("Hi Pat."));
});

test("warm mail is signed and contact mail is calm", async () => {
  const { sendEmail } = await load();
  await sendEmail({ ...base, category: "notice" });
  await sendEmail({ ...base, category: "contact" });
  await sendEmail({ ...base, category: "notice", tone: "calm" });

  const [warm, contact, calm] = send.mock.calls.map(([payload]) => payload);
  expect(warm.text).toContain("The Sharing & Circular team");
  expect(warm.html).toContain("hero-warm@2x.jpg");
  expect(contact.text).not.toContain("With thanks");
  expect(contact.html).toContain("hero-calm@2x.jpg");
  expect(calm.html).toContain("hero-calm@2x.jpg");
});
