import type { Metadata } from "next"
import { ServiceOrderView } from "@/components/dashboard/service-order-view"

function formatSlugLabel(slug: string): string {
  return decodeURIComponent(slug)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ platform: string; service: string }>
}): Promise<Metadata> {
  const { platform, service } = await params
  const canonical = `/service/${encodeURIComponent(platform)}/${encodeURIComponent(service)}`
  const platformLabel = formatSlugLabel(platform)
  const serviceLabel = formatSlugLabel(service)
  const title = `${serviceLabel} - ${platformLabel}`
  const description = `Dịch vụ ${serviceLabel} cho ${platformLabel} tự động 24/7, tốc độ cao, giá rẻ và bảo hành uy tín.`

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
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
