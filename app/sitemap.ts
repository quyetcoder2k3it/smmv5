import type { MetadataRoute } from "next"
import { headers } from "next/headers"
import { laravelFetch } from "@/lib/laravel"

export const dynamic = "force-dynamic"

async function getOrigin(): Promise<string> {
  try {
    const h = await headers()
    const rawHost = (h.get("x-forwarded-host") || h.get("host") || "localhost:3000")
      .split(",")[0]
      .trim()
    const proto =
      h.get("x-forwarded-proto")?.split(",")[0].trim() ||
      (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(rawHost) ? "http" : "https")
    return `${proto}://${rawHost}`
  } catch {
    return "http://localhost:3000"
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = await getOrigin()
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
    }>("/api/v2/services", { signal: AbortSignal.timeout(3000) })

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
