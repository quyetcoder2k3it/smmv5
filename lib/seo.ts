import type { Metadata } from "next"
import { getLaravelBaseUrl, getRequestHostDomain, laravelFetch } from "./laravel"

export type TwitterCardType = "summary" | "summary_large_image" | "app" | "player"

export interface SiteSeoConfig {
  domain: string
  baseUrl: string
  siteUrl: string
  robots: string
  siteName: string
  siteTitle: string
  siteDescription: string
  siteKeywords: string
  logoUrl: string
  logoDarkUrl: string
  faviconUrl: string
  hasCustomFavicon: boolean
  thumbnailUrl: string
  avatarUserUrl: string
  contactEmail: string
  footerText: string
  systemVersion: string
  developerName: string
  developerUrl: string
  ogTitle: string
  ogDescription: string
  ogImageUrl: string
  twitterCard: TwitterCardType
  twitterTitle: string
  twitterDescription: string
  twitterImageUrl: string
}

interface PublicSettingsPayload {
  tenant?: { domain?: string }
  branding?: {
    site_name?: string | null
    site_title?: string | null
    site_description?: string | null
    site_keywords?: string | null
    logo?: string | null
    logo_dark?: string | null
    favicon?: string | null
    thumbnail?: string | null
    avatar_user?: string | null
    contact_email?: string | null
    footer_text?: string | null
    system_version?: string | null
    developer_name?: string | null
    developer_url?: string | null
    og_title?: string | null
    og_description?: string | null
    og_image?: string | null
    twitter_card?: string | null
    twitter_title?: string | null
    twitter_description?: string | null
    twitter_image?: string | null
  }
}

