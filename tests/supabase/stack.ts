import { execFileSync } from "node:child_process";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

export type LocalStack = {
  apiUrl: string;
  dbUrl: string;
  anonKey: string;
  serviceKey: string;
};

function statusEnv() {
  const out = execFileSync(
    "pnpm",
    ["exec", "supabase", "status", "-o", "env"],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  const entries = out
    .split(/\r?\n/)
    .map((line) => /^([A-Z_]+)="?(.*?)"?$/.exec(line))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => [m[1], m[2]] as const);
  return Object.fromEntries(entries);
}

export function localStack(): LocalStack {
  const fromEnv = process.env.SUPABASE_URL;
  const status = fromEnv ? {} : statusEnv();
  const stack = {
    apiUrl: fromEnv ?? status.API_URL,
    dbUrl: process.env.SUPABASE_DB_URL ?? status.DB_URL,
    anonKey:
      process.env.SUPABASE_ANON_KEY ??
      status.ANON_KEY ??
      status.PUBLISHABLE_KEY,
    serviceKey:
      process.env.SUPABASE_SERVICE_ROLE_KEY ??
      status.SERVICE_ROLE_KEY ??
      status.SECRET_KEY,
  };
  for (const [name, value] of Object.entries(stack)) {
    if (!value) throw new Error(`Local Supabase ${name} is missing`);
  }
  for (const url of [stack.apiUrl, stack.dbUrl]) {
    if (!LOCAL_HOSTS.has(new URL(url).hostname)) {
      throw new Error("Supabase integration tests only run against localhost");
    }
  }
  return stack;
}
