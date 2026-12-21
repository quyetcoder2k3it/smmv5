import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthSplitView } from "@/components/auth/auth-split-view"
import { getCurrentUser } from "@/lib/auth"
import { laravelFetch } from "@/lib/laravel"
import { buildPageSeoMetadata, getSiteSeoConfig } from "@/lib/seo"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteSeoConfig()
  return buildPageSeoMetadata(cfg, {
    title: "Create Account",
    path: "/register",
  })
}

export default async function RegisterPage() {
  const user = await getCurrentUser()
  if (user) redirect("/home")

  let authTemplate = "default"
  let siteTitle = ""
  let logo = ""
  try {
    const res = await laravelFetch<{
      branding?: {
        site_name?: string | null
        logo?: string | null
        logo_dark?: string | null
        auth_template?: string | null
      }
    }>("/api/v2/settings/public", { cache: "no-store" })
    if (res.ok && res.data) {
      authTemplate = res.data.branding?.auth_template || "default"
      siteTitle = res.data.branding?.site_name || ""
      logo = res.data.branding?.logo_dark || res.data.branding?.logo || ""
    }
  } catch {
    // fallback to defaults
  }

  return (
    <AuthSplitView
      initialMode="register"
      initialAuthTemplate={authTemplate}
      initialSiteTitle={siteTitle}
      initialLogo={logo}
    />
  )
}
