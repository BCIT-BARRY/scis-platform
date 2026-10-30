import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { verifyPassword } from "@/lib/password";
import { localStack } from "./stack";

const { jar } = vi.hoisted(() => ({ jar: new Map<string, string>() }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    get: (name: string) =>
      jar.has(name) ? { name, value: jar.get(name) } : undefined,
    set: (name: string, value: string) =>
      value ? jar.set(name, value) : jar.delete(name),
    delete: (name: string) => jar.delete(name),
  }),
}));

const stack = localStack();
const PASSWORD = "Local-test-pass-1!";
const run = randomUUID().slice(0, 8);
const email = (label: string) => `${label}-${run}@example.test`;
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

const sql = postgres(stack.dbUrl, { max: 2, onnotice: () => {} });
const service = createClient(stack.apiUrl, stack.serviceKey, noSession);
const anon = createClient(stack.apiUrl, stack.anonKey, noSession);

const roleOf = async (address: string) =>
  (
    await sql`SELECT role FROM profiles WHERE email = ${address.toLowerCase()}`
  )[0]?.role;

async function createAuthUser(
  address: string,
  options: { confirmed: boolean; role?: string },
) {
  const { data, error } = await service.auth.admin.createUser({
    email: address,
    password: PASSWORD,
    email_confirm: options.confirmed,
    user_metadata: { name: address.split("@")[0], role: options.role },
  });
  if (error) throw error;
  return data.user.id;
}

async function signedInClient(address: string) {
  const client = createClient(stack.apiUrl, stack.anonKey, noSession);
  const { error } = await client.auth.signInWithPassword({
    email: address,
    password: PASSWORD,
  });
  if (error) throw error;
  return client;
}

async function insertInitiative(id: string, ownerId: string) {
  await sql`INSERT INTO initiatives (id, name, type, status, city, description, owner_id, proposer_name, proposer_email)
    VALUES (${id}, ${`Initiative ${id}`}, 'tool', 'published', 'Victoria, BC', 'Test initiative', ${ownerId}, 'Owner', 'owner@example.test')`;
}

const rowCount = (res: { data: unknown[] | null }) => (res.data ?? []).length;

beforeAll(() => {
  execFileSync("pnpm", ["exec", "tsx", "scripts/db/migrate.mts"], {
    env: { ...process.env, DATABASE_URL: stack.dbUrl },
    shell: process.platform === "win32",
  });
});

afterAll(async () => {
  await sql`DELETE FROM admin_emails WHERE email LIKE ${`%-${run}@example.test`}`;
  await sql.end();
});

describe("row level security through the Supabase REST API", () => {
  const initiativeA = `rls-a-${run}`;
  const initiativeB = `rls-b-${run}`;
  let idA = "";
  let idB = "";

  beforeAll(async () => {
    idA = await createAuthUser(email("org-a"), {
      confirmed: true,
      role: "organizer",
    });
    idB = await createAuthUser(email("org-b"), {
      confirmed: true,
      role: "organizer",
    });
    await insertInitiative(initiativeA, idA);
    await insertInitiative(initiativeB, idB);
    await sql`INSERT INTO contributions (initiative_id, user_id, name, email, amount_cents, frequency)
      VALUES (${initiativeB}, ${idB}, 'Donor', 'donor@example.test', 2500, 'once')`;
  });

  test.each([
    "profiles",
    "initiatives",
    "supports",
    "contributions",
    "offers",
    "updates",
    "resources",
    "notifications",
    "audit_log",
    "messages",
    "saved_initiatives",
    "settings",
    "admin_emails",
  ])("anon key reads no rows from %s", async (table) => {
    expect(rowCount(await anon.from(table).select("*"))).toBe(0);
  });

  test("anon key cannot insert an initiative", async () => {
    const { error } = await anon.from("initiatives").insert({
      id: `anon-${run}`,
      name: "x",
      type: "tool",
      city: "x",
      description: "x",
      proposer_name: "x",
      proposer_email: "x@example.test",
    });
    expect(error).not.toBeNull();
  });

  test("organizer cannot read another organizer's initiative", async () => {
    const a = await signedInClient(email("org-a"));
    const res = await a.from("initiatives").select("*").eq("id", initiativeB);
    expect(rowCount(res)).toBe(0);
  });

  test("organizer cannot read contributions to another organizer's initiative", async () => {
    const a = await signedInClient(email("org-a"));
    const res = await a
      .from("contributions")
      .select("*")
      .eq("initiative_id", initiativeB);
    expect(rowCount(res)).toBe(0);
  });

  test("organizer cannot read another user's profile", async () => {
    const a = await signedInClient(email("org-a"));
    const res = await a.from("profiles").select("*").eq("id", idB);
    expect(rowCount(res)).toBe(0);
  });

  test("organizer cannot update another organizer's initiative", async () => {
    const a = await signedInClient(email("org-a"));
    await a
      .from("initiatives")
      .update({ name: "Hijacked" })
      .eq("id", initiativeB);
    const [row] =
      await sql`SELECT name FROM initiatives WHERE id = ${initiativeB}`;
    expect(row.name).toBe(`Initiative ${initiativeB}`);
  });

  test("organizer cannot promote themselves to admin through the REST API", async () => {
    const a = await signedInClient(email("org-a"));
    await a.from("profiles").update({ role: "admin" }).eq("id", idA);
    expect(await roleOf(email("org-a"))).toBe("organizer");
  });
});

