import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "./route";

const alertError = vi.hoisted(() => vi.fn());
vi.mock("@/lib/error-alert", () => ({ alertError }));

const post = (
  body: string,
  headers: Record<string, string> = { origin: "https://scis.example.org" },
) =>
  POST(
    new Request("https://scis.example.org/api/error-report", {
      method: "POST",
      headers,
      body,
    }),
  );

const valid = JSON.stringify({
  name: "TypeError",
  digest: "abc123",
  path: "/events",
});

beforeEach(() => {
  alertError.mockReset().mockResolvedValue(true);
});

test("a valid report returns 204 and alerts as a client error", async () => {
  const response = await post(valid);
  expect(response.status).toBe(204);
  expect(alertError).toHaveBeenCalledWith({
    source: "client",
    name: "TypeError",
    digest: "abc123",
    path: "/events",
  });
});

test("extra fields are dropped before alerting", async () => {
  await post(
    JSON.stringify({ name: "E", path: "/", cookie: "sid=1", message: "pat" }),
  );
  expect(alertError.mock.calls[0][0]).toEqual({
    source: "client",
    name: "E",
    path: "/",
  });
});

test("a report from another origin is refused", async () => {
  const response = await post(valid, { origin: "https://evil.example.com" });
  expect(response.status).toBe(403);
  expect(alertError).not.toHaveBeenCalled();
});

test("the same origin is accepted", async () => {
  const response = await post(valid, { origin: "https://scis.example.org" });
  expect(response.status).toBe(204);
});

test("invalid JSON and wrong shapes return 400", async () => {
  expect((await post("not json")).status).toBe(400);
  expect((await post(JSON.stringify({ name: 1 }))).status).toBe(400);
  expect(alertError).not.toHaveBeenCalled();
});

test("an oversized body returns 413", async () => {
  const response = await post("x".repeat(2000));
  expect(response.status).toBe(413);
  expect(alertError).not.toHaveBeenCalled();
});

test("an alert failure still returns 204", async () => {
  alertError.mockRejectedValue(new Error("smtp down"));
  expect((await post(valid)).status).toBe(204);
});

test("a report with no origin and no same origin fetch header is refused", async () => {
  expect((await post(valid, {})).status).toBe(403);
});

test("a same origin fetch header without origin is accepted", async () => {
  expect((await post(valid, { "sec-fetch-site": "same-origin" })).status).toBe(
    204,
  );
});

test("markup in the name or a query in the path is refused", async () => {
  const name = JSON.stringify({ name: "<b>Pay</b>", path: "/" });
  const path = JSON.stringify({ name: "Error", path: "/x?y=1" });
  expect((await post(name)).status).toBe(400);
  expect((await post(path)).status).toBe(400);
  expect(alertError).not.toHaveBeenCalled();
});
