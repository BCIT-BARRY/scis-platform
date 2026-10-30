import { beforeEach, expect, test, vi } from "vitest";

const request = vi.hoisted(() => ({ ip: "203.0.113.1" }));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers({ "x-real-ip": request.ip })),
}));

import { throttled } from "./throttle";

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
  request.ip = `203.0.113.${Math.floor(Math.random() * 250)}`;
});

test("one address is stopped after the per minute limit", async () => {
  vi.stubEnv("THROTTLE_IP_MAX", "3");
  const results = [];
  for (let n = 0; n < 5; n++) results.push(await throttled("contact"));
  expect(results).toEqual([false, false, false, true, true]);
});

test("the limit resets after a minute", async () => {
  vi.useFakeTimers();
  vi.stubEnv("THROTTLE_IP_MAX", "1");
  expect(await throttled("contact")).toBe(false);
  expect(await throttled("contact")).toBe(true);
  vi.advanceTimersByTime(61 * 1000);
  expect(await throttled("contact")).toBe(false);
});

test("one email is stopped per scope from one address, ignoring case", async () => {
  vi.stubEnv("THROTTLE_EMAIL_MAX", "2");
  const email = `${crypto.randomUUID()}@example.test`;
  expect(await throttled("reset", email)).toBe(false);
  expect(await throttled("reset", email.toUpperCase())).toBe(false);
  expect(await throttled("reset", email)).toBe(true);
  expect(await throttled("signup", email)).toBe(false);
});

test("someone else hammering an email does not lock out its owner", async () => {
  vi.stubEnv("THROTTLE_EMAIL_MAX", "1");
  const email = `${crypto.randomUUID()}@example.test`;
  request.ip = "198.51.100.7";
  await throttled("reset", email);
  expect(await throttled("reset", email)).toBe(true);
  request.ip = "198.51.100.8";
  expect(await throttled("reset", email)).toBe(false);
});

test("spoofed forwarded headers share one bucket instead of skipping the limit", async () => {
  const { headers } = await import("next/headers");
  vi.stubEnv("THROTTLE_IP_MAX", "1");
  vi.mocked(headers)
    .mockResolvedValueOnce(
      new Headers({ "x-forwarded-for": "1.2.3.4" }) as never,
    )
    .mockResolvedValueOnce(
      new Headers({ "x-forwarded-for": "5.6.7.8" }) as never,
    );
  expect(await throttled(`spoof-${crypto.randomUUID()}`)).toBe(false);
  expect(await throttled(`spoof-${crypto.randomUUID()}`)).toBe(true);
});

test("one email has an overall cap across addresses", async () => {
  vi.stubEnv("THROTTLE_EMAIL_TOTAL_MAX", "2");
  const email = `${crypto.randomUUID()}@example.test`;
  for (const ip of ["198.51.100.1", "198.51.100.2"]) {
    request.ip = ip;
    expect(await throttled("reset", email)).toBe(false);
  }
  request.ip = "198.51.100.3";
  expect(await throttled("reset", email)).toBe(true);
});

test("refused requests from one address cannot fill the overall email cap", async () => {
  vi.stubEnv("THROTTLE_EMAIL_MAX", "1");
  vi.stubEnv("THROTTLE_EMAIL_TOTAL_MAX", "2");
  const email = `${crypto.randomUUID()}@example.test`;
  request.ip = "198.51.100.20";
  expect(await throttled("reset", email)).toBe(false);
  for (let n = 0; n < 5; n++)
    expect(await throttled("reset", email)).toBe(true);
  request.ip = "198.51.100.21";
  expect(await throttled("reset", email)).toBe(false);
});
