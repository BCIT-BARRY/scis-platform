import { expect, test } from "vitest";
import nextConfig from "./next.config";

async function policy() {
  const [{ headers }] = await nextConfig.headers!();
  const value = headers.find((h) => h.key === "Content-Security-Policy")!.value;
  return Object.fromEntries(
    value.split("; ").map((d) => [d.split(" ")[0], d.split(" ").slice(1)]),
  );
}

test.each([
  ["script-src", ["https://maps.googleapis.com", "https://maps.gstatic.com"]],
  ["style-src", ["https://fonts.googleapis.com", "'unsafe-inline'"]],
  ["font-src", ["https://fonts.gstatic.com"]],
  ["img-src", ["https://*.googleapis.com", "https://*.gstatic.com"]],
  ["connect-src", ["https://*.googleapis.com"]],
  ["worker-src", ["blob:"]],
])("%s lets Google Maps load", async (directive, hosts) => {
  expect((await policy())[directive]).toEqual(expect.arrayContaining(hosts));
});

test("only Google hosts are added for Maps", async () => {
  const csp = await policy();
  const hosts = ["script-src", "style-src", "font-src"].flatMap((d) =>
    csp[d].filter((source) => source.startsWith("https://")),
  );
  expect(hosts.filter((h) => !/\.(googleapis|gstatic)\.com$/.test(h))).toEqual(
    [],
  );
});
