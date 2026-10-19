import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { requireInProduction } from "@/lib/env";
import * as schema from "./schema";
import { sslFor } from "./ssl";

export const databaseUrl = () => requireInProduction("DATABASE_URL");

// One connection pool per process; Next.js reloads modules in dev, so park it on globalThis.
const globalForDb = globalThis as {
  scisSql?: ReturnType<typeof postgres>;
};

function sql() {
  const url = databaseUrl();
  if (!url) throw new Error("DATABASE_URL is not set");
  return (globalForDb.scisSql ??= postgres(url, {
    max: 10,
    prepare: false,
    ssl: sslFor(url),
  }));
}

export const db = () => drizzle(sql(), { schema });
export type Database = ReturnType<typeof db>;
