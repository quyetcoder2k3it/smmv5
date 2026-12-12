import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tin tức & Hướng dẫn",
  description:
    "Cập nhật hướng dẫn sử dụng dịch vụ và kinh nghiệm phát triển kênh mạng xã hội.",
  alternates: {
    canonical: "/blog",
  },
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
