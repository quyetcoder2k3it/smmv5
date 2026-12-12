import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Hỗ Trợ & Khiếu Nại — Ticket",
  description:
    "Trung tâm hỗ trợ và khiếu nại trực tuyến 24/7. Gửi yêu cầu hỗ trợ đơn hàng, nạp tiền, bảo hành và theo dõi phản hồi từ quản trị viên.",
  openGraph: {
    title: "Hỗ Trợ & Khiếu Nại — Ticket",
    description:
      "Gửi yêu cầu hỗ trợ đơn hàng, nạp tiền, bảo hành và theo dõi phản hồi trực tiếp từ quản trị viên.",
  },
}

export default async function TicketsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/tickets")
  return children
}
