import { describe, expect, test } from "vitest";
import { siteMetadata } from "./site";

describe("siteMetadata", () => {
  test("title fits search result width", () => {
    expect(siteMetadata.title.length).toBeGreaterThan(0);
    expect(siteMetadata.title.length).toBeLessThanOrEqual(60);
  });

  test("description fits search snippet width", () => {
    expect(siteMetadata.description.length).toBeGreaterThan(0);
    expect(siteMetadata.description.length).toBeLessThanOrEqual(160);
  });

  test("Open Graph mirrors page title and description", () => {
    expect(siteMetadata.openGraph).toMatchObject({
      title: siteMetadata.title,
      description: siteMetadata.description,
      type: "website",
    });
  });
});
