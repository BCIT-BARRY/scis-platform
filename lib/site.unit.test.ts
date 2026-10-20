import { afterEach, describe, expect, test, vi } from "vitest";
import {
  clip,
  jsonLdScript,
  organizationJsonLd,
  pageMetadata,
  siteMetadata,
  sitemapUrls,
} from "./site";

afterEach(() => vi.unstubAllEnvs());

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
      locale: "en_CA",
    });
  });

  test("Twitter uses the large image card", () => {
    expect(siteMetadata.twitter.card).toBe("summary_large_image");
  });
});

describe("pageMetadata", () => {
  const meta = pageMetadata({
    title: "About",
    description: "Who we are.",
    path: "/about",
  });

  test("sets canonical and Open Graph url to the path", () => {
    expect(meta.alternates?.canonical).toBe("/about");
    expect(meta.openGraph).toMatchObject({ url: "/about" });
  });

  test("repeats site fields the page level Open Graph would drop", () => {
    expect(meta.openGraph).toMatchObject({
      siteName: siteMetadata.openGraph.siteName,
      type: "website",
      locale: "en_CA",
      title: "About | Sharing & Circular",
    });
  });

  test("keeps the plain title for the template", () => {
    expect(meta.title).toBe("About");
  });

  test("home page inherits the default title", () => {
    const home = pageMetadata({ path: "/" });
    expect(home).not.toHaveProperty("title");
    expect(home.openGraph).toMatchObject({ title: "Sharing & Circular" });
    expect(home.description).toBe(siteMetadata.description);
  });
});

describe("clip", () => {
  test("returns short text unchanged", () => {
    expect(clip("short", 10)).toBe("short");
  });

  test("cuts at a word boundary and adds an ellipsis", () => {
    expect(clip("one two three four", 12)).toBe("one two…");
  });

  test("hard cuts a single long word", () => {
    expect(clip("abcdefghijkl", 6)).toBe("abcde…");
  });

  test("never exceeds the limit", () => {
    expect(clip("word ".repeat(80), 160).length).toBeLessThanOrEqual(160);
  });
});

describe("organizationJsonLd", () => {
  test("describes the society with the footer address and phone", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example.org");
    expect(organizationJsonLd()).toMatchObject({
      "@type": "NGO",
      name: "Sharing and Circular Innovations Society",
      url: "https://site.example.org",
      logo: "https://site.example.org/images/site-logo-full.png",
      telephone: "+17788287033",
      address: {
        streetAddress: "1308 Merritt Street",
        addressLocality: "Victoria",
        addressRegion: "BC",
        postalCode: "V8X 2P6",
        addressCountry: "CA",
      },
    });
  });
});

describe("jsonLdScript", () => {
  test("escapes a closing script tag", () => {
    const out = jsonLdScript({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("sitemapUrls", () => {
  test("lists pages, policies and initiatives as absolute urls", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example.org");
    const urls = sitemapUrls(["fernwood-tool-library"]);
    expect(urls).toContain("https://site.example.org");
    expect(urls).toContain("https://site.example.org/about");
    expect(urls).toContain("https://site.example.org/privacy");
    expect(urls).toContain(
      "https://site.example.org/initiatives/fernwood-tool-library",
    );
    expect(new Set(urls).size).toBe(urls.length);
  });
});