function resolveAssetUrl(raw?: string | null): string {
  const val = (raw || "").trim()
  if (!val) return ""
  if (/^https?:\/\//i.test(val) || val.startsWith("data:")) return val
  const base = getLaravelBaseUrl()
  return `${base}/${val.replace(/^\/+/, "")}`
}

function normalizeTwitterCard(raw?: string | null, hasImage?: boolean): TwitterCardType {
  const val = (raw || "").trim().toLowerCase()
  if (val === "summary" || val === "summary_large_image" || val === "app" || val === "player") {
    return val
  }
  return hasImage ? "summary_large_image" : "summary"
}

export async function getSiteSeoConfig(): Promise<SiteSeoConfig> {
  const domain = await getRequestHostDomain()
  const baseUrl =
    domain === "localhost" || domain === "127.0.0.1"
      ? `http://${domain}:3000`
      : `https://${domain}`

  let branding: PublicSettingsPayload["branding"] = {}
  try {
    const res = await laravelFetch<PublicSettingsPayload>("/api/v2/settings/public")
    if (res.ok && res.data?.branding) {
      branding = res.data.branding
    }
  } catch {
    // fallback
  }

  const siteName = (branding?.site_name || "").trim() || "SMMV5"
  const siteTitle = (branding?.site_title || "").trim() || siteName
  const siteDescription =
    (branding?.site_description || "").trim() ||
    "Hệ thống tăng tương tác mạng xã hội tự động, uy tín, giá tốt."
  const siteKeywords =
    (branding?.site_keywords || "").trim() || "smm panel, dịch vụ mxh, tăng tương tác"

  const logoUrl = resolveAssetUrl(branding?.logo)
  const logoDarkUrl = resolveAssetUrl(branding?.logo_dark || branding?.logo)
  const faviconUrl = resolveAssetUrl(branding?.favicon)
  const thumbnailUrl = resolveAssetUrl(branding?.thumbnail)
  const avatarUserUrl = resolveAssetUrl(branding?.avatar_user)

  const contactEmail = (branding?.contact_email || "").trim()
  const footerText = (branding?.footer_text || "").trim()
  const systemVersion = (branding?.system_version || "").trim() || "5.0"
  const developerName = (branding?.developer_name || branding?.footer_text || "").trim()
  const developerUrl = (branding?.developer_url || "").trim()

  const ogTitle = (branding?.og_title || "").trim() || siteTitle
  const ogDescription = (branding?.og_description || "").trim() || siteDescription
  const ogImageUrl = resolveAssetUrl(branding?.og_image) || thumbnailUrl || logoUrl

  const twitterTitle = (branding?.twitter_title || "").trim() || ogTitle
  const twitterDescription = (branding?.twitter_description || "").trim() || ogDescription
  const twitterImageUrl = resolveAssetUrl(branding?.twitter_image) || ogImageUrl
  const twitterCard = normalizeTwitterCard(branding?.twitter_card, Boolean(twitterImageUrl))

  return {
    domain,
    baseUrl,
    siteUrl: baseUrl,
    robots: "index, follow",
    siteName,
    siteTitle,
    siteDescription,
    siteKeywords,
    logoUrl,
    logoDarkUrl,
    faviconUrl,
    hasCustomFavicon: Boolean(faviconUrl),
    thumbnailUrl,
    avatarUserUrl,
    contactEmail,
    footerText,
    systemVersion,
    developerName,
    developerUrl,
    ogTitle,
    ogDescription,
    ogImageUrl,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImageUrl,
  }
}

export function buildRootMetadata(cfg: SiteSeoConfig): Metadata {
  let metadataBase: URL | undefined
  try {
    metadataBase = new URL(cfg.baseUrl)
  } catch {
    metadataBase = undefined
  }

  return {
    metadataBase,
    title: {
      default: cfg.siteTitle,
      template: `%s | ${cfg.siteName}`,
    },
    description: cfg.siteDescription,
    keywords: cfg.siteKeywords,
    authors: cfg.developerName
      ? [
          {
            name: cfg.developerName,
            ...(cfg.developerUrl ? { url: cfg.developerUrl } : {}),
          },
        ]
      : undefined,
    creator: cfg.developerName || undefined,
    publisher: cfg.siteName,
    icons: cfg.hasCustomFavicon
      ? {
          icon: cfg.faviconUrl,
          shortcut: cfg.faviconUrl,
          apple: cfg.faviconUrl,
        }
      : undefined,
    openGraph: {
      type: "website",
      url: cfg.baseUrl,
      siteName: cfg.siteName,
      title: cfg.ogTitle,
      description: cfg.ogDescription,
      images: cfg.ogImageUrl ? [{ url: cfg.ogImageUrl }] : undefined,
    },
    twitter: {
      card: cfg.twitterCard,
      title: cfg.twitterTitle,
      description: cfg.twitterDescription,
      images: cfg.twitterImageUrl ? [cfg.twitterImageUrl] : undefined,
    },
  }
}

export function buildPageSeoMetadata(
  cfg: SiteSeoConfig,
  opts: { title?: string; absoluteTitle?: string; description?: string; path?: string }
): Metadata {
  const title = opts.absoluteTitle || opts.title || cfg.siteTitle
  const description = opts.description || cfg.siteDescription
  const url = opts.path ? `${cfg.baseUrl}${opts.path}` : cfg.baseUrl

  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName: cfg.siteName,
      title,
      description,
      url,
      images: cfg.ogImageUrl ? [{ url: cfg.ogImageUrl }] : undefined,
    },
    twitter: {
      card: cfg.twitterCard,
      title,
      description,
      images: cfg.twitterImageUrl ? [cfg.twitterImageUrl] : undefined,
    },
  }
}

export function buildJsonLdSchemas(cfg: SiteSeoConfig) {
  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: cfg.siteName,
    url: cfg.baseUrl,
    description: cfg.siteDescription,
  }

  const organization: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: cfg.siteName,
    url: cfg.baseUrl,
  }
  if (cfg.logoUrl) organization.logo = cfg.logoUrl
  if (cfg.contactEmail) organization.email = cfg.contactEmail
  if (cfg.developerName) organization.founder = cfg.developerName

  return { allSchemas: [webSite, organization] }
}
