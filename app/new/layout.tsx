import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tạo Đơn Hàng Mới ",
  description:
    "Tạo đơn hàng dịch vụ mạng xã hội nhanh chóng — hỗ trợ tìm nhanh theo ID, đặt một link hoặc nhiều link cùng lúc.",
}

export default function NewOrderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
