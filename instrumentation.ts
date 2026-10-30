import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { alertError } = await import("@/lib/error-alert");
  const { name, digest } = error as { name?: string; digest?: string };
  await alertError({
    source: "server",
    name: name ?? "Error",
    digest,
    path: request.path,
  }).catch(() => false);
};
