"use client"

import * as React from "react"
import { Spin } from "antd"
import {
  ArrowDown,
  ArrowUp,
  Banknote,
  ChevronLeft,
  ChevronRight,
  Filter,
  Inbox,
  List,
  RefreshCw,
  RotateCcw,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface CashflowRow {
  id: number
  type: string
  type_text: string
  amount: number
  formatted_amount: string
  balance_before: number
  balance_after: number
  description: string
  created_at: string
  user: {
    id: number | null
    username: string
    email: string
  }
}

interface CashflowStats {
  total: number
  total_deposit: number
  total_order: number
  total_refund: number
}

interface TypeOption {
  value: string
  label: string
}

interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

const INPUT =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] font-semibold text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

function formatVnd(amount: number | null | undefined): string {
  const n = Math.round(Number(amount) || 0)
  return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}₫`
}

function getTypeBadgeClass(type: string): string {
  switch (type) {
    case "initial":
      return "bg-[#E0F2FE] text-[#0284C7] dark:bg-[#123348] dark:text-[#38BDF8]"
    case "deposit":
      return "bg-[#DCFCE7] text-[#15803D] dark:bg-[#123320] dark:text-[#4ADE80]"
    case "refund":
    case "product_refund":
      return "bg-[#FEF3C7] text-[#B45309] dark:bg-[#3A2B12] dark:text-[#FBBF24]"
    case "order":
    case "product_order":
      return "bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#3A1616] dark:text-[#F87171]"
    case "birthday_gift":
      return "bg-[#E8F1FF] text-[#2563EB] dark:bg-[#1A2D4D] dark:text-[#60A5FA]"
    case "manual":
      return "bg-[#F3E8FF] text-[#7E22CE] dark:bg-[#311A47] dark:text-[#C084FC]"
    default:
      return "bg-[#F1F5F9] text-[#475569] dark:bg-[#1E293B] dark:text-[#94A3B8]"
  }
}

async function parse<T>(res: Response, fallback: string): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & {
    message?: string
    error?: string
  }
  if (!res.ok) {
    throw new Error(data.message || data.error || fallback)
  }
  return data
}

export default function AdminCashflowsPage() {
  const messageApi = useNotify()

  const [cashflows, setCashflows] = React.useState<CashflowRow[]>([])
  const [stats, setStats] = React.useState<CashflowStats>({
    total: 0,
    total_deposit: 0,
    total_order: 0,
    total_refund: 0,
  })
  const [types, setTypes] = React.useState<TypeOption[]>([])
  const [pagination, setPagination] = React.useState<Pagination>({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
    from: 0,
    to: 0,
  })
  const [loading, setLoading] = React.useState(true)

  const [draftType, setDraftType] = React.useState("all")
  const [draftSearch, setDraftSearch] = React.useState("")
  const [draftPerPage, setDraftPerPage] = React.useState("20")
  const [draftSortBy, setDraftSortBy] = React.useState("created_at")

  const [appliedType, setAppliedType] = React.useState("all")
  const [appliedSearch, setAppliedSearch] = React.useState("")
  const [appliedPerPage, setAppliedPerPage] = React.useState("20")
  const [appliedSortBy, setAppliedSortBy] = React.useState("created_at")
  const [page, setPage] = React.useState(1)

  React.useEffect(() => {
    let active = true
    setLoading(true)

    const params = new URLSearchParams()
    params.set("page", String(page))
    params.set("type", appliedType)
    params.set("per_page", appliedPerPage)
    params.set("sort_by", appliedSortBy)
    params.set("sort_order", "desc")
    if (appliedSearch) params.set("search", appliedSearch)

    laravelApiFetch(`/admin/cashflows?${params.toString()}`)
      .then(async (res) => {
        const data = await parse<{
          cashflows?: CashflowRow[]
          stats?: CashflowStats
          types?: TypeOption[]
          pagination?: Pagination
        }>(res, "Không thể tải danh sách biến động số dư.")
        if (!active) return
        setCashflows(data.cashflows || [])
        if (data.stats) setStats(data.stats)
        if (data.types) setTypes(data.types)
        if (data.pagination) setPagination(data.pagination)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [appliedPerPage, appliedSearch, appliedSortBy, appliedType, messageApi, page])

  function handleFilterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    setAppliedType(draftType)
    setAppliedSearch(draftSearch.trim())
    setAppliedPerPage(draftPerPage)
    setAppliedSortBy(draftSortBy)
  }

  function handleResetFilters() {
    setDraftType("all")
    setDraftSearch("")
    setDraftPerPage("20")
    setDraftSortBy("created_at")
    setAppliedType("all")
    setAppliedSearch("")
    setAppliedPerPage("20")
    setAppliedSortBy("created_at")
    setPage(1)
  }

  const hasFilters = Boolean(appliedType !== "all" || appliedSearch || appliedSortBy !== "created_at")

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-[22px] font-bold text-[#1D2630] dark:text-white">Biến động số dư</h1>
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Xem lịch sử biến động số dư của thành viên</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#E7EAEE] bg-white p-5 shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#4680FF] dark:bg-[#1A2D4D] dark:text-[#60A5FA]">
                <Banknote className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">Tổng giao dịch</p>
                <p className="text-[20px] font-bold text-[#1D2630] dark:text-white">
                  {stats.total.toLocaleString("vi-VN")}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7EAEE] bg-white p-5 shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A] dark:bg-[#123320] dark:text-[#4ADE80]">
                <ArrowDown className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">Tổng nạp</p>
                <p className="text-[20px] font-bold text-[#1D2630] dark:text-white">{formatVnd(stats.total_deposit)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7EAEE] bg-white p-5 shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-[#3A1616] dark:text-[#F87171]">
                <ArrowUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">Tổng đặt hàng</p>
                <p className="text-[20px] font-bold text-[#1D2630] dark:text-white">{formatVnd(stats.total_order)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7EAEE] bg-white p-5 shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706] dark:bg-[#3A2B12] dark:text-[#FBBF24]">
                <RefreshCw className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">Tổng hoàn tiền</p>
                <p className="text-[20px] font-bold text-[#1D2630] dark:text-white">{formatVnd(stats.total_refund)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters & Table Card */}
        <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
            <List className="h-4 w-4 text-[#4680FF]" />
            <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Danh sách biến động</h2>
          </div>

          <div className="space-y-4 p-6">
            {/* Filter Form */}
            <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
              <div className="md:col-span-3">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Loại giao dịch
                </label>
                <select value={draftType} onChange={(e) => setDraftType(e.target.value)} className={INPUT}>
                  <option value="all">Tất cả</option>
                  {types.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Tìm kiếm
                </label>
                <input
                  type="text"
                  value={draftSearch}
                  onChange={(e) => setDraftSearch(e.target.value)}
                  placeholder="Tìm kiếm..."
                  className={INPUT}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">Show</label>
                <select value={draftPerPage} onChange={(e) => setDraftPerPage(e.target.value)} className={INPUT}>
                  <option value="10">10</option>
                  <option value="15">15</option>
                  <option value="20">20</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Sort by
                </label>
                <select value={draftSortBy} onChange={(e) => setDraftSortBy(e.target.value)} className={INPUT}>
                  <option value="created_at">Thời gian</option>
                  <option value="amount">Số tiền</option>
                </select>
              </div>

              <div className="flex gap-2 md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white transition hover:bg-[#3568D9]"
                >
                  <Filter className="h-4 w-4" />
                  Lọc
                </button>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    title="Đặt lại bộ lọc"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DBE0E5] bg-white text-[#5B6B79] hover:bg-[#F8F9FA] dark:border-[#3E4853] dark:bg-[#131920] dark:text-[#8996A4]"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>

            {/* Count Summary */}
            <div className="text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">
              Hiển thị <strong className="text-[#1D2630] dark:text-white">{pagination.from}</strong> -{" "}
              <strong className="text-[#1D2630] dark:text-white">{pagination.to}</strong> trong tổng số{" "}
              <strong className="text-[#1D2630] dark:text-white">{pagination.total}</strong> kết quả
            </div>

            {/* Table */}
            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center">
                <Spin size="large" />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-[#E7EAEE] dark:border-[#303B47]">
                  <table className="w-full min-w-[920px] text-left text-[13px]">
                    <thead className="bg-[#F8FAFC] text-[12px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                      <tr>
                        <th className="px-4 py-3">Thành viên</th>
                        <th className="px-4 py-3">Loại</th>
                        <th className="px-4 py-3">Số tiền</th>
                        <th className="px-4 py-3">Số dư trước</th>
                        <th className="px-4 py-3">Số dư sau</th>
                        <th className="px-4 py-3">Mô tả</th>
                        <th className="px-4 py-3">Thời gian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7EAEE] dark:divide-[#303B47]">
                      {cashflows.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-12 text-center text-[#5B6B79] dark:text-[#8996A4]">
                            <Inbox className="mx-auto mb-2 h-10 w-10 text-[#8996A4]" />
                            <p className="text-[13.5px]">Showing {appliedPerPage} of 0 Results</p>
                          </td>
                        </tr>
                      ) : (
                        cashflows.map((c) => {
                          const truncated =
                            c.description && c.description.length > 50
                              ? `${c.description.slice(0, 50)}...`
                              : c.description || "-"
                          return (
                            <tr
                              key={c.id}
                              className="transition hover:bg-[#F8FAFC]/80 dark:hover:bg-[#232D39]/50"
                            >
                              <td className="px-4 py-3">
                                <div className="font-semibold text-[#1D2630] dark:text-white">{c.user.username}</div>
                                {c.user.email && (
                                  <div className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                                    {c.user.email}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span
                                  className={`inline-block rounded-lg px-2.5 py-1 text-[12px] font-semibold ${getTypeBadgeClass(
                                    c.type
                                  )}`}
                                >
                                  {c.type_text}
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span
                                  className={`font-semibold ${
                                    c.amount >= 0
                                      ? "text-[#16A34A] dark:text-[#4ADE80]"
                                      : "text-[#DC2626] dark:text-[#F87171]"
                                  }`}
                                >
                                  {c.formatted_amount}
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">
                                {formatVnd(c.balance_before)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                                {formatVnd(c.balance_after)}
                              </td>
                              <td className="px-4 py-3 text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]" title={c.description || ""}>
                                {truncated}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">
                                {c.created_at}
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
                    <div>
                      Trang <strong className="text-[#1D2630] dark:text-white">{pagination.current_page}</strong> /{" "}
                      {pagination.last_page} (Tổng {pagination.total} bản ghi)
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={pagination.current_page <= 1}
                        onClick={() => setPage((curr) => Math.max(1, curr - 1))}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#DBE0E5] px-3 font-semibold text-[#1D2630] disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Trước
                      </button>
                      <button
                        type="button"
                        disabled={pagination.current_page >= pagination.last_page}
                        onClick={() => setPage((curr) => Math.min(pagination.last_page, curr + 1))}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#DBE0E5] px-3 font-semibold text-[#1D2630] disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
                      >
                        Sau
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
