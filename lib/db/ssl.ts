const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

export const sslFor = (url: string) =>
  LOCAL_HOSTS.has(new URL(url).hostname) ? undefined : ("require" as const);
