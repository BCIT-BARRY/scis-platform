import { z } from "zod";
import { alertError } from "@/lib/error-alert";

const MAX_BODY = 1000;

const report = z.object({
  name: z.string().regex(/^[A-Za-z]{1,40}$/),
  digest: z
    .string()
    .regex(/^[A-Za-z0-9]{1,40}$/)
    .optional(),
  path: z.string().regex(/^\/[A-Za-z0-9/_.-]{0,199}$/),
});

const noContent = () => new Response(null, { status: 204 });

const sameOrigin = (request: Request) =>
  request.headers.get("origin") === new URL(request.url).origin ||
  request.headers.get("sec-fetch-site") === "same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  const body = await request.text();
  if (body.length > MAX_BODY) return new Response(null, { status: 413 });
  let parsed: z.infer<typeof report>;
  try {
    parsed = report.parse(JSON.parse(body));
  } catch {
    return new Response(null, { status: 400 });
  }
  await alertError({ source: "client", ...parsed }).catch(() => false);
  return noContent();
}
