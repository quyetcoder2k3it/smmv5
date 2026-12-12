import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Điều khoản dịch vụ",
  description:
    "Quy định sử dụng dịch vụ, chính sách bảo hành, hoàn tiền và điều khoản bảo mật của hệ thống.",
  alternates: {
    canonical: "/rule",
  },
}

export default function RuleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
