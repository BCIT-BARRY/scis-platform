const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

export function assertSampleSeedAllowed(
  databaseUrl: string,
  nodeEnv: string | undefined,
) {
  if (nodeEnv === "production") {
    throw new Error("Refusing --sample: NODE_ENV is production");
  }
  let host: string;
  try {
    host = new URL(databaseUrl).hostname;
  } catch {
    throw new Error("Refusing --sample: DATABASE_URL is not a valid URL");
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error(
      `Refusing --sample: database host ${host} is not localhost or 127.0.0.1`,
    );
  }
}
