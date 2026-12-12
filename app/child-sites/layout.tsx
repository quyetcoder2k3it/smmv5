import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Tạo Website Đại Lý Con",
  description:
    "Khởi tạo website đại lý con (Child Panel) tự động kết nối API, kinh doanh dịch vụ mạng xã hội mang thương hiệu riêng.",
}

export default async function ChildSitesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/child-sites")
  return children
}
