import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tài Liệu Kết Nối API V2",
  description:
    "Tài liệu kết nối RESTful API chuẩn SMM v2, hỗ trợ tự động hóa tạo đơn, kiểm tra trạng thái, tra cứu số dư và test API trực tiếp 24/7.",
  alternates: {
    canonical: "/docs-api-v2",
  },
  openGraph: {
    title: "Tài Liệu Kết Nối API V2",
    description:
      "Tài liệu kết nối RESTful API chuẩn SMM v2, hỗ trợ tự động hóa tạo đơn, kiểm tra trạng thái và test API trực tiếp.",
    url: "/docs-api-v2",
  },
}

export default function DocsApiV2Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
