"use client"

import * as React from "react"
import Link from "next/link"
import { Spin } from "antd"
import { ChevronLeft, ChevronRight, Eye, Filter, History, Inbox, RefreshCw, Search } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface AdminDepositRow {
  id: number
  invoice_code: string
  invoice_content: string
  user_name: string | null
  user_email: string | null
  username: string
  method_type: "fpayaz" | "binance" | "bank" | "other"
  method: string
  amount: number
  bonus_amount: number
  bonus_percent_display: string
  received_amount: number
  status: number
  created_at_display: string | null
  is_expired: boolean
}

const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] font-medium text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

const nf = new Intl.NumberFormat("vi-VN")
const money = (n: number) => `${nf.format(n)}₫`
const trunc = (s: string, max = 30) => (s.length > max ? `${s.slice(0, max)}...` : s)

export default function AdminDepositsPage() {
  const messageApi = useNotify()
  const [deposits, setDeposits] = React.useState<AdminDepositRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchInput, setSearchInput] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [perPage, setPerPage] = React.useState("20")
  const [page, setPage] = React.useState(1)
  const [lastPage, setLastPage] = React.useState(1)
  const [total, setTotal] = React.useState(0)
  const [version, setVersion] = React.useState(0)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const qs = new URLSearchParams({
      page: String(page),
      status: status === "" ? "all" : status,
      per_page: perPage,
    })
    if (search) qs.set("search", search)

    laravelApiFetch(`/admin/deposits?${qs.toString()}`)
      .then(async (res) => {
        const d = (await res.json().catch(() => ({}))) as {
          deposits?: AdminDepositRow[]
          pagination?: { last_page: number; total: number }
          error?: string
        }
        if (!res.ok) throw new Error(d.error || "Không thể tải danh sách nạp tiền.")
        if (!active) return
        setDeposits(d.deposits || [])
        setLastPage(d.pagination?.last_page || 1)
        setTotal(d.pagination?.total || 0)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [messageApi, page, status, perPage, search, version])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
    setVersion((v) => v + 1)
  }

  function handleReset() {
    setSearchInput("")
    setSearch("")
    setStatus("")
    setPerPage("20")
    setPage(1)
    setVersion((v) => v + 1)
  }

  function renderMethod(d: AdminDepositRow) {
    if (d.method_type === "fpayaz") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#2CA87F]/12 px-2 py-0.5 text-[11.5px] font-bold text-[#21976C]">
          {d.method}
        </span>
      )
    }
    if (d.method_type === "binance") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#F59E0B]/15 px-2 py-0.5 text-[11.5px] font-bold text-[#B45309]">
          {d.method}
        </span>
      )
    }
    if (d.method_type === "bank") {
      return (
        <span className="inline-flex rounded-md bg-[#06B6D4]/12 px-2 py-0.5 text-[11.5px] font-semibold text-[#0891B2]">
          {d.method}
        </span>
      )
    }
    return (
      <span className="inline-flex rounded-md bg-[#8996A4]/15 px-2 py-0.5 text-[11.5px] font-semibold text-[#5B6B79]">
        {d.method}
      </span>
    )
  }

  return (
    <AdminLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Lịch sử nạp tiền</h1>
        <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý lịch sử nạp tiền của thành viên</p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center justify-between border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
          <div className="flex items-center gap-2">
            <History className="size-4.5 text-[#4680FF]" />
            <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Danh sách nạp tiền</h2>
          </div>
          <span className="text-[12px] font-medium text-[#5B6B79] dark:text-[#8996A4]">
            Tổng: {nf.format(total)} giao dịch
          </span>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853] md:grid-cols-[2fr_1.4fr_0.9fr_auto]">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Tìm kiếm</label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8996A4]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Mã hóa đơn, nội dung, tên/email..."
                className={`${FIELD_CLASS} pl-9`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Trạng thái</label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value)
                setPage(1)
              }}
              className={FIELD_CLASS}
            >
              <option value="">Tất cả</option>
              <option value="0">Chờ xử lý</option>
              <option value="1">Đã nạp</option>
              <option value="2">Hủy</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Hiển thị</label>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(e.target.value)
                setPage(1)
              }}
              className={FIELD_CLASS}
            >
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
            >
              <Filter className="size-3.5" /> Lọc
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-4 text-[12.5px] font-semibold text-[#1D2630] hover:bg-[#F8FAFC] dark:border-[#3E4853] dark:text-white dark:hover:bg-[#131920]"
            >
              <RefreshCw className="size-3.5" /> Reset
            </button>
          </div>
        </form>

        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] text-left text-[12.5px]">
              <thead>
                <tr className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Mã hóa đơn</th>
                  <th className="px-4 py-3">Thành viên</th>
                  <th className="px-4 py-3">Ngân hàng</th>
                  <th className="px-4 py-3">Số tiền</th>
                  <th className="px-4 py-3">Khuyến mãi</th>
                  <th className="px-4 py-3">Thực nhận</th>
                  <th className="px-4 py-3">Nội dung</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70 dark:text-white">
                {deposits.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      Chưa có giao dịch nạp tiền nào
                    </td>
                  </tr>
                ) : (
                  deposits.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F8FAFC] dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">
                          #{d.id}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#1D2630] dark:text-white">{d.invoice_code}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#1D2630] dark:text-white">
                          {d.user_name || "Thành viên không tồn tại"}
                        </div>
                        <div className="text-[11.5px] text-[#8996A4]">{d.user_email || "#"}</div>
                      </td>
                      <td className="px-4 py-3">{renderMethod(d)}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#2CA87F]">{money(d.amount)}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {d.bonus_amount > 0 ? (
                          <div>
                            <div className="font-semibold text-[#2CA87F]">+{money(d.bonus_amount)}</div>
                            {d.bonus_percent_display && d.bonus_percent_display !== "0%" && (
                              <div className="text-[11px] text-[#8996A4]">({d.bonus_percent_display})</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#8996A4]">-</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#4680FF]">{money(d.received_amount)}</td>
                      <td className="max-w-[200px] px-4 py-3 text-[12px] text-[#5B6B79] dark:text-[#8996A4]" title={d.invoice_content}>
                        {d.invoice_content ? trunc(d.invoice_content, 30) : "-"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {d.status === 0 ? (
                          <span className="rounded-md bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                            Chờ xử lý
                          </span>
                        ) : d.status === 1 ? (
                          <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11px] font-semibold text-[#21976C]">
                            Đã nạp
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#EF4444]/15 px-2 py-0.5 text-[11px] font-semibold text-[#DC2626]">
                            Hủy
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div>{d.created_at_display || "-"}</div>
                        {d.is_expired && <div className="text-[11px] font-semibold text-[#EF4444]">Đã hết hạn</div>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Link
                          href={`/admin/deposits/${d.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#4680FF] px-2.5 py-1.5 text-[12px] font-semibold text-[#4680FF] hover:bg-[#4680FF]/10"
                        >
                          <Eye className="size-3.5" /> Chi tiết
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Spin>

        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">
              Trang {page} / {lastPage} ({nf.format(total)} bản ghi)
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 font-semibold disabled:opacity-45 dark:border-[#3E4853] dark:text-white"
              >
                <ChevronLeft className="size-3.5" /> Trước
              </button>
              <button
                type="button"
                disabled={page >= lastPage}
                onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 font-semibold disabled:opacity-45 dark:border-[#3E4853] dark:text-white"
              >
                Sau <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </AdminLayout>
  )
}
