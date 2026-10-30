import { z } from "zod";
import { alertError } from "@/lib/error-alert";

const MAX_BODY = 1000;

const report = z.object({
  name: z.string().max(60),
  digest: z.string().max(40).optional(),
  path: z.string().max(200),
});

const noContent = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }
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
