import type { Metadata } from "next"
import { laravelFetch } from "@/lib/laravel"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const ticketId = Number(id)

  if (Number.isFinite(ticketId) && ticketId > 0) {
    try {
      const res = await laravelFetch<{ ticket?: { ticket_code?: string; subject?: string } }>(
        `/api/v2/tickets/${ticketId}`
      )
      const row = res.ok ? res.data?.ticket : null
      if (row) {
        const title = `Ticket #${row.ticket_code || ticketId} — ${row.subject || ""}`
        return {
          title,
          description: `Chi tiết hội thoại hỗ trợ ${title}`,
        }
      }
    } catch {
      // Fallback title if API is unreachable
    }
  }

  return {
    title: `Chi Tiết Yêu Cầu Hỗ Trợ #${id}`,
    description: "Chi tiết hội thoại và phản hồi yêu cầu hỗ trợ.",
  }
}

export default function TicketDetailLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
