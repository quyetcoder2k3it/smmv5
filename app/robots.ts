import type { MetadataRoute } from "next"
import { getSiteSeoConfig } from "@/lib/seo"

export const dynamic = "force-dynamic"

export default async function robots(): Promise<MetadataRoute.Robots> {
  const cfg = await getSiteSeoConfig()
  const isNoIndex = cfg.robots.toLowerCase().includes("noindex")
  return {
    rules: isNoIndex
      ? { userAgent: "*", disallow: "/" }
      : {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/api/"],
        },
    sitemap: `${cfg.siteUrl}/sitemap.xml`,
  }
}
