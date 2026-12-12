import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tạo website đại lý",
  alternates: {
    canonical: "/create-website",
  },
}

export default function CreateWebsiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
