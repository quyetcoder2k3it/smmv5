import type { MetadataRoute } from "next"
import { headers } from "next/headers"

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

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getOrigin()
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${origin}/sitemap.xml`,
  }
}
