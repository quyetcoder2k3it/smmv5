import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Cấp bậc & bảng giá",
  description:
    "Xem quyền lợi và nâng cấp cấp bậc Cộng tác viên, Đại lý, Nhà phân phối để hưởng mức giá ưu đãi tốt nhất.",
  alternates: {
    canonical: "/upgrade",
  },
}

export default function UpgradeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
