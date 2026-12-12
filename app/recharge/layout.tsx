import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Nạp Tiền Vào Tài Khoản",
  description:
    "Nạp tiền tự động 24/7 qua chuyển khoản ngân hàng QR Code, cộng số dư tức thì trong vài giây.",
  alternates: {
    canonical: "/recharge",
  },
}

export default async function RechargeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/recharge")
  return children
}
