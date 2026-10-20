import { describe, expect, test } from "vitest";
import { siteMetadata } from "./site";

describe("siteMetadata", () => {
  test("default title fits search result width", () => {
    expect(siteMetadata.title.default.length).toBeGreaterThan(0);
    expect(siteMetadata.title.default.length).toBeLessThanOrEqual(60);
  });

  test("description fits search snippet width", () => {
    expect(siteMetadata.description.length).toBeGreaterThan(0);
    expect(siteMetadata.description.length).toBeLessThanOrEqual(160);
  });

  test("Open Graph mirrors default title and description", () => {
    expect(siteMetadata.openGraph).toMatchObject({
      title: siteMetadata.title.default,
      description: siteMetadata.description,
      type: "website",
    });
  });
});
