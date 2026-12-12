"use client"

import * as React from "react"
import { Spin } from "antd"
import {
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Globe2,
  Inbox,
  Laptop,
  List,
  Monitor,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface AcceptanceInfo {
  ip_address: string | null
  browser: string | null
  os: string | null
  device_type: string
  accepted_at: string | null
}

interface AcceptanceUser {
  id: number
  name: string
  email: string
  username: string
  phone: string | null
  terms_accepted_at: string | null
  acceptances_count: number
  last_activity_at: string | null
  latest_acceptance: AcceptanceInfo | null
}

interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

const EMPTY_PAGINATION: Pagination = {
  current_page: 1,
  last_page: 1,
  per_page: 20,
  total: 0,
  from: 0,
  to: 0,
}

const INPUT_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] font-semibold text-[#1D2630] outline-none transition placeholder:font-normal placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

async function parseResponse<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as T & { message?: string; error?: string }
  if (!response.ok) throw new Error(data.message || data.error || "Không thể tải dữ liệu.")
  return data
}

function formatDateTime(value: string | null): string {
  if (!value) return "N/A"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "N/A"
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date)
}

function relativeTime(value: string | null): string {
  if (!value) return ""
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return ""

  const seconds = (time - Date.now()) / 1000
  const formatter = new Intl.RelativeTimeFormat("vi", { numeric: "auto" })
  const ranges: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ]
  for (const [unit, size] of ranges) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.round(seconds / size), unit)
  }
  return formatter.format(Math.round(seconds), "second")
}

function DeviceIcon({ type }: { type: string }) {
  const normalized = type.toLowerCase()
  if (normalized === "mobile") return <Smartphone className="size-3.5" />
  if (normalized === "tablet") return <Tablet className="size-3.5" />
  return <Laptop className="size-3.5" />
}

