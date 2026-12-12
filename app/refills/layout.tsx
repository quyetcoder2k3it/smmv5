import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Lịch sử bảo hành",
}

export default async function RefillsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/refills")
  return children
}
