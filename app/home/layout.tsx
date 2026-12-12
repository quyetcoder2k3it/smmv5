import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Trang chủ",
  description:
    "Trang chủ hệ thống dịch vụ mạng xã hội tự động 24/7 — quản lý đơn hàng, nạp tiền, thông báo và danh mục dịch vụ.",
  alternates: {
    canonical: "/home",
  },
}

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
