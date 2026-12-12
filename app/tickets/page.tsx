"use client"

import * as React from "react"
import Link from "next/link"
import { Spin } from "antd"
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Filter,
  PackageOpen,
  PlusCircle,
  RefreshCw,
  Ticket as TicketIcon,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { laravelApiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface TicketRow {
  id: number
  ticket_number: string
  title: string
  department_name: string
  issue_name?: string | null
  priority: string
  priority_label: string
  status: string
  status_label: string
  created_at: string
}

interface TicketStats {
  total: number
  open: number
  in_progress: number
  resolved: number
  closed: number
}

interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

function formatDateTimeShort(iso?: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function getPriorityStyle(priority: string): { label: string; cls: string } {
  switch (priority) {
    case "low":
      return {
        label: "Thấp",
        cls: "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300",
      }
    case "normal":
      return {
        label: "Bình thường",
        cls: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
      }
    case "high":
      return {
        label: "Cao",
        cls: "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300",
      }
    case "urgent":
      return {
        label: "Khẩn cấp",
        cls: "bg-slate-800/12 text-slate-800 dark:bg-white/15 dark:text-slate-100",
      }
    default:
      return {
        label: priority || "Bình thường",
        cls: "bg-slate-500/12 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
      }
  }
}

function getStatusStyle(status: string): { label: string; cls: string } {
  switch (status) {
    case "open":
      return {
        label: "Mở",
        cls: "bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300",
      }
    case "in_progress":
      return {
        label: "Đang xử lý",
        cls: "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300",
      }
    case "resolved":
      return {
        label: "Đã giải quyết",
        cls: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
      }
    case "closed":
      return {
        label: "Đã đóng",
        cls: "bg-slate-500/12 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400",
      }
    default:
      return {
        label: status,
        cls: "bg-slate-500/12 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400",
      }
  }
}

export default function TicketsPage() {
  const [tickets, setTickets] = React.useState<TicketRow[]>([])
  const [stats, setStats] = React.useState<TicketStats>({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0,
  })
  const [pagination, setPagination] = React.useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")

  const [statusInput, setStatusInput] = React.useState("all")
  const [perPageInput, setPerPageInput] = React.useState("20")
  const [applied, setApplied] = React.useState({ status: "all", perPage: 20, page: 1 })

  const loadData = React.useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams({
        status: applied.status,
        per_page: String(applied.perPage),
        page: String(applied.page),
      })
      const res = await laravelApiFetch(`/tickets?${qs.toString()}`)
      const d = (await res.json()) as {
        tickets?: TicketRow[]
        stats?: TicketStats
        pagination?: PaginationMeta
        error?: string
      }
      if (!res.ok || d.error) {
        setError(d.error || "Không thể tải danh sách tickets.")
      } else {
        setError("")
        setTickets(d.tickets || [])
        if (d.stats) setStats(d.stats)
        if (d.pagination) setPagination(d.pagination)
      }
    } catch {
      setError("Không thể kết nối máy chủ.")
    } finally {
      setLoading(false)
    }
  }, [applied])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  function handleFilterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setApplied({
      status: statusInput,
      perPage: Number(perPageInput) || 20,
      page: 1,
    })
  }

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* 4 Statistics Cards (1:1 Laravel client/tickets/index) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
              <TicketIcon className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                Tổng tickets
              </p>
              <p className="mt-0.5 font-mono text-[22px] leading-tight font-extrabold text-slate-900 dark:text-white">
                {stats.total.toLocaleString("vi-VN")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
              <Clock className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                Đang mở
              </p>
              <p className="mt-0.5 font-mono text-[22px] leading-tight font-extrabold text-slate-900 dark:text-white">
                {stats.open.toLocaleString("vi-VN")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400">
              <RefreshCw className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                Đang xử lý
              </p>
              <p className="mt-0.5 font-mono text-[22px] leading-tight font-extrabold text-slate-900 dark:text-white">
                {stats.in_progress.toLocaleString("vi-VN")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
              <CheckCircle2 className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                Đã giải quyết
              </p>
              <p className="mt-0.5 font-mono text-[22px] leading-tight font-extrabold text-slate-900 dark:text-white">
                {stats.resolved.toLocaleString("vi-VN")}
              </p>
            </div>
          </div>
        </div>

        {/* Main Card: Lịch sử tickets */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <h1 className="flex items-center gap-2 text-[16px] font-bold text-slate-900 dark:text-white">
              <TicketIcon className="size-5 text-blue-600 dark:text-blue-400" />
              Lịch sử tickets
            </h1>
            <Link
              href="/tickets/create"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <PlusCircle className="size-4" />
              Tạo ticket mới
            </Link>
          </div>

          <div className="space-y-5 p-5">
            {/* Filters (Trạng thái + Hiển thị + Lọc) */}
            <form
              onSubmit={handleFilterSubmit}
              className="grid grid-cols-1 gap-3 md:grid-cols-3"
            >
              <div className="space-y-1.5">
                <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                  Trạng thái
                </label>
                <SearchableSelect
                  size="sm"
                  value={statusInput}
                  onChange={setStatusInput}
                  options={[
                    { value: "all", label: "Tất cả" },
                    { value: "open", label: "Mở" },
                    { value: "in_progress", label: "Đang xử lý" },
                    { value: "resolved", label: "Đã giải quyết" },
                    { value: "closed", label: "Đã đóng" },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                  Hiển thị
                </label>
                <SearchableSelect
                  size="sm"
                  value={perPageInput}
                  onChange={setPerPageInput}
                  options={[
                    { value: "10", label: "10" },
                    { value: "20", label: "20" },
                    { value: "25", label: "25" },
                    { value: "50", label: "50" },
                    { value: "100", label: "100" },
                  ]}
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <Filter className="size-4" />
                  Lọc
                </button>
              </div>
            </form>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex min-h-[220px] items-center justify-center">
                <Spin size="large" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <PackageOpen className="mb-2.5 size-12 text-slate-300 dark:text-slate-600" />
                <p className="text-[14px] font-medium text-slate-500 dark:text-slate-400">
                  Chưa có ticket nào
                </p>
                <Link
                  href="/tickets/create"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <PlusCircle className="size-4" />
                  Tạo ticket mới
                </Link>
              </div>
            ) : (
              <>
                {/* Desktop Table (7 columns matching Laravel) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[740px] text-left text-[13px]">
                    <thead className="border-b border-slate-100 text-[12px] font-semibold text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-3">Mã ticket</th>
                        <th className="px-3 py-3">Tiêu đề</th>
                        <th className="px-3 py-3">Bộ phận</th>
                        <th className="px-3 py-3">Mức độ</th>
                        <th className="px-3 py-3">Trạng thái</th>
                        <th className="px-3 py-3">Thời gian</th>
                        <th className="px-3 py-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {tickets.map((t) => {
                        const pr = getPriorityStyle(t.priority)
                        const st = getStatusStyle(t.status)
                        return (
                          <tr
                            key={t.id}
                            className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                          >
                            <td className="px-3 py-3.5">
                              <span className="inline-flex rounded-md bg-blue-500/12 px-2 py-0.5 font-mono text-[12px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                                {t.ticket_number}
                              </span>
                            </td>
                            <td className="max-w-[280px] px-3 py-3.5 font-semibold text-slate-900 dark:text-white">
                              <span className="line-clamp-1" title={t.title}>
                                {t.title}
                              </span>
                            </td>
                            <td className="px-3 py-3.5">
                              <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[12px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
                                {t.department_name}
                              </span>
                            </td>
                            <td className="px-3 py-3.5">
                              <span
                                className={cn(
                                  "inline-flex rounded-md px-2 py-0.5 text-[12px] font-semibold",
                                  pr.cls
                                )}
                              >
                                {t.priority_label || pr.label}
                              </span>
                            </td>
                            <td className="px-3 py-3.5">
                              <span
                                className={cn(
                                  "inline-flex rounded-md px-2 py-0.5 text-[12px] font-semibold",
                                  st.cls
                                )}
                              >
                                {t.status_label || st.label}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 font-mono text-[12px] text-slate-500 dark:text-slate-400">
                              {formatDateTimeShort(t.created_at)}
                            </td>
                            <td className="px-3 py-3.5 text-right">
                              <Link
                                href={`/tickets/${t.id}`}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-blue-600 px-3 text-[12px] font-semibold text-white transition hover:bg-blue-700"
                              >
                                <Eye className="size-3.5" />
                                Xem
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-3 md:hidden">
                  {tickets.map((t) => {
                    const pr = getPriorityStyle(t.priority)
                    const st = getStatusStyle(t.status)
                    return (
                      <div
                        key={t.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]"
                      >
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <span className="inline-flex rounded-md bg-blue-500/12 px-2 py-0.5 font-mono text-[12px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                            {t.ticket_number}
                          </span>
                          <span
                            className={cn(
                              "inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-semibold",
                              st.cls
                            )}
                          >
                            {t.status_label || st.label}
                          </span>
                        </div>
                        <h3 className="mb-2 text-[14px] font-bold text-slate-900 dark:text-white">
                          {t.title}
                        </h3>
                        <div className="mb-2 flex flex-wrap gap-1.5">
                          <span className="inline-flex rounded-md bg-slate-200/70 px-2 py-0.5 text-[11.5px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
                            {t.department_name}
                          </span>
                          <span
                            className={cn(
                              "inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-semibold",
                              pr.cls
                            )}
                          >
                            {t.priority_label || pr.label}
                          </span>
                        </div>
                        <div className="mb-3 font-mono text-[12px] text-slate-500 dark:text-slate-400">
                          {formatDateTimeShort(t.created_at)}
                        </div>
                        <Link
                          href={`/tickets/${t.id}`}
                          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-[12.5px] font-semibold text-white transition hover:bg-blue-700"
                        >
                          <Eye className="size-3.5" />
                          Xem chi tiết
                        </Link>
                      </div>
                    )
                  })}
                </div>

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/[0.06]">
                    <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
                      Trang {pagination.current_page} / {pagination.last_page} ({pagination.total} tickets)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={pagination.current_page <= 1}
                        onClick={() =>
                          setApplied((prev) => ({
                            ...prev,
                            page: Math.max(1, prev.page - 1),
                          }))
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                      >
                        <ChevronLeft className="size-3.5" />
                        Trước
                      </button>
                      <button
                        type="button"
                        disabled={pagination.current_page >= pagination.last_page}
                        onClick={() =>
                          setApplied((prev) => ({
                            ...prev,
                            page: Math.min(pagination.last_page, prev.page + 1),
                          }))
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                      >
                        Sau
                        <ChevronRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
