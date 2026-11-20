import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { sslFor } from "../../lib/db/ssl";
import { assertSampleSeedAllowed } from "./seed-guard";
import {
  TEST_CONTRIBUTIONS,
  TEST_INITIATIVES,
  TEST_NOTIFICATIONS,
  TEST_PASSWORD,
  TEST_UPDATES,
  TEST_USERS,
  type TestUser,
} from "./test-accounts";

// Test accounts for user testing, see docs/test-accounts.md.
// Creates real Supabase Auth users (so they can log in) plus matching profiles,
// and a few initiatives of their own. It does not read or change the sample seed.
//   pnpm db:seed:test           add anything missing, reset the test passwords
//   pnpm db:seed:test --reset   also put the test initiatives back to their starting state

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);
const reset = process.argv.includes("--reset");

const databaseUrl = process.env.DATABASE_URL;
const apiUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
if (!databaseUrl) throw new Error("DATABASE_URL is not set");
if (!apiUrl || !secretKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set, test accounts need Supabase Auth",
  );
}
assertSampleSeedAllowed(databaseUrl, process.env.NODE_ENV);
if (!LOCAL_HOSTS.has(new URL(apiUrl).hostname)) {
  throw new Error(
    `Refusing to seed test accounts: Supabase host ${new URL(apiUrl).hostname} is not localhost or 127.0.0.1`,
  );
}

const sql = postgres(databaseUrl, {
  max: 1,
  onnotice: () => {},
  ssl: sslFor(databaseUrl),
});
const admin = createClient(apiUrl, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findAuthUserId(email: string) {
  const perPage = 200;
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const match = data.users.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase(),
    );
    if (match) return match.id;
    if (data.users.length < perPage) return undefined;
  }
}

async function ensureAuthUser(user: TestUser) {
  const attributes = {
    email: user.email,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: {
      name: user.name,
      role: user.role === "organizer" ? "organizer" : "supporter",
      postalCode: user.postalCode,
    },
  };
  const existing = await findAuthUserId(user.email);
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(
      existing,
      attributes,
    );
    if (error) throw error;
    return existing;
  }
  const { data, error } = await admin.auth.admin.createUser(attributes);
  if (error || !data.user) {
    throw error ?? new Error(`Could not create ${user.email}`);
  }
  return data.user.id;
}

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

const ids = new Map<string, string>();
for (const user of TEST_USERS) {
  const id = await ensureAuthUser(user);
  ids.set(user.key, id);
  const [clash] =
    await sql`SELECT id FROM profiles WHERE email = ${user.email} AND id <> ${id}`;
  if (clash) {
    throw new Error(
      `${user.email} already has a profile with a different id (${clash.id}). Delete that profile row, then run this again.`,
    );
  }
  await sql`INSERT INTO profiles (id, name, email, role, postal_code, email_updates, suspended)
    VALUES (${id}, ${user.name}, ${user.email}, ${user.role}, ${user.postalCode}, true, false)
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role, postal_code = EXCLUDED.postal_code, suspended = false`;
  if (user.role === "admin") {
    await sql`INSERT INTO admin_emails (email) VALUES (${user.email}) ON CONFLICT DO NOTHING`;
  }
}

if (reset) {
  await sql`DELETE FROM notifications WHERE user_id IN ${sql([...ids.values()])}`;
  await sql`DELETE FROM initiatives WHERE id IN ${sql(TEST_INITIATIVES.map((i) => i.id))}`;
}

const owner = (key: string) => {
  const user = TEST_USERS.find((u) => u.key === key);
  const id = ids.get(key);
  if (!user || !id) throw new Error(`Unknown test user ${key}`);
  return { user, id };
};

for (const i of TEST_INITIATIVES) {
  const { user, id } = owner(i.owner);
  const [created] = await sql`INSERT INTO initiatives
    (id, name, type, stage, status, city, lat, lng, description, owner_id, proposer_name, proposer_email, supporters, raised_cents)
    VALUES (${i.id}, ${i.name}, ${i.type}, ${i.stage}, ${i.status}, ${i.city}, ${i.lat}, ${i.lng}, ${i.description}, ${id}, ${user.name}, ${user.email}, ${i.supporters}, ${i.raisedCents})
    ON CONFLICT (id) DO NOTHING RETURNING id`;
  if (!created) continue;
  for (const c of TEST_CONTRIBUTIONS.filter((c) => c.initiativeId === i.id)) {
    await sql`INSERT INTO contributions (initiative_id, user_id, name, email, amount_cents, frequency, created_at)
      VALUES (${i.id}, ${null}, ${c.name}, ${c.email}, ${c.amountCents}, ${c.frequency}, ${daysAgo(c.daysAgo)})`;
  }
  for (const u of TEST_UPDATES.filter((u) => u.initiativeId === i.id)) {
    await sql`INSERT INTO updates (initiative_id, body, created_at)
      VALUES (${i.id}, ${u.body}, ${daysAgo(u.daysAgo)})`;
  }
}

for (const n of TEST_NOTIFICATIONS) {
  const { id } = owner(n.user);
  await sql`INSERT INTO notifications (user_id, text, href, created_at)
    SELECT ${id}::uuid, ${n.text}, ${n.href}, ${daysAgo(n.daysAgo)}
    WHERE NOT EXISTS (SELECT 1 FROM notifications WHERE user_id = ${id}::uuid AND text = ${n.text})`;
}

await sql.end();

console.log(
  `test accounts ready${reset ? " (initiatives reset)" : ""}. Password for all: ${TEST_PASSWORD}`,
);
console.table(
  TEST_USERS.map((u) => ({
    archetype: u.archetype,
    name: u.name,
    email: u.email,
    role: u.role,
  })),
);
