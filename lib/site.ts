import type { Metadata } from "next";

export const siteName = "Sharing & Circular";
const description =
  "Find, support, and start tool libraries, repair cafés, makerspaces, and libraries of things near you, with the Sharing and Circular Innovations Society.";

export const siteMetadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: { default: siteName, template: `%s | ${siteName}` },
  description,
  openGraph: { siteName, title: siteName, description, type: "website" },
} satisfies Metadata;
