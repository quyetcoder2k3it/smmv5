"use client"

import * as React from "react"
import { Spin } from "antd"
import { CheckCircle2, Clock, Inbox, Loader, RefreshCw, Search, ShieldCheck, XCircle } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface RefillRow {
  id: number
  refill_id: string | number | null
  order_id: string | number | null
  username: string | null
  user_name: string | null
  service_id: string | number | null
  service_name: string | null
  platform_name: string | null
  platform_icon: string | null
  status: string
  status_name: string
  status_color: string
  created_at: string | null
  updated_at: string | null
}

interface Pagination {
  current_page: number
  last_page: number
  total: number
}

interface RefillResponse {
  refills?: RefillRow[]
  stats?: { total: number; pending: number; in_progress: number; completed: number; rejected: number }
  statuses?: { pending: string; in_progress: string; completed: string; rejected: string }
  pagination?: Pagination
  error?: string
}

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const nf = new Intl.NumberFormat("vi-VN")

const BADGE: Record<string, string> = {
  primary: "bg-[#4680FF]/10 text-[#4680FF]",
  success: "bg-[#2CA87F]/10 text-[#2CA87F]",
  warning: "bg-[#F59E0B]/10 text-[#B45309]",
  danger: "bg-[#EF4444]/10 text-[#EF4444]",
  info: "bg-[#06B6D4]/10 text-[#0891B2]",
  secondary: "bg-[#8996A4]/15 text-[#5B6B79]",
}

export default function AdminRefillsPage() {
  const messageApi = useNotify()
  const [refills, setRefills] = React.useState<RefillRow[]>([])
  const [stats, setStats] = React.useState({ total: 0, pending: 0, in_progress: 0, completed: 0, rejected: 0 })
  const [statuses, setStatuses] = React.useState({ pending: "pending", in_progress: "in_progress", completed: "completed", rejected: "rejected" })
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [version, setVersion] = React.useState(0)

  const [searchInput, setSearchInput] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("all")
  const [perPage, setPerPage] = React.useState("20")
  const [page, setPage] = React.useState(1)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const params = new URLSearchParams({ status, per_page: perPage, page: String(page) })
    if (search) params.set("search", search)

    laravelApiFetch(`/admin/refills?${params.toString()}`)
      .then(async (res) => {
        const data = (await res.json()) as RefillResponse
        if (!res.ok) throw new Error(data.error || "Không thể tải danh sách bảo hành.")
        if (!active) return
        setRefills(data.refills || [])
        if (data.stats) setStats(data.stats)
        if (data.statuses) setStatuses(data.statuses)
        setPagination(data.pagination || null)
      })
      .catch((e: unknown) => {
        if (active) messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi, status, perPage, page, search, version])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  function reset() {
    setSearchInput("")
    setSearch("")
    setStatus("all")
    setPerPage("20")
    setPage(1)
  }

  const cards = [
    { label: "Tổng đơn bảo hành", value: stats.total, icon: RefreshCw, color: "primary" },
    { label: "Đang chờ", value: stats.pending, icon: Clock, color: "warning" },
    { label: "Đang xử lý", value: stats.in_progress, icon: Loader, color: "info" },
    { label: "Hoàn thành", value: stats.completed, icon: CheckCircle2, color: "success" },
    { label: "Từ chối", value: stats.rejected, icon: XCircle, color: "danger" },
  ]

  return (
    <AdminLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Bảo hành dịch vụ</h1>
        <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý và xem chi tiết các đơn bảo hành</p>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="flex items-center gap-3 rounded-2xl border border-[#DBE0E5] bg-white p-4 dark:border-[#3E4853] dark:bg-[#1D2630]">
            <div className={`flex size-10 items-center justify-center rounded-xl ${BADGE[c.color]}`}>
              <c.icon className="size-5" />
            </div>
            <div>
              <div className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">{c.label}</div>
              <div className="text-lg font-bold text-[#1D2630] dark:text-white">{nf.format(c.value)}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-4 py-4 dark:border-[#3E4853]">
          <ShieldCheck className="size-5 text-[#4680FF]" />
          <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">Danh sách đơn bảo hành</h2>
        </div>

        <form onSubmit={submit} className="grid gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853] md:grid-cols-[2fr_1.5fr_1fr_auto]">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#5B6B79]">Tìm kiếm</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-[#8996A4]" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Mã bảo hành, mã đơn, tên/email..."
                className={`${FIELD} pl-9`}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#5B6B79]">Trạng thái</label>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className={FIELD}>
              <option value="all">Tất cả</option>
              <option value={statuses.pending}>Đang chờ</option>
              <option value={statuses.in_progress}>Đang xử lý</option>
              <option value={statuses.completed}>Hoàn thành</option>
              <option value={statuses.rejected}>Từ chối</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#5B6B79]">Hiển thị</label>
            <select value={perPage} onChange={(e) => { setPerPage(e.target.value); setPage(1) }} className={FIELD}>
              {["20", "50", "100"].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button type="submit" className="h-10 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]">Lọc</button>
            <button type="button" onClick={reset} className="h-10 rounded-xl border border-[#DBE0E5] px-4 text-[12.5px] font-semibold dark:border-[#3E4853] dark:text-white">Reset</button>
          </div>
        </form>

        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-[12.5px]">
              <thead>
                <tr className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                  {["ID", "Mã bảo hành", "Mã đơn hàng", "Thành viên", "Dịch vụ", "Thời gian tạo", "Trạng thái", "Cập nhật"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="dark:text-white">
                {refills.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      Chưa có đơn bảo hành nào
                    </td>
                  </tr>
                )}
                {refills.map((r) => (
                  <tr key={r.id} className="border-t border-[#DBE0E5]/60 align-top dark:border-[#3E4853]">
                    <td className="px-4 py-3"><span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${BADGE.primary}`}>#{r.id}</span></td>
                    <td className="px-4 py-3"><span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${BADGE.info}`}>#{r.refill_id}</span></td>
                    <td className="px-4 py-3"><span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${BADGE.secondary}`}>#{r.order_id}</span></td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{r.username || "-"}</div>
                      <div className="text-[11.5px] text-[#8996A4]">{r.user_name || "-"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {r.platform_icon ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.platform_icon} alt={r.platform_name || ""} className="size-6 rounded object-cover" />
                        ) : (
                          <div className={`flex size-6 items-center justify-center rounded ${BADGE.primary}`}>
                            <ShieldCheck className="size-3.5" />
                          </div>
                        )}
                        <div>
                          <div className="font-semibold">ID: {r.service_id ?? "-"}</div>
                          <div className="text-[11.5px] text-[#8996A4]">{r.service_name || "-"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{r.created_at}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${BADGE[r.status_color] || BADGE.secondary}`}>
                        {r.status_name}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#8996A4]">{r.updated_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Spin>

        {pagination && pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">
              Trang {pagination.current_page} / {pagination.last_page} ({nf.format(pagination.total)} bản ghi)
            </span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Trước</button>
              <button disabled={page >= pagination.last_page} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Sau</button>
            </div>
          </div>
        )}
      </section>
    </AdminLayout>
  )
}
