import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export const databaseUrl = process.env.DATABASE_URL;

// One connection pool per process; Next.js reloads modules in dev, so park it on globalThis.
const globalForDb = globalThis as {
  scisSql?: ReturnType<typeof postgres>;
};

function sql() {
  if (!databaseUrl) throw new Error("DATABASE_URL is not set");
  return (globalForDb.scisSql ??= postgres(databaseUrl, {
    max: 10,
    prepare: false,
  }));
}

export const db = () => drizzle(sql(), { schema });
export type Database = ReturnType<typeof db>;
