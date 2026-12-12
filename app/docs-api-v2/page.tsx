import type { Metadata } from "next"
import { getCurrentUser } from "@/lib/auth"
import { ApiDocsPortal } from "./api-docs-portal"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Tài liệu API | SMMV5",
  description: "Cổng tài liệu tích hợp API SMM V2 & API Products chuẩn REST JSON.",
}

export default async function DocsApiV2Page() {
  const user = await getCurrentUser()
  return <ApiDocsPortal initialUser={user} />
}