describe("admin allowlist through Supabase sign up", () => {
  beforeAll(async () => {
    await sql`INSERT INTO admin_emails (email) VALUES
      (${email("listed-confirmed")}),
      (${email("listed-unconfirmed")}),
      (${email("listed-later")}),
      (${email("listed-mixed")})`;
  });

  test("a confirmed listed address becomes admin", async () => {
    await createAuthUser(email("listed-confirmed"), { confirmed: true });
    expect(await roleOf(email("listed-confirmed"))).toBe("admin");
  });

  test("a confirmed listed address in mixed case becomes admin", async () => {
    const mixed = email("Listed-Mixed");
    await createAuthUser(mixed, { confirmed: true });
    expect(await roleOf(mixed)).toBe("admin");
  });

  test("an unconfirmed listed address signing up does not become admin", async () => {
    const { data, error } = await anon.auth.signUp({
      email: email("listed-unconfirmed"),
      password: PASSWORD,
    });
    expect(error).toBeNull();
    expect(data.session).toBeNull();
    expect(await roleOf(email("listed-unconfirmed"))).toBe("supporter");
  });

  test("a listed address becomes admin once it is confirmed", async () => {
    const id = await createAuthUser(email("listed-later"), {
      confirmed: false,
    });
    expect(await roleOf(email("listed-later"))).toBe("supporter");
    await service.auth.admin.updateUserById(id, { email_confirm: true });
    expect(await roleOf(email("listed-later"))).toBe("admin");
  });

  test("a confirmed address missing from the list stays a supporter", async () => {
    await createAuthUser(email("stranger"), { confirmed: true });
    expect(await roleOf(email("stranger"))).toBe("supporter");
  });

  test("an admin role in sign up metadata is ignored", async () => {
    await createAuthUser(email("listed-escalate-meta"), {
      confirmed: true,
      role: "admin",
    });
    expect(await roleOf(email("listed-escalate-meta"))).toBe("supporter");
  });
});

