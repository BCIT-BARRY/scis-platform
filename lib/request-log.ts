import type { NextRequest } from "next/server";
import { repo } from "@/lib/data";

const USER_AGENT_MAX = 200;
const isAsset = (path: string) =>
  path.startsWith("/_next") || /\.[a-z0-9]+$/i.test(path);

type Headers = { get(name: string): string | null };
export type LoggedRequest = {
  method: string;
  path: string;
  headers: Headers;
};

function clientIp(headers: Headers) {
  // Vercel sets both headers itself, so a client cannot spoof them.
  return (
    headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
    headers.get("x-real-ip") ||
    null
  );
}

export const fromNext = (request: NextRequest): LoggedRequest => ({
  method: request.method,
  path: request.nextUrl.pathname,
  headers: request.headers,
});

export const fromNode = (request: {
  method: string;
  path: string;
  headers: NodeJS.Dict<string | string[]>;
}): LoggedRequest => ({
  method: request.method,
  path: request.path.split("?")[0],
  headers: {
    get: (name) => {
      const value = request.headers[name.toLowerCase()];
      return Array.isArray(value) ? value[0] : (value ?? null);
    },
  },
});

export async function recordRequest(
  request: LoggedRequest,
  status: number,
  userId: string | null,
) {
  if (isAsset(request.path)) return;
  try {
    await repo.addRequestLog({
      method: request.method,
      path: request.path.slice(0, 500),
      status,
      ip: clientIp(request.headers),
      userAgent:
        request.headers.get("user-agent")?.slice(0, USER_AGENT_MAX) ?? null,
      userId,
    });
  } catch {
    console.error("Request log write failed");
  }
}
