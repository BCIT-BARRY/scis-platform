import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { alertError } = await import("@/lib/error-alert");
  const { fromNode, recordRequest } = await import("@/lib/request-log");
  const { name, digest } = error as { name?: string; digest?: string };
  await Promise.all([
    alertError({
      source: "server",
      name: name ?? "Error",
      digest,
      path: request.path,
    }).catch(() => false),
    recordRequest(fromNode(request), 500, null),
  ]);
};
