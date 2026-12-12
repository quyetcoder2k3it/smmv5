import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Bảng Giá Dịch Vụ",
  description:
    "Bảng giá chi tiết toàn bộ dịch vụ tăng tương tác Facebook, TikTok, Instagram, YouTube, Telegram cập nhật tự động.",
  alternates: {
    canonical: "/services",
  },
}

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
