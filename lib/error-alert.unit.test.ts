import { beforeEach, expect, test, vi } from "vitest";

const sendEmail = vi.hoisted(() => vi.fn());
vi.mock("@/lib/email", () => ({ sendEmail }));

import {
  alertError,
  errorPath,
  errorSignature,
  resetErrorAlerts,
  shouldAlert,
} from "./error-alert";

const report = {
  source: "server" as const,
  name: "TypeError",
  digest: "abc123",
  path: "/events",
};

beforeEach(() => {
  resetErrorAlerts();
  sendEmail.mockReset().mockResolvedValue(true);
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("ADMIN_EMAILS", "admin@example.org, second@example.org");
});

test("the same signature alerts once per hour", () => {
  const start = 1_000_000;
  expect(shouldAlert("a", start)).toBe(true);
  expect(shouldAlert("a", start + 59 * 60 * 1000)).toBe(false);
  expect(shouldAlert("b", start + 1000)).toBe(true);
  expect(shouldAlert("a", start + 61 * 60 * 1000)).toBe(true);
});

test("a flood of distinct signatures is capped per hour", () => {
  const sent = Array.from({ length: 15 }, (_, i) => shouldAlert(`s${i}`, 5000));
  expect(sent.filter(Boolean)).toHaveLength(10);
});

test("the signature uses the digest, else the path", () => {
  expect(errorSignature(report)).toBe(errorSignature({ ...report }));
  expect(errorSignature(report)).not.toBe(
    errorSignature({ ...report, digest: "other" }),
  );
  const noDigest = { source: report.source, name: report.name, path: "/" };
  expect(errorSignature(noDigest)).not.toBe(
    errorSignature({ ...noDigest, path: "/about" }),
  );
});

test("the path drops the query string and odd characters", () => {
  expect(errorPath("/events?email=pat@example.org&token=secret")).toBe(
    "/events",
  );
  expect(errorPath("/a<script>b")).toBe("/ascriptb");
});

test("an alert emails every admin without personal data", async () => {
  expect(await alertError(report)).toBe(true);
  expect(sendEmail).toHaveBeenCalledTimes(2);
  expect(sendEmail.mock.calls.map(([m]) => m.to)).toEqual([
    "admin@example.org",
    "second@example.org",
  ]);
  const message = JSON.stringify(sendEmail.mock.calls[0][0]);
  expect(message).toContain("abc123");
  expect(message).not.toContain("token");
});

test("a repeat of the same error sends no second email", async () => {
  await alertError(report);
  sendEmail.mockClear();
  expect(await alertError(report)).toBe(false);
  expect(sendEmail).not.toHaveBeenCalled();
});

test("outside production nothing is sent", async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  expect(await alertError(report)).toBe(false);
  expect(sendEmail).not.toHaveBeenCalled();
});

test("without admin emails nothing is sent", async () => {
  vi.stubEnv("ADMIN_EMAILS", "");
  expect(await alertError(report)).toBe(false);
  expect(sendEmail).not.toHaveBeenCalled();
});
