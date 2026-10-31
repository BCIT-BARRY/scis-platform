import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyDb, memoryRepo } from "@/lib/data/memory";
import { postgresRepo } from "@/lib/data/postgres";
import type { Repo } from "@/lib/data/repo";

const DAY_MS = 24 * 60 * 60 * 1000;

const current = vi.hoisted(() => ({ repo: undefined as unknown as Repo }));
const database = vi.hoisted(() => {
  const values = vi.fn(async (...args: unknown[]) => void args);
  const where = vi.fn(async (...args: unknown[]) => void args);
  return {
    values,
    where,
    insert: vi.fn(() => ({ values })),
    delete: vi.fn(() => ({ where })),
  };
});

vi.mock("@/lib/db/client", () => ({ db: () => database }));
vi.mock("@/lib/data", () => ({
  repo: new Proxy(
    {},
    { get: (_, method) => current.repo[method as keyof Repo] },
  ),
}));

import { fromNext, fromNode, recordRequest } from "./request-log";

const request = (url: string, headers: Record<string, string> = {}) =>
  fromNext(new NextRequest(url, { method: "POST", headers }));

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => vi.useRealTimers());

const modes: [string, () => { read: () => Promise<unknown[]> }][] = [
  [
    "memory",
    () => {
      const db = emptyDb();
      current.repo = memoryRepo(db);
      return { read: async () => db.requestLog };
    },
  ],
  [
    "postgres",
    () => {
      current.repo = postgresRepo();
      return { read: async () => database.values.mock.calls.map((c) => c[0]) };
    },
  ],
];

test.each(modes)(
  "%s: a request keeps its method, path, status, address, agent and user",
  async (_, setup) => {
    const { read } = setup();
    await recordRequest(
      request("https://scis.test/admin/users?token=secret&q=a", {
        "x-vercel-forwarded-for": "203.0.113.7, 10.0.0.1",
        "x-real-ip": "198.51.100.1",
        "user-agent": "x".repeat(300),
        cookie: "scis_session=secret",
        authorization: "Bearer secret",
      }),
      200,
      "7f3c1c52-6a3e-4a52-9d57-5e8b2a1f0c11",
    );

    const [row] = await read();
    expect(row).toMatchObject({
      method: "POST",
      path: "/admin/users",
      status: 200,
      ip: "203.0.113.7",
      userAgent: "x".repeat(200),
      userId: "7f3c1c52-6a3e-4a52-9d57-5e8b2a1f0c11",
    });
    expect(JSON.stringify(row)).not.toMatch(/secret|token|cookie|Bearer/);
  },
);

test.each(modes)(
  "%s: the address falls back to x-real-ip and is empty without a trusted header",
  async (_, setup) => {
    const { read } = setup();
    await recordRequest(
      request("https://scis.test/a", { "x-real-ip": "198.51.100.1" }),
      200,
      null,
    );
    await recordRequest(
      request("https://scis.test/b", { "x-forwarded-for": "192.0.2.9" }),
      200,
      null,
    );

    expect(await read()).toMatchObject([
      { path: "/a", ip: "198.51.100.1" },
      { path: "/b", ip: null, userAgent: null },
    ]);
  },
);

test.each(modes)(
  "%s: assets and Next internals are skipped",
  async (_, setup) => {
    const { read } = setup();
    for (const path of [
      "/_next/static/chunks/app.js",
      "/_next/image",
      "/images/hero.png",
      "/favicon.ico",
      "/robots.txt",
    ]) {
      await recordRequest(request(`https://scis.test${path}`), 200, null);
    }

    expect(await read()).toEqual([]);
  },
);

test("memory: entries older than 30 days are deleted on the next insert", async () => {
  vi.useFakeTimers();
  const db = emptyDb();
  current.repo = memoryRepo(db);
  await recordRequest(request("https://scis.test/old"), 200, null);
  vi.advanceTimersByTime(30 * DAY_MS + 1000);
  await recordRequest(request("https://scis.test/new"), 200, null);

  expect(db.requestLog.map((r) => r.path)).toEqual(["/new"]);
});

test("postgres: each insert deletes rows older than 30 days", async () => {
  vi.useFakeTimers();
  current.repo = postgresRepo();
  await recordRequest(request("https://scis.test/a"), 200, null);

  const { sql, params } = new PgDialect().sqlToQuery(
    database.where.mock.calls[0][0] as SQL,
  );
  expect(sql).toContain('"created_at" <');
  expect(new Date(params[0] as string).getTime()).toBe(
    Date.now() - 30 * DAY_MS,
  );
});

test("a failed write never throws into the request", async () => {
  current.repo = {
    addRequestLog: vi.fn().mockRejectedValue(new Error("down")),
  } as unknown as Repo;
  vi.spyOn(console, "error").mockImplementation(() => undefined);

  await expect(
    recordRequest(request("https://scis.test/a"), 200, null),
  ).resolves.toBeUndefined();
});

test("memory: the list is newest first and filters by path prefix and status class", async () => {
  vi.useFakeTimers();
  const repo = memoryRepo(emptyDb());
  const entry = (path: string, status: number) =>
    repo.addRequestLog({
      method: "GET",
      path,
      status,
      ip: null,
      userAgent: null,
      userId: null,
    });
  await entry("/admin", 200);
  vi.advanceTimersByTime(1000);
  await entry("/admin/users", 404);
  vi.advanceTimersByTime(1000);
  await entry("/login", 404);

  const paths = async (filters: Parameters<Repo["listRequestLog"]>[0]) =>
    (await repo.listRequestLog(filters, 200)).map((r) => r.path);
  expect(await paths({})).toEqual(["/login", "/admin/users", "/admin"]);
  expect(await paths({ pathPrefix: "/admin" })).toEqual([
    "/admin/users",
    "/admin",
  ]);
  expect(await paths({ statusClass: 4 })).toEqual(["/login", "/admin/users"]);
  expect(await paths({ pathPrefix: "/admin", statusClass: 2 })).toEqual([
    "/admin",
  ]);
  expect(await repo.listRequestLog({}, 2)).toHaveLength(2);
});

test("a node request from the error hook drops the query and reads array headers", () => {
  const logged = fromNode({
    method: "GET",
    path: "/initiatives/x?token=secret",
    headers: { "x-real-ip": ["198.51.100.4"], "user-agent": "ua" },
  });
  expect(logged.path).toBe("/initiatives/x");
  expect(logged.headers.get("X-Real-IP")).toBe("198.51.100.4");
  expect(logged.headers.get("user-agent")).toBe("ua");
  expect(logged.headers.get("missing")).toBeNull();
});
