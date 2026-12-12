import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Lịch Sử Đơn Hàng",
  description:
    "Theo dõi tiến độ, trạng thái, bảo hành và đồng bộ trực tiếp toàn bộ đơn hàng dịch vụ mạng xã hội của bạn.",
}

export default async function OrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/orders")
  return children
}