describe("Supabase session handling in lib/auth", () => {
  const initiativeA = `session-a-${run}`;
  const initiativeB = `session-b-${run}`;
  let auth: typeof import("@/lib/auth");
  let ids: Record<string, string> = {};

  async function signInAs(label: string) {
    jar.clear();
    const { supabaseServer } = await import("@/lib/supabase");
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.signInWithPassword({
      email: email(label),
      password: PASSWORD,
    });
    if (error) throw error;
    await vi.waitFor(() => expect(jar.size).toBeGreaterThan(0));
  }

  beforeAll(async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", stack.apiUrl);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", stack.anonKey);
    vi.stubEnv("DATABASE_URL", stack.dbUrl);
    vi.stubEnv("ADMIN_EMAILS", "");
    auth = await import("@/lib/auth");
    ids = {
      owner: await createAuthUser(email("s-owner"), {
        confirmed: true,
        role: "organizer",
      }),
      other: await createAuthUser(email("s-other"), {
        confirmed: true,
        role: "organizer",
      }),
      suspended: await createAuthUser(email("s-suspended"), {
        confirmed: true,
      }),
      orphan: await createAuthUser(email("s-orphan"), { confirmed: true }),
      taken: await createAuthUser(email("s-taken"), { confirmed: true }),
      supporter: await createAuthUser(email("s-supporter"), {
        confirmed: true,
      }),
    };
    await insertInitiative(initiativeA, ids.owner);
    await insertInitiative(initiativeB, ids.other);
  });

  afterAll(() => vi.unstubAllEnvs());

  test("a request without a session cookie has no user", async () => {
    jar.clear();
    expect(await auth.getCurrentUser()).toBeNull();
  });

  test("a valid session resolves to its profile", async () => {
    await signInAs("s-owner");
    expect((await auth.getCurrentUser())?.id).toBe(ids.owner);
  });

  test("a forged session cookie has no user", async () => {
    await signInAs("s-owner");
    for (const name of jar.keys()) jar.set(name, "forged");
    expect(await auth.getCurrentUser()).toBeNull();
  });

  test("a suspended user is refused", async () => {
    await signInAs("s-suspended");
    await sql`UPDATE profiles SET suspended = true WHERE id = ${ids.suspended}`;
    expect(await auth.getCurrentUser()).toBeNull();
  });

  test("signing out clears the session", async () => {
    await signInAs("s-owner");
    await auth.signOut();
    expect(await auth.getCurrentUser()).toBeNull();
  });

  test("an auth user without a profile gets one with the same id", async () => {
    await sql`DELETE FROM profiles WHERE id = ${ids.orphan}`;
    await signInAs("s-orphan");
    expect((await auth.getCurrentUser())?.id).toBe(ids.orphan);
  });

  test("an auth user whose email belongs to another profile is refused", async () => {
    await sql`DELETE FROM profiles WHERE id = ${ids.taken}`;
    await sql`INSERT INTO profiles (id, name, email, role) VALUES (${randomUUID()}, 'Other', ${email("s-taken")}, 'supporter')`;
    await signInAs("s-taken");
    expect(await auth.getCurrentUser()).toBeNull();
  });

  test("a supporter is turned away from admin pages", async () => {
    await signInAs("s-supporter");
    await expect(auth.requireAdmin()).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });

  test("an organizer owns their own initiative", async () => {
    await signInAs("s-owner");
    const { initiative } = await auth.requireOwnedInitiative(initiativeA);
    expect(initiative.id).toBe(initiativeA);
  });

  test("an organizer is turned away from another organizer's initiative", async () => {
    await signInAs("s-owner");
    await expect(
      auth.requireOwnedInitiative(initiativeB),
    ).rejects.toMatchObject({ digest: expect.stringContaining("404") });
  });
});

describe("sample seed against the local database", () => {
  const seed = (databaseUrl: string) =>
    execFileSync("pnpm", ["exec", "tsx", "scripts/db/seed.mts", "--sample"], {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      encoding: "utf8",
      shell: process.platform === "win32",
      stdio: "pipe",
    });

  beforeAll(() => {
    seed(stack.dbUrl);
  });

  test("sample users can log in with the sample password", async () => {
    const [row] =
      await sql`SELECT password_hash FROM profiles WHERE email = 'jamie@example.com'`;
    expect(verifyPassword("sample-password", row.password_hash)).toBe(true);
  });

  test("the sample supporter has a notification", async () => {
    const rows = await sql`SELECT n.text FROM notifications n
      JOIN profiles p ON p.id = n.user_id WHERE p.email = 'jamie@example.com'`;
    expect(rows.map((r) => r.text)).toContain(
      "Fernwood Tool Library posted an update.",
    );
  });

  test("the sample seed refuses a remote database host", () => {
    expect(() =>
      seed("postgres://user:pass@db.example.invalid:5432/postgres"),
    ).toThrow(/Refusing --sample/);
  });
});
