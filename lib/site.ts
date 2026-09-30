import type { Metadata } from "next";

const title = "SCIS Platform";
const description =
  "Community infrastructure platform for the Sharing and Circular Innovations Society (SCIS).";

export const siteMetadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
} satisfies Metadata;
