import type { MetadataRoute } from "next";
import { isProduction } from "@/lib/env";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!isProduction()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
