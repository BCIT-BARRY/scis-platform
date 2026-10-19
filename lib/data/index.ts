import { databaseUrl } from "@/lib/db/client";
import { emptyDb, memoryRepo, type MemoryDb } from "./memory";
import { postgresRepo } from "./postgres";
import type { Repo } from "./repo";
import { sampleDb } from "./seed";

export const dataMode: "postgres" | "memory" = databaseUrl
  ? "postgres"
  : "memory";

const globalForRepo = globalThis as { scisRepo?: Repo; scisMemory?: MemoryDb };

function memoryDb() {
  if (!globalForRepo.scisMemory) {
    globalForRepo.scisMemory =
      process.env.SEED_SAMPLE_DATA === "true" ? sampleDb() : emptyDb();
  }
  return globalForRepo.scisMemory;
}

export const repo: Repo = (globalForRepo.scisRepo ??=
  dataMode === "postgres" ? postgresRepo() : memoryRepo(memoryDb()));

export * from "./repo";
