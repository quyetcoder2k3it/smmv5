import type { Metadata } from "next"
import { getCurrentUser } from "@/lib/auth"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { getRequestHostDomain, laravelFetch } from "@/lib/laravel"
import { buildPageSeoMetadata, getSiteSeoConfig } from "@/lib/seo"
import Landing1 from "@/components/landing/Landing1"
import Landing2 from "@/components/landing/Landing2"
import Landing3 from "@/components/landing/Landing3"
import Landing4 from "@/components/landing/Landing4"
import Landing5 from "@/components/landing/Landing5"
import Landing6 from "@/components/landing/Landing6"
import Landing7 from "@/components/landing/Landing7"
import Landing8 from "@/components/landing/Landing8"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteSeoConfig()
  return buildPageSeoMetadata(cfg, {
    absoluteTitle: cfg.siteTitle,
    path: "/",
  })
}

interface PublicSettingsResponse {
  landing?: {
    theme?: string
    stats?: { orders?: number; users?: number; partners?: number }
  }
  branding?: {
    site_name?: string | null
    site_title?: string | null
    site_description?: string | null
    logo?: string | null
    logo_dark?: string | null
    contact_email?: string | null
  }
  contact?: {
    facebook?: string | null
    support_telegram?: string | null
    support_zalo?: string | null
    phone?: string | null
    contact_email?: string | null
  }
}

export default async function RootLandingPage() {
  const [user, host, settingsRes] = await Promise.all([
    getCurrentUser().catch(() => null),
    getRequestHostDomain(),
    laravelFetch<PublicSettingsResponse>("/api/v2/settings/public").catch(() => null),
  ])

  const isLoggedIn = Boolean(user)
  const payload = settingsRes?.ok ? settingsRes.data : null

  const landingPage = String(payload?.landing?.theme || "one").toLowerCase()
  const branding = payload?.branding || {}
  const contact = payload?.contact || {}

  const site = {
    name: String(branding.site_name || host || "SMMV5"),
    title: String(branding.site_title || branding.site_name || host || "SMMV5"),
    logo: getUploadThumbnailUrl(branding.logo || branding.logo_dark || "", 256, false),
    description: String(branding.site_description || ""),
    facebook: String(contact.facebook || ""),
    telegram: String(contact.support_telegram || ""),
    zalo: String(contact.support_zalo || ""),
    phone: String(contact.phone || ""),
    email: String(contact.contact_email || branding.contact_email || ""),
  }

  const stats = {
    orders: Number(payload?.landing?.stats?.orders || 109168),
    users: Number(payload?.landing?.stats?.users || 4339),
    partners: Number(payload?.landing?.stats?.partners || 168),
  }

  if (landingPage === "two") {
    return <Landing2 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
  }
  if (landingPage === "three") {
    return <Landing3 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
  }
  if (landingPage === "four") {
    return <Landing4 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
  }
  if (landingPage === "five") {
    return <Landing5 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
  }
  if (landingPage === "six") {
    return <Landing6 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
  }
  if (landingPage === "seven") {
    return <Landing7 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
  }
  if (landingPage === "eight") {
    return <Landing8 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
  }
  return <Landing1 host={host} stats={stats} site={site} isLoggedIn={isLoggedIn} />
}
