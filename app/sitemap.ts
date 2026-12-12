import type { MetadataRoute } from "next"
import { laravelFetch } from "@/lib/laravel"
import { getSiteSeoConfig } from "@/lib/seo"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cfg = await getSiteSeoConfig()
  const baseUrl = cfg.siteUrl
  const staticPaths = [
    "",
    "/services",
    "/products",
    "/recharge",
    "/upgrade",
    "/docs-api-v2",
    "/blog",
    "/rule",
  ]

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: path === "" ? 1 : 0.8,
  }))

  try {
    const res = await laravelFetch<{
      platforms?: { id: number; slug: string }[]
      services?: { id: number; platform_id: number; slug: string }[]
    }>("/api/v2/services")

    if (res.ok && res.data?.platforms && res.data?.services) {
      const pMap = new Map(res.data.platforms.map((p) => [p.id, p.slug]))
      for (const s of res.data.services) {
        const pSlug = pMap.get(s.platform_id)
        if (pSlug) {
          entries.push({
            url: `${baseUrl}/service/${pSlug}/${s.slug}`,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 0.9,
          })
        }
      }
    }
  } catch {
    // Graceful fallback during offline build
  }

  return entries
}
