import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Đơn mua sản phẩm",
  alternates: {
    canonical: "/products/orders",
  },
}

export default function ProductOrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
