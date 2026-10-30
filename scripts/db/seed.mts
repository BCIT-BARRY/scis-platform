import postgres from "postgres";
import { sslFor } from "../../lib/db/ssl";
import { DEFAULT_THRESHOLDS } from "../../lib/domain/stages";
import { sampleDb } from "../../lib/data/seed";
import { assertSampleSeedAllowed } from "./seed-guard";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const sample = process.argv.includes("--sample");
if (sample) assertSampleSeedAllowed(url, process.env.NODE_ENV);
const sql = postgres(url, {
  max: 1,
  onnotice: () => {},
  ssl: sslFor(url),
});

await sql`INSERT INTO settings (key, value) VALUES ('thresholds', ${sql.json(DEFAULT_THRESHOLDS)}) ON CONFLICT (key) DO NOTHING`;

const admins = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
for (const email of admins) {
  await sql`INSERT INTO admin_emails (email) VALUES (${email}) ON CONFLICT DO NOTHING`;
  await sql`UPDATE profiles SET role = 'admin' WHERE email = ${email}`;
}
console.log(`admin allowlist: ${admins.length} email(s)`);

if (sample) {
  const db = sampleDb();
  const [loaded] =
    await sql`SELECT 1 FROM initiatives WHERE id = ${db.initiatives[0].id}`;
  if (loaded) {
    console.log("sample data already loaded, skipped");
    await sql.end();
    process.exit(0);
  }
  const ids = new Map(db.users.map((u) => [u.id, crypto.randomUUID()]));
  for (const u of db.users) {
    await sql`INSERT INTO profiles (id, name, email, role, postal_code, password_hash) VALUES (${ids.get(u.id)!}, ${u.name}, ${u.email}, ${u.role}, ${u.postalCode}, ${u.passwordHash}) ON CONFLICT (email) DO NOTHING`;
  }
  for (const i of db.initiatives) {
    await sql`INSERT INTO initiatives (id, name, type, stage, status, city, lat, lng, description, owner_id, proposer_name, proposer_email, supporters, raised_cents, featured, advancement_requested, flagged, created_at)
      VALUES (${i.id}, ${i.name}, ${i.type}, ${i.stage}, ${i.status}, ${i.city}, ${i.lat}, ${i.lng}, ${i.description}, ${i.ownerId ? ids.get(i.ownerId)! : null}, ${i.proposer.name}, ${i.proposer.email}, ${i.supporters}, ${i.raisedCents}, ${i.featured}, ${i.advancementRequested}, ${i.flagged}, ${i.createdAt})
      ON CONFLICT (id) DO NOTHING`;
  }
  for (const s of db.supports) {
    await sql`INSERT INTO supports (initiative_id, user_id, name, email, postal_code, created_at) VALUES (${s.initiativeId}, ${s.userId ? ids.get(s.userId)! : null}, ${s.name}, ${s.email}, ${s.postalCode}, ${s.createdAt})`;
  }
  for (const c of db.contributions) {
    await sql`INSERT INTO contributions (initiative_id, user_id, name, email, amount_cents, frequency, created_at) VALUES (${c.initiativeId}, ${c.userId ? ids.get(c.userId)! : null}, ${c.name}, ${c.email}, ${c.amountCents}, ${c.frequency}, ${c.createdAt})`;
  }
  for (const o of db.offers) {
    await sql`INSERT INTO offers (initiative_id, user_id, kind, name, email, note, status, created_at) VALUES (${o.initiativeId}, ${o.userId ? ids.get(o.userId)! : null}, ${o.kind}, ${o.name}, ${o.email}, ${o.note}, ${o.status}, ${o.createdAt})`;
  }
  for (const u of db.updates) {
    await sql`INSERT INTO updates (initiative_id, body, created_at) VALUES (${u.initiativeId}, ${u.body}, ${u.createdAt})`;
  }
  for (const r of db.resources) {
    await sql`INSERT INTO resources (title, type, topic, description, url, created_at) VALUES (${r.title}, ${r.type}, ${r.topic}, ${r.description}, ${r.url}, ${r.createdAt})`;
  }
  for (const n of db.notifications) {
    await sql`INSERT INTO notifications (user_id, text, href, created_at) VALUES (${ids.get(n.userId)!}, ${n.text}, ${n.href}, ${n.createdAt})`;
  }
  console.log("sample data loaded");
}
await sql.end();
