import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Lịch Sử Giao Dịch & Biến Động Số Dư",
  description:
    "Tra cứu toàn bộ lịch sử nạp tiền, thanh toán đơn hàng, hoàn tiền và biến động số dư tài khoản.",
}

export default async function TransactionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/transactions")
  return children
}
