import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthSplitView } from "@/components/auth/auth-split-view"
import { getCurrentUser } from "@/lib/auth"
import { buildPageSeoMetadata, getSiteSeoConfig } from "@/lib/seo"

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteSeoConfig()
  return buildPageSeoMetadata(cfg, {
    title: "Đăng ký tài khoản",
    path: "/register",
  })
}

export default async function RegisterPage() {
  const user = await getCurrentUser()
  if (user) redirect("/home")

  return <AuthSplitView initialMode="register" />
}