function deviceLabel(type: string): string {
  const normalized = type.toLowerCase()
  if (normalized === "mobile") return "Điện thoại"
  if (normalized === "tablet") return "Máy tính bảng"
  return "Máy tính"
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode
  label: string
  value: string
  tone: string
}) {
  return (
    <div className="rounded-2xl border border-[#E7EAEE] bg-white p-5 shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
      <div className="flex items-center gap-4">
        <div className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</div>
        <div className="min-w-0">
          <p className="text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">{label}</p>
          <p className="truncate text-[20px] font-bold text-[#1D2630] dark:text-white">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default function AdminTermsAcceptancesPage() {
  const messageApi = useNotify()
  const [users, setUsers] = React.useState<AcceptanceUser[]>([])
  const [pagination, setPagination] = React.useState<Pagination>(EMPTY_PAGINATION)
  const [loading, setLoading] = React.useState(true)
  const [draftSearch, setDraftSearch] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)

  React.useEffect(() => {
    let active = true
    const params = new URLSearchParams({ page: String(page), per_page: "20" })
    if (search) params.set("search", search)

    laravelApiFetch(`/admin/terms-acceptances?${params.toString()}`)
      .then(async (response) => {
        const data = await parseResponse<{ users?: AcceptanceUser[]; pagination?: Pagination }>(response)
        if (!active) return
        setUsers(data.users || [])
        setPagination(data.pagination || EMPTY_PAGINATION)
      })
      .catch((error: unknown) => {
        if (active) messageApi.error(error instanceof Error ? error.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [messageApi, page, search])

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextSearch = draftSearch.trim()
    if (page === 1 && nextSearch === search) return
    setLoading(true)
    setPage(1)
    setSearch(nextSearch)
  }

  function resetSearch() {
    setLoading(true)
    setDraftSearch("")
    setSearch("")
    setPage(1)
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1600px] space-y-6">
        <div>
          <h1 className="text-[22px] font-bold text-[#1D2630] dark:text-white">
            Thành viên đồng ý điều khoản
          </h1>
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Danh sách thành viên đã đồng ý với điều khoản sử dụng
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<Users className="size-6" />}
            label="Tổng thành viên"
            value={pagination.total.toLocaleString("vi-VN")}
            tone="bg-[#E8F1FF] text-[#4680FF] dark:bg-[#1A2D4D] dark:text-[#60A5FA]"
          />
          <StatCard
            icon={<ShieldCheck className="size-6" />}
            label="Đã đồng ý"
            value={pagination.total.toLocaleString("vi-VN")}
            tone="bg-[#DCFCE7] text-[#16A34A] dark:bg-[#123320] dark:text-[#4ADE80]"
          />
          <StatCard
            icon={<Monitor className="size-6" />}
            label="Trang hiện tại"
            value={`${pagination.current_page}/${pagination.last_page}`}
            tone="bg-[#E0F2FE] text-[#0891B2] dark:bg-[#123348] dark:text-[#38BDF8]"
          />
          <StatCard
            icon={<List className="size-6" />}
            label="Hiển thị"
            value={`${users.length} / ${pagination.total.toLocaleString("vi-VN")}`}
            tone="bg-[#FEF3C7] text-[#D97706] dark:bg-[#3A2B12] dark:text-[#FBBF24]"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
            <FileCheck2 className="size-5 text-[#4680FF]" />
            <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">
              Danh sách thành viên đã đồng ý
            </h2>
          </div>

          <div className="space-y-4 p-6">
            <form onSubmit={submitSearch} className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_150px_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 size-4 text-[#8996A4]" />
                <input
                  value={draftSearch}
                  onChange={(event) => setDraftSearch(event.target.value)}
                  placeholder="Tên, email, username, số điện thoại..."
                  className={`${INPUT_CLASS} pl-9`}
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#376DFF]"
              >
                <Search className="size-4" />
                Tìm kiếm
              </button>
              {search && (
                <button
                  type="button"
                  onClick={resetSearch}
                  title="Đặt lại tìm kiếm"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3 text-[12.5px] font-semibold text-[#5B6B79] hover:bg-[#F8F9FA] dark:border-[#3E4853] dark:text-[#CBD5E1] dark:hover:bg-white/5"
                >
                  <RotateCcw className="size-4" />
                  Đặt lại
                </button>
              )}
            </form>

            <p className="text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">
              Hiển thị <strong className="text-[#1D2630] dark:text-white">{pagination.from}</strong> –{" "}
              <strong className="text-[#1D2630] dark:text-white">{pagination.to}</strong> trong tổng số{" "}
              <strong className="text-[#1D2630] dark:text-white">{pagination.total}</strong> thành viên
            </p>

            {loading ? (
              <div className="flex min-h-[300px] items-center justify-center"><Spin size="large" /></div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E7EAEE] dark:border-[#303B47]">
                <table className="w-full min-w-[1420px] text-left text-[12.5px]">
                  <thead className="bg-[#F8FAFC] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Họ và tên</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Tên đăng nhập</th>
                      <th className="px-4 py-3">Số điện thoại</th>
                      <th className="px-4 py-3">IP khi đồng ý</th>
                      <th className="px-4 py-3">Thiết bị</th>
                      <th className="px-4 py-3">Lần cuối hoạt động</th>
                      <th className="px-4 py-3">Thời gian đồng ý</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7EAEE] dark:divide-[#303B47]">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-14 text-center text-[#5B6B79] dark:text-[#8996A4]">
                          <Inbox className="mx-auto mb-3 size-11 opacity-40" />
                          <p className="font-semibold text-[#1D2630] dark:text-white">Chưa có dữ liệu</p>
                          <p className="mt-1">Chưa có thành viên nào đồng ý với điều khoản.</p>
                        </td>
                      </tr>
                    ) : users.map((user) => {
                      const acceptance = user.latest_acceptance
                      const initial = (user.name || user.username || "?").trim().charAt(0).toUpperCase()
                      return (
                        <tr key={user.id} className="transition hover:bg-[#F8FAFC]/80 dark:hover:bg-white/[0.02]">
                          <td className="px-4 py-3 font-bold text-[#1D2630] dark:text-white">#{user.id}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#4680FF]/10 font-bold text-[#4680FF]">
                                {initial}
                              </span>
                              <span className="font-bold text-[#1D2630] dark:text-white">{user.name || "N/A"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <a href={`mailto:${user.email}`} className="font-semibold text-[#4680FF] hover:underline">{user.email}</a>
                          </td>
                          <td className="px-4 py-3">
                            <code className="rounded-md bg-[#F1F5F9] px-2 py-1 text-[#475569] dark:bg-[#131920] dark:text-[#CBD5E1]">
                              {user.username || "N/A"}
                            </code>
                          </td>
                          <td className="px-4 py-3 text-[#5B6B79] dark:text-[#CBD5E1]">{user.phone || "N/A"}</td>
                          <td className="px-4 py-3">
                            {acceptance?.ip_address ? (
                              <span className="rounded-lg bg-[#06B6D4]/10 px-2.5 py-1 font-semibold text-[#0891B2]">{acceptance.ip_address}</span>
                            ) : <span className="text-[#8996A4]">N/A</span>}
                          </td>
                          <td className="px-4 py-3">
                            {acceptance ? (
                              <div className="space-y-1 text-[11.5px] text-[#5B6B79] dark:text-[#CBD5E1]">
                                <div className="flex items-center gap-1.5"><Globe2 className="size-3.5" /><strong>Browser:</strong> {acceptance.browser || "N/A"}</div>
                                <div className="flex items-center gap-1.5"><Monitor className="size-3.5" /><strong>OS:</strong> {acceptance.os || "N/A"}</div>
                                <div className="flex items-center gap-1.5">
                                  <DeviceIcon type={acceptance.device_type} />
                                  <strong>Thiết bị:</strong>
                                  <span className="rounded-md bg-[#64748B]/10 px-1.5 py-0.5 font-semibold text-[#64748B] dark:text-[#CBD5E1]">
                                    {deviceLabel(acceptance.device_type)}
                                  </span>
                                </div>
                              </div>
                            ) : <span className="text-[#8996A4]">N/A</span>}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {user.last_activity_at ? (
                              <div>
                                <div className="font-semibold text-[#1D2630] dark:text-white">{formatDateTime(user.last_activity_at)}</div>
                                <div className="text-[11px] text-[#8996A4]">{relativeTime(user.last_activity_at)}</div>
                              </div>
                            ) : <span className="text-[#8996A4]">Chưa có</span>}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-semibold text-[#1D2630] dark:text-white">{formatDateTime(user.terms_accepted_at)}</div>
                            <div className="text-[11px] text-[#8996A4]">{relativeTime(user.terms_accepted_at)}</div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && pagination.last_page > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7EAEE] pt-4 dark:border-[#303B47]">
                <span className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                  Trang {pagination.current_page} / {pagination.last_page}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.current_page <= 1}
                    onClick={() => {
                      setLoading(true)
                      setPage((current) => Math.max(1, current - 1))
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DBE0E5] px-3 text-[12px] font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3E4853]"
                  >
                    <ChevronLeft className="size-4" /> Trước
                  </button>
                  <button
                    type="button"
                    disabled={pagination.current_page >= pagination.last_page}
                    onClick={() => {
                      setLoading(true)
                      setPage((current) => Math.min(pagination.last_page, current + 1))
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DBE0E5] px-3 text-[12px] font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3E4853]"
                  >
                    Sau <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
