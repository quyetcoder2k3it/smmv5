import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tạo Phiên Chat",
  alternates: {
    canonical: "/tickets/create",
  },
}

export default function TicketCreateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
