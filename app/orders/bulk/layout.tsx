import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Đặt Hàng Số Lượng Lớn",
  description: "Tạo nhiều đơn hàng dịch vụ mạng xã hội cùng lúc bằng cách nhập danh sách đơn.",
}

export default async function BulkOrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/orders/bulk")
  return children
}

