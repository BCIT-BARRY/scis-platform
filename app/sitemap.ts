import type { MetadataRoute } from "next";
import { listInitiatives } from "@/lib/data/initiatives";
import { sitemapUrls } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const initiatives = await listInitiatives();
  return sitemapUrls(initiatives.map(({ id }) => id)).map((url) => ({ url }));
}
