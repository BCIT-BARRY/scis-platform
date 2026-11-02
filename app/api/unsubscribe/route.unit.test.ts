import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyDb, memoryRepo } from "@/lib/data/memory";
import { unsubscribeToken } from "@/lib/unsubscribe";

const repo = vi.hoisted(() => ({ current: undefined as unknown }));
vi.mock("@/lib/data/index", () => ({
  repo: new Proxy({}, { get: (_, key) => (repo.current as never)[key] }),
}));

const { POST } = await import("./route");

const post = (token: string) =>
  POST(
    new Request(`http://localhost/api/unsubscribe?t=${token}`, {
      method: "POST",
      body: "List-Unsubscribe=One-Click",
    }),
  );

beforeEach(() => {
  vi.stubEnv("SESSION_SECRET", "test-secret");
  repo.current = memoryRepo(emptyDb());
});
afterEach(() => vi.unstubAllEnvs());

test("a signed token turns update emails off for that account", async () => {
  const r = repo.current as ReturnType<typeof memoryRepo>;
  const user = await r.createUser({
    name: "Pat",
    email: "pat@example.org",
    role: "supporter",
    postalCode: "V8X 2P6",
  });

  const response = await post(unsubscribeToken("PAT@example.org")!);

  expect(response.status).toBe(200);
  expect((await r.getUser(user.id))?.emailUpdates).toBe(false);
  expect(await r.suppressedEmails(["pat@example.org"])).toEqual(
    new Set(["pat@example.org"]),
  );
});

test("a guest with no account is suppressed too", async () => {
  const r = repo.current as ReturnType<typeof memoryRepo>;

  const response = await post(unsubscribeToken("Guest@example.org")!);

  expect(response.status).toBe(200);
  expect(
    await r.suppressedEmails(["guest@example.org", "other@example.org"]),
  ).toEqual(new Set(["guest@example.org"]));
});

test("a tampered token is rejected and changes nothing", async () => {
  const r = repo.current as ReturnType<typeof memoryRepo>;
  const user = await r.createUser({
    name: "Pat",
    email: "pat@example.org",
    role: "supporter",
    postalCode: "V8X 2P6",
  });

  const response = await post(`${unsubscribeToken("pat@example.org")}x`);

  expect(response.status).toBe(400);
  expect((await r.getUser(user.id))?.emailUpdates).toBe(true);
  expect(await r.suppressedEmails(["pat@example.org"])).toEqual(new Set());
});
