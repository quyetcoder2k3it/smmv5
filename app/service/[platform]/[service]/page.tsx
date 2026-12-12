import type { Metadata } from "next"
import { ServiceOrderView } from "@/components/dashboard/service-order-view"
import { laravelFetch } from "@/lib/laravel"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ platform: string; service: string }>
}): Promise<Metadata> {
  const { platform, service } = await params
  const canonical = `/service/${encodeURIComponent(platform)}/${encodeURIComponent(service)}`
  try {
    const res = await laravelFetch<{
      platforms?: { id: number; name: string; slug: string }[]
      services?: { id: number; platform_id: number; name: string; slug: string; note?: string | null }[]
    }>("/api/v2/services")

    if (res.ok && res.data?.platforms && res.data?.services) {
      const p = res.data.platforms.find((item) => item.slug === platform)
      const s = p
        ? res.data.services.find((item) => item.platform_id === p.id && item.slug === service)
        : undefined
      if (p && s) {
        const title = `${s.name} - ${p.name}`
        const description =
          s.note ||
          `Dịch vụ ${s.name} cho ${p.name} tự động 24/7, tốc độ cao, giá rẻ và bảo hành uy tín.`
        return {
          title,
          description,
          alternates: { canonical },
          openGraph: { title, description, url: canonical },
        }
      }
    }
  } catch {
    // Fallback if Laravel API is unavailable
  }

  return {
    title: `${service} - ${platform}`,
    alternates: { canonical },
  }
}

export default async function DynamicServicePage({
  params,
}: {
  params: Promise<{ platform: string; service: string }>
}) {
  const { platform, service } = await params
  return <ServiceOrderView platformSlug={platform} serviceSlug={service} />
}
