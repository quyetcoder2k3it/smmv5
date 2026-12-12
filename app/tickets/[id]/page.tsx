"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Spin } from "antd"
import {
  ArrowLeft,
  CheckCheck,
  Clock,
  Download,
  FileText,
  Headphones,
  Info,
  Keyboard,
  Lightbulb,
  Lock,
  MessageSquare,
  Send,
  Tag,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { getApiBaseUrl, laravelApiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface TicketAttachment {
  id: number
  file_name: string
  file_path: string
  file_size: number
  mime_type: string
  is_image: boolean
}

interface TicketDetail {
  id: number
  ticket_number: string
  name: string
  email: string
  phone?: string | null
  title: string
  content: string
  department_name: string
  issue_name?: string | null
  admin_username?: string | null
  priority: string
  priority_label: string
  status: string
  status_label: string
  resolved_at?: string | null
  created_at: string
  attachments: TicketAttachment[]
}

interface TicketReplyItem {
  id: number
  ticket_id: number
  user_id: number
  is_admin: boolean
  sender_name: string
  message: string
  read_at?: string | null
  created_at: string
}

function formatDateTimeFull(iso?: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function getStatusBadgeCls(status: string): string {
  switch (status) {
    case "open":
      return "bg-blue-500/15 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300"
    case "in_progress":
      return "bg-sky-500/15 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300"
    case "resolved":
      return "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
    default:
      return "bg-slate-500/15 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400"
  }
}

function getPriorityBadgeCls(priority: string): string {
  switch (priority) {
    case "low":
      return "bg-sky-500/15 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300"
    case "normal":
      return "bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300"
    case "high":
      return "bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300"
    case "urgent":
      return "bg-slate-800/15 text-slate-800 dark:bg-white/15 dark:text-slate-100"
    default:
      return "bg-slate-500/15 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300"
  }
}

function resolveAttachmentUrl(filePath: string): string {
  if (!filePath) return ""
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) return filePath
  return `${getApiBaseUrl()}/${filePath.replace(/^\/+/, "")}`
}

export default function TicketDetailPage() {
  const params = useParams<{ id: string }>()
  const ticketId = params?.id
  const messageApi = useNotify()
  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi

  const [ticket, setTicket] = React.useState<TicketDetail | null>(null)
  const [messages, setMessages] = React.useState<TicketReplyItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [replyText, setReplyText] = React.useState("")
  const [sending, setSending] = React.useState(false)

  const messagesContainerRef = React.useRef<HTMLDivElement | null>(null)
  const prevCountRef = React.useRef<number>(0)

  const loadDetail = React.useCallback(
    async (silent = false) => {
      if (!ticketId) return
      if (!silent) setLoading(true)
      try {
        const res = await laravelApiFetch(`/tickets/${ticketId}`)
        const d = (await res.json()) as {
          ticket?: TicketDetail
          messages?: TicketReplyItem[]
          error?: string
        }
        if (!res.ok || d.error || !d.ticket) {
          if (!silent) setError(d.error || "Không tìm thấy phiên chat này.")
        } else {
          setError("")
          setTicket(d.ticket)
          setMessages(d.messages || [])
        }
      } catch {
        if (!silent) setError("Không thể kết nối máy chủ.")
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [ticketId]
  )

  React.useEffect(() => {
    void loadDetail(false)
  }, [loadDetail])

  // Poll every 5s while ticket is open (matching Laravel getReplies)
  React.useEffect(() => {
    if (!ticket || ticket.status === "closed") return
    const timer = window.setInterval(() => {
      void loadDetail(true)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [ticket, loadDetail])

  // Update browser tab title
  React.useEffect(() => {
    if (ticket?.ticket_number) {
      document.title = `Phiên Chat #${ticket.ticket_number}`
    }
  }, [ticket?.ticket_number])

  // Auto-scroll to bottom when new messages arrive
  React.useEffect(() => {
    if (messages.length > prevCountRef.current && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
    }
    prevCountRef.current = messages.length
  }, [messages.length])

  async function sendReply() {
    if (!ticketId || !replyText.trim() || sending) return
    setSending(true)
    try {
      const res = await laravelApiFetch(`/tickets/${ticketId}`, {
        method: "POST",
        body: JSON.stringify({ message: replyText.trim() }),
      })
      const d = (await res.json()) as {
        ok?: boolean
        message?: string
        error?: string
        reply?: TicketReplyItem
      }
      if (!res.ok || d.error) {
        messageApiRef.current.error(d.error || "Không thể gửi phản hồi.")
        return
      }
      setReplyText("")
      if (d.reply) {
        setMessages((prev) => [...prev, d.reply!])
      } else {
        await loadDetail(true)
      }
    } catch {
      messageApiRef.current.error("Không thể kết nối máy chủ.")
    } finally {
      setSending(false)
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    void sendReply()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault()
      void sendReply()
    }
  }

  const hasAdminReply = React.useMemo(
    () => messages.some((m) => m.is_admin),
    [messages]
  )

  return (
    <AppLayout>
      {loading ? (
        <div className="flex min-h-[340px] items-center justify-center">
          <Spin size="large" />
        </div>
      ) : error || !ticket ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
          <MessageSquare className="mb-3 size-10 text-slate-300 dark:text-slate-600" />
          <p className="text-[15px] font-bold text-slate-900 dark:text-white">
            {error || "Không tìm thấy phiên chat"}
          </p>
          <Link
            href="/tickets"
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white transition hover:bg-blue-700"
          >
            <ArrowLeft className="size-4" />
            Quay lại danh sách
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Top Header (1:1 Laravel client/tickets/show) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2 text-[20px] font-extrabold text-slate-900 dark:text-white">
                <MessageSquare className="size-5 text-blue-600 dark:text-blue-400" />
                Phiên Chat #{ticket.ticket_number}
              </h1>
              <p className="mt-0.5 text-[13.5px] text-slate-500 dark:text-slate-400">
                {ticket.title}
              </p>
            </div>
            <Link
              href="/tickets"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-white/10 dark:bg-[#14161b] dark:text-slate-200 dark:hover:bg-white/5"
            >
              <ArrowLeft className="size-4" />
              Quay lại
            </Link>
          </div>

          {/* 2-Column Layout: Left 9 cols Chat | Right 3 cols Info */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* LEFT: Chat Box (9 cols) */}
            <div className="lg:col-span-8 xl:col-span-9">
              <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                {/* Chat Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-[16px] font-bold text-white ring-2 ring-white/30">
                      {(ticket.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-[15px] leading-tight font-bold">{ticket.name}</div>
                      <div className="mt-0.5 text-[12px] text-white/80">
                        {ticket.department_name}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/20 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-xs">
                      {ticket.status_label}
                    </span>
                    <span className="rounded-full bg-white/20 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-xs">
                      {ticket.priority_label}
                    </span>
                  </div>
                </div>

                {/* Chat Messages Stream */}
                <div
                  ref={messagesContainerRef}
                  className="flex min-h-[380px] max-h-[560px] flex-col gap-4 overflow-y-auto bg-slate-50/70 p-5 dark:bg-[#0e1015]/70"
                >
                  {messages.map((reply) => {
                    const isAdmin = Boolean(reply.is_admin)
                    return (
                      <div
                        key={reply.id}
                        className={cn(
                          "flex items-start gap-2.5",
                          isAdmin ? "justify-start" : "flex-row-reverse"
                        )}
                      >
                        <div
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold text-white",
                            isAdmin ? "bg-amber-500" : "bg-blue-600"
                          )}
                        >
                          {(reply.sender_name || "?").charAt(0).toUpperCase()}
                        </div>

                        <div
                          className={cn(
                            "flex max-w-[78%] flex-col",
                            isAdmin ? "items-start" : "items-end"
                          )}
                        >
                          <div className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-600 dark:text-slate-400">
                            <span>{reply.sender_name || "Người dùng"}</span>
                            {isAdmin && (
                              <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-900">
                                Admin
                              </span>
                            )}
                          </div>

                          <div
                            className={cn(
                              "rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap shadow-2xs",
                              isAdmin
                                ? "rounded-tl-sm border border-slate-200/80 bg-white text-slate-800 dark:border-white/10 dark:bg-[#1a1d24] dark:text-slate-100"
                                : "rounded-tr-sm bg-blue-600 text-white"
                            )}
                          >
                            {reply.message}
                          </div>

                          <div className="mt-1 flex items-center gap-1 text-[11px]">
                            {!isAdmin &&
                              (reply.read_at ? (
                                <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                                  <CheckCheck className="size-3.5" />
                                  Đã đọc
                                </span>
                              ) : (
                                <span className="text-slate-400">Vừa gửi xong</span>
                              ))}
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {/* Waiting for Admin Response (1:1 Laravel show.blade.php) */}
                  {!hasAdminReply && ticket.status !== "closed" && (
                    <div className="mx-auto my-4 w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                      <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                        <Headphones className="size-7" />
                      </div>
                      <span className="inline-block rounded-full bg-blue-500/12 px-3 py-0.5 text-[10.5px] font-extrabold tracking-wider text-blue-600 uppercase dark:bg-blue-500/20 dark:text-blue-400">
                        SUPPORT
                      </span>
                      <h3 className="mt-2 text-[16px] font-extrabold text-slate-900 dark:text-white">
                        Đang chờ phản hồi
                      </h3>
                      <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                        Đội ngũ hỗ trợ sẽ phản hồi trong thời gian sớm nhất
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[12px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                        <Clock className="size-3.5 text-blue-500" />
                        <span>Thời gian phản hồi: 2-24 giờ</span>
                      </div>

                      <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] p-3.5 text-left">
                        <div className="flex items-center gap-2 text-[12.5px] font-bold text-amber-700 dark:text-amber-300">
                          <Lightbulb className="size-4 shrink-0" />
                          <span>Mẹo hữu ích</span>
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed text-amber-800/90 dark:text-amber-200/80">
                          Để được hỗ trợ nhanh hơn, hãy cung cấp thông tin chi tiết về vấn đề bạn đang gặp phải.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input Area */}
                <div className="border-t border-slate-100 bg-white p-4 dark:border-white/[0.06] dark:bg-[#14161b]">
                  {ticket.status !== "closed" ? (
                    <form onSubmit={handleFormSubmit} className="space-y-2">
                      <div className="flex items-end gap-2.5">
                        <textarea
                          rows={2}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={handleKeyDown}
                          placeholder="Nhập tin nhắn của bạn..."
                          className="min-h-[44px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                        />
                        <button
                          type="submit"
                          disabled={sending || !replyText.trim()}
                          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="Gửi tin nhắn"
                        >
                          <Send className="size-4.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11.5px] text-slate-400">
                        <Keyboard className="size-3.5" />
                        <span>
                          Phím tắt gửi nhanh:{" "}
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300">
                            Ctrl
                          </kbd>{" "}
                          +{" "}
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300">
                            Enter
                          </kbd>{" "}
                          hoặc{" "}
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300">
                            ⌘
                          </kbd>{" "}
                          +{" "}
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300">
                            Enter
                          </kbd>
                        </span>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-center gap-2 py-2.5 text-[13px] font-medium text-slate-500 dark:text-slate-400">
                      <Lock className="size-4" />
                      Phiên chat đã được đóng
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT: Thông tin phiên (3 cols) */}
            <div className="lg:col-span-4 xl:col-span-3">
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                <div className="border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                  <h2 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
                    <Info className="size-4 text-blue-600 dark:text-blue-400" />
                    Thông tin phiên
                  </h2>
                </div>

                <div className="space-y-4 p-5 text-[13px]">
                  <div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400">Mã phiên:</div>
                    <div className="mt-0.5 font-mono font-bold text-slate-900 dark:text-white">
                      {ticket.ticket_number}
                    </div>
                  </div>

                  <div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400">
                      Thời gian tạo:
                    </div>
                    <div className="mt-0.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {formatDateTimeFull(ticket.created_at)}
                    </div>
                  </div>

                  {ticket.admin_username && (
                    <div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400">
                        Người xử lý:
                      </div>
                      <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                        {ticket.admin_username}
                      </div>
                    </div>
                  )}

                  {ticket.resolved_at && (
                    <div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400">
                        Thời gian giải quyết:
                      </div>
                      <div className="mt-0.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {formatDateTimeFull(ticket.resolved_at)}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400">
                      Trạng thái:
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span
                        className={cn(
                          "inline-flex rounded-md px-2.5 py-1 text-[11.5px] font-semibold",
                          getStatusBadgeCls(ticket.status)
                        )}
                      >
                        {ticket.status_label}
                      </span>
                      <span
                        className={cn(
                          "inline-flex rounded-md px-2.5 py-1 text-[11.5px] font-semibold",
                          getPriorityBadgeCls(ticket.priority)
                        )}
                      >
                        {ticket.priority_label}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400">Nội dung:</div>
                    <div className="mt-1.5 rounded-xl bg-slate-50 p-3 text-[13px] leading-relaxed whitespace-pre-wrap text-slate-700 dark:bg-white/[0.04] dark:text-slate-200">
                      {ticket.content}
                    </div>
                  </div>

                  {ticket.attachments && ticket.attachments.length > 0 && (
                    <div>
                      <div className="mb-1.5 text-[12px] text-slate-500 dark:text-slate-400">
                        Tệp đính kèm:
                      </div>
                      <div className="space-y-2">
                        {ticket.attachments.map((att) => {
                          const url = resolveAttachmentUrl(att.file_path)
                          return att.is_image ? (
                            <a
                              key={att.id}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block overflow-hidden rounded-lg border border-slate-200 transition hover:opacity-90 dark:border-white/10"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt={att.file_name}
                                className="max-h-48 w-full object-cover"
                              />
                            </a>
                          ) : (
                            <a
                              key={att.id}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12.5px] font-medium text-blue-600 transition hover:bg-blue-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-blue-400 dark:hover:bg-white/10"
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <FileText className="size-4 shrink-0" />
                                <span className="truncate">{att.file_name}</span>
                              </span>
                              <Download className="size-3.5 shrink-0" />
                            </a>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {ticket.issue_name && (
                    <div>
                      <div className="mb-1.5 text-[12px] text-slate-500 dark:text-slate-400">
                        Vấn đề:
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500/12 px-3 py-1.5 text-[12.5px] font-semibold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                        <Tag className="size-3.5" />
                        {ticket.issue_name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
