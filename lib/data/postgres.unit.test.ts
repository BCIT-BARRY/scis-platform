import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";
import { expect, test, vi } from "vitest";
import { likePattern, postgresRepo } from "./postgres";

const database = vi.hoisted(() => ({
  execute: vi.fn<(query: unknown) => Promise<unknown[]>>(async () => []),
}));

vi.mock("@/lib/db/client", () => ({ db: () => database }));

const compiled = (call: number) =>
  new PgDialect().sqlToQuery(database.execute.mock.calls[call][0] as SQL);

test("search text is matched literally, not as LIKE wildcards", () => {
  expect(likePattern(" 100%_off\\ ")).toBe("%100\\%\\_off\\\\%");
  expect(likePattern("tool")).toBe("%tool%");
});

test("NUL bytes are dropped because Postgres rejects them in text", () => {
  expect(likePattern("to\u0000ol")).toBe("%tool%");
  expect(likePattern("\u0000")).toBe("%%");
});

test("an admin email is inserted lowercased as a bound parameter, once", async () => {
  database.execute.mockClear();
  await postgresRepo().addAdminEmail("Pat@Example.test");

  const { sql, params } = compiled(0);
  expect(sql).toMatch(/^INSERT INTO admin_emails \(email\) VALUES \(\$1\)/);
  expect(sql).toContain("ON CONFLICT DO NOTHING");
  expect(params).toEqual(["pat@example.test"]);
});

test("pending invites are the listed emails whose profile is not an admin yet", async () => {
  database.execute.mockClear();
  database.execute.mockResolvedValueOnce([
    { email: "pat@example.test" },
    { email: "sam@example.test" },
  ]);

  expect(await postgresRepo().pendingInvites()).toEqual([
    "pat@example.test",
    "sam@example.test",
  ]);
  expect(compiled(0).sql).toContain("p.role <> 'admin'");
});
