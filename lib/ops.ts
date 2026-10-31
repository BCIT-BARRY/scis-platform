const URL_KEYS = new Set(["page_url", "referrer", "href", "action"]);
const MAX_DEPTH = 4;
const MAX_TEXT = 4000;
const REDACTIONS: [RegExp, string][] = [
  [
    /([?&#][\w-]*(?:token|code|state|key|secret|password|sig|auth)[\w-]*=)[^&\s#)"']*/gi,
    "$1[redacted]",
  ],
  [
    /(["']?(?:token|secret|password|api[_-]?key|authorization)["']?\s*[:=]\s*)["']?[^\s,"'}&]+/gi,
    "$1[redacted]",
  ],
  [/\bBearer\s+[\w.~+/-]+=*/gi, "Bearer [redacted]"],
  [/\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, "[jwt]"],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[email]"],
];

const bare = (url: string) => url.split(/[?#]/)[0].slice(0, MAX_TEXT);

export function scrub(key: string, value: unknown, depth = 0): unknown {
  if (typeof value === "string") {
    if (URL_KEYS.has(key)) return bare(value);
    return REDACTIONS.reduce(
      (text, [pattern, to]) => text.replace(pattern, to),
      value.slice(0, MAX_TEXT),
    );
  }
  if (depth >= MAX_DEPTH) return null;
  if (Array.isArray(value)) {
    return value.slice(0, 50).map((v) => scrub(key, v, depth + 1));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .slice(0, 50)
        .map(([k, v]) => [k, scrub(k, v, depth + 1)]),
    );
  }
  return value;
}
