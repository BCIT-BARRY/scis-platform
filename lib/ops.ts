const URL_FIELDS = new Set(["page_url", "referrer"]);
const SECRET_PARAM =
  /([?&#][\w-]*(?:token|code|state|key|secret|password|sig|auth)[\w-]*=)[^&\s#)"']*/gi;
const bare = (url: string) => url.split(/[?#]/)[0];

export function scrub(key: string, value: unknown): unknown {
  if (typeof value === "string") {
    return URL_FIELDS.has(key)
      ? bare(value)
      : value.replace(SECRET_PARAM, "$1[redacted]");
  }
  if (key === "client" && value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        typeof v === "string" && (k === "href" || k === "action")
          ? bare(v)
          : scrub("", v),
      ]),
    );
  }
  return value;
}
