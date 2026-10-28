import type { Metadata, Viewport } from "next";
import { BRAND } from "./brand";
import { CONTACT, PAGES, POLICIES } from "./content";

export const siteName = "Sharing & Circular";
export const orgName = "Sharing and Circular Innovations Society";
export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const siteHost = () => new URL(siteUrl()).host;

const description =
  "Find, support, and start tool libraries, repair cafés, makerspaces, and libraries of things near you, with the Sharing and Circular Innovations Society.";

const openGraphBase = {
  siteName,
  type: "website",
  locale: "en_CA",
} as const;

export const siteMetadata = {
  metadataBase: new URL(siteUrl()),
  applicationName: siteName,
  title: { default: siteName, template: `%s | ${siteName}` },
  description,
  openGraph: { ...openGraphBase, title: siteName, description },
  twitter: { card: "summary_large_image", title: siteName, description },
} satisfies Metadata;

export const siteViewport: Viewport = { themeColor: BRAND.pineDeep };

// Page level openGraph replaces the layout one, so every page repeats the shared fields.
export function pageMetadata({
  title,
  description: pageDescription = description,
  path,
}: {
  title?: string;
  description?: string;
  path: string;
}): Metadata {
  const social = {
    title: title ? `${title} | ${siteName}` : siteName,
    description: pageDescription,
  };
  return {
    ...(title && { title }),
    description: pageDescription,
    alternates: { canonical: path },
    openGraph: { ...openGraphBase, ...social, url: path },
    twitter: { card: "summary_large_image", ...social },
  };
}

export function clip(text: string, max = 160) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 0 ? space : cut.length).trimEnd()}…`;
}

export function organizationJsonLd() {
  const { street, city, region, postalCode } = CONTACT.postalAddress;
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: orgName,
    alternateName: siteName,
    description,
    url: siteUrl(),
    logo: `${siteUrl()}/images/site-logo-full.png`,
    telephone: CONTACT.phoneHref.replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: city,
      addressRegion: region,
      postalCode,
      addressCountry: "CA",
    },
  };
}

export const jsonLdScript = (data: object) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

export const sitemapUrls = (initiativeIds: string[]) =>
  [
    ...[...PAGES, ...POLICIES].map(({ href }) => href),
    ...initiativeIds.map((id) => `/initiatives/${id}`),
  ].map((path) => new URL(path, siteUrl()).href.replace(/[/]$/, ""));
