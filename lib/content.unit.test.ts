import { expect, test, vi } from "vitest";
import { CONTACT } from "./content";
import { siteHost } from "./site";

test("the phone number shows formatted and links as E.164", () => {
  expect(CONTACT.phone).toBe("(778) 828-7033");
  expect(CONTACT.phoneHref).toBe("tel:+17788287033");
});

test("the address links to a Google Maps search", () => {
  expect(CONTACT.address).toBe("1308 Merritt Street, Victoria, BC V8X 2P6");
  expect(CONTACT.mapsHref).toBe(
    "https://www.google.com/maps/search/?api=1&query=1308%20Merritt%20Street%2C%20Victoria%2C%20BC%20V8X%202P6",
  );
});

test("the site host comes from the site URL", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example.org");
  expect(siteHost()).toBe("site.example.org");
  vi.unstubAllEnvs();
});
