import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Tiếp Thị Liên Kết — Nhận Hoa Hồng Trọn Đời",
  description:
    "Chương trình tiếp thị liên kết (Affiliate): chia sẻ link giới thiệu bạn bè đăng ký và nhận hoa hồng tự động trọn đời trên mọi giao dịch nạp tiền.",
  openGraph: {
    title: "Tiếp Thị Liên Kết — Nhận Hoa Hồng Trọn Đời",
    description:
      "Chia sẻ link giới thiệu và nhận hoa hồng tự động trọn đời, rút về ví tài khoản hoặc ngân hàng dễ dàng.",
  },
}

export default async function AffiliateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/affiliate")
  return children
}
