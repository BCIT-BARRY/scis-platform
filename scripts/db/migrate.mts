import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";
import { sslFor } from "../../lib/db/ssl";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const sql = postgres(url, {
  max: 1,
  onnotice: () => {},
  ssl: sslFor(url),
});
const dir = join(process.cwd(), "drizzle");

await sql`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`;
await sql`ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY`;
const applied = new Set(
  (await sql`SELECT name FROM schema_migrations`).map((r) => r.name as string),
);
for (const file of readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort()) {
  if (applied.has(file)) continue;
  const statements = readFileSync(join(dir, file), "utf8").split(
    "--> statement-breakpoint",
  );
  await sql.begin(async (tx) => {
    for (const statement of statements) {
      if (statement.trim()) await tx.unsafe(statement);
    }
    await tx`INSERT INTO schema_migrations (name) VALUES (${file})`;
  });
  console.log("applied", file);
}
await sql.end();
