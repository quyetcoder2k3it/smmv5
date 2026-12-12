"use client"

import * as React from "react"
import { Dropdown, Modal } from "antd"
import type { MenuProps } from "antd"
import {
  BadgeCheck,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Code2,
  Copy,
  EllipsisVertical,
  Eye,
  Link2,
  ListOrdered,
  PackageOpen,
  PlayCircle,
  RefreshCw,
  Repeat2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface AdminOrderRow {
  id: number
  order_code: string
  username: string
  service_name: string
  link: string
  quantity: number
  start_count: number
  remains: number
  charge: number
  profit: number
  status: string
  is_manual: boolean
  is_scheduled: boolean
  platform_icon_url: string | null
  can_process_scheduled: boolean
  can_cancel: boolean
  can_cancel_repeat: boolean
  can_refill: boolean
  can_delete: boolean
  created_at: string
}

type OrderAction = "process_scheduled" | "cancel" | "cancel_repeat" | "refill" | "delete"

interface AdminOrderDetail {
  id: number
  order_code: string
  api_order_id: string | null
  status: string
  is_manual: boolean
  is_scheduled: boolean
  cancel_note: string
  user: {
    username: string
    email: string
    level: string
    name: string
    phone: string
  }
  financial: {
    charge: number
    base_cost: number
    profit: number
  }
  service: {
    id: string
    name: string
    category: string
    provider: string
    platform_icon_url: string | null
  }
  link: string
  quantity: number
  start_count: number
  remains: number
  comments: string
  scheduled_time: string | null
  dripfeed: {
    enabled: boolean
    runs: number
    interval: number
    current_run: number
    next_run: string | null
    progress: number
  }
  api_data: unknown
  api_response: unknown
  created_at: string
  updated_at: string
}

interface OrderStats {
  total: number
  completed: number
  pending: number
  processing: number
  in_progress: number
  canceled: number
  today_profit: number
  total_profit: number
}

interface FilterOption {
  value: string
  label: string
}

interface OrderFilters {
  orderCode: string
  status: string
  userId: string
  serviceId: string
  startDate: string
  endDate: string
  perPage: string
}

const EMPTY_FILTERS: OrderFilters = {
  orderCode: "",
  status: "all",
  userId: "",
  serviceId: "",
  startDate: "",
  endDate: "",
  perPage: "15",
}

const EMPTY_STATS: OrderStats = {
  total: 0,
  completed: 0,
  pending: 0,
  processing: 0,
  in_progress: 0,
  canceled: 0,
  today_profit: 0,
  total_profit: 0,
}

const STATUS_OPTIONS = [
  { value: "pending", label: "Đang chờ" },
  { value: "processing", label: "Đang xử lý" },
  { value: "in_progress", label: "Đang chạy" },
  { value: "completed", label: "Hoàn thành" },
  { value: "partial", label: "Một phần" },
  { value: "canceled", label: "Đã hủy" },
]

const FILTER_STATUS_OPTIONS = [
  { value: "all", label: "Tất cả" },
  ...STATUS_OPTIONS,
  { value: "scheduled", label: "Đặt lịch" },
]

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

function normalizeStatus(status: string): string {
  const value = (status || "").toLowerCase()
  if (value === "in progress" || value === "running") return "in_progress"
  if (value === "cancelled") return "canceled"
  return value || "pending"
}

function statusLabel(status: string, isScheduled = false): string {
  if (isScheduled && normalizeStatus(status) === "pending") return "Đặt lịch"
  const value = normalizeStatus(status)
  return STATUS_OPTIONS.find((option) => option.value === value)?.label || status
}

function formatNumber(value: number): string {
  return Number(value || 0).toLocaleString("vi-VN")
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (!value || Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

function formatJson(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—"
  if (typeof value === "string") {
    try {
      return JSON.stringify(JSON.parse(value), null, 2)
    } catch {
      return value
    }
  }
  return JSON.stringify(value, null, 2)
}

function statusClasses(status: string): string {
  const colors: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-400/10 dark:text-amber-300",
    processing: "bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-400/10 dark:text-sky-300",
    in_progress: "bg-blue-50 text-blue-700 ring-blue-600/15 dark:bg-blue-400/10 dark:text-blue-300",
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-400/10 dark:text-emerald-300",
    partial: "bg-orange-50 text-orange-700 ring-orange-600/15 dark:bg-orange-400/10 dark:text-orange-300",
    canceled: "bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-400/10 dark:text-rose-300",
    refunded: "bg-violet-50 text-violet-700 ring-violet-600/15 dark:bg-violet-400/10 dark:text-violet-300",
    scheduled: "bg-cyan-50 text-cyan-700 ring-cyan-600/15 dark:bg-cyan-400/10 dark:text-cyan-300",
  }
  return colors[normalizeStatus(status)] || "bg-slate-100 text-slate-700 ring-slate-500/15"
}

export default function AdminOrdersPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [orders, setOrders] = React.useState<AdminOrderRow[]>([])
  const [stats, setStats] = React.useState<OrderStats>(EMPTY_STATS)
  const [filterUsers, setFilterUsers] = React.useState<FilterOption[]>([])
  const [filterServices, setFilterServices] = React.useState<FilterOption[]>([])
  const [filters, setFilters] = React.useState<OrderFilters>(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = React.useState<OrderFilters>(EMPTY_FILTERS)
  const [loading, setLoading] = React.useState(true)
  const [updatingId, setUpdatingId] = React.useState<number | null>(null)
  const [actingId, setActingId] = React.useState<number | null>(null)
  const [detailOpen, setDetailOpen] = React.useState(false)
  const [detailLoading, setDetailLoading] = React.useState(false)
  const [detailError, setDetailError] = React.useState("")
  const [detailOrder, setDetailOrder] = React.useState<AdminOrderDetail | null>(null)
  const [detailRow, setDetailRow] = React.useState<AdminOrderRow | null>(null)
  const [page, setPage] = React.useState(1)
  const [lastPage, setLastPage] = React.useState(1)
  const [total, setTotal] = React.useState(0)
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("desc")

  const load = React.useCallback(async () => {
    try {
      const query = new URLSearchParams({
        page: String(page),
        status: appliedFilters.status,
        per_page: appliedFilters.perPage,
        sort_order: sortOrder,
      })
      if (appliedFilters.orderCode) query.set("order_code", appliedFilters.orderCode.trim())
      if (appliedFilters.userId) query.set("user_id", appliedFilters.userId)
      if (appliedFilters.serviceId) query.set("service_id", appliedFilters.serviceId)
      if (appliedFilters.startDate) query.set("start_date", appliedFilters.startDate)
      if (appliedFilters.endDate) query.set("end_date", appliedFilters.endDate)

      const response = await laravelApiFetch(`/admin/orders?${query.toString()}`)
      const data = (await response.json()) as {
        orders?: AdminOrderRow[]
        stats?: OrderStats
        filter_options?: { users?: FilterOption[]; services?: FilterOption[] }
        pagination?: { last_page: number; total: number }
        error?: string
        message?: string
      }
      if (!response.ok) {
        throw new Error(data.error || data.message || "Không thể tải danh sách đơn hàng.")
      }

      setOrders(data.orders || [])
      setStats(data.stats || EMPTY_STATS)
      setFilterUsers(data.filter_options?.users || [])
      setFilterServices(data.filter_options?.services || [])
      setLastPage(data.pagination?.last_page || 1)
      setTotal(data.pagination?.total || 0)
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể tải danh sách đơn hàng.")
    } finally {
      setLoading(false)
    }
  }, [appliedFilters, messageApi, page, sortOrder])

  React.useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      if (active) void load()
    })
    return () => {
      active = false
    }
  }, [load])

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      messageApi.warning("Ngày bắt đầu không được sau ngày kết thúc.")
      return
    }
    setLoading(true)
    setPage(1)
    setAppliedFilters({ ...filters })
  }

  function resetFilters() {
    setLoading(true)
    setFilters({ ...EMPTY_FILTERS })
    setAppliedFilters({ ...EMPTY_FILTERS })
    setSortOrder("desc")
    setPage(1)
  }

  function updateFilter<K extends keyof OrderFilters>(key: K, value: OrderFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  async function openOrderDetails(order: AdminOrderRow) {
    setDetailRow(order)
    setDetailOrder(null)
    setDetailError("")
    setDetailLoading(true)
    setDetailOpen(true)
    try {
      const response = await laravelApiFetch(`/admin/orders/${order.id}`)
      const data = (await response.json()) as { order?: AdminOrderDetail; error?: string; message?: string }
      if (!response.ok || !data.order) {
        throw new Error(data.error || data.message || "Không thể tải chi tiết đơn hàng.")
      }
      setDetailOrder(data.order)
    } catch (error) {
      setDetailError(error instanceof Error ? error.message : "Không thể tải chi tiết đơn hàng.")
    } finally {
      setDetailLoading(false)
    }
  }

  async function copyText(value: string, successMessage: string) {
    try {
      await navigator.clipboard.writeText(value)
      messageApi.success(successMessage)
    } catch {
      messageApi.error("Không thể sao chép dữ liệu.")
    }
  }

  async function handleStatusChange(orderId: number, newStatus: string) {
    setUpdatingId(orderId)
    try {
      const response = await laravelApiFetch(`/admin/orders/${orderId}/status`, {
        method: "POST",
        body: JSON.stringify({ status: newStatus }),
      })
      const data = (await response.json()) as { ok?: boolean; message?: string; error?: string }
      if (!response.ok) {
        messageApi.error(data.error || "Cập nhật trạng thái thất bại.")
        return
      }
      messageApi.success(data.message || "Đã cập nhật trạng thái đơn hàng.")
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
      )
      setLoading(true)
      await load()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Cập nhật trạng thái thất bại.")
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleOrderAction(order: AdminOrderRow, action: OrderAction) {
    setActingId(order.id)
    try {
      const response = await laravelApiFetch(`/admin/orders/${order.id}/action`, {
        method: "POST",
        body: JSON.stringify({ action }),
      })
      const data = (await response.json()) as { ok?: boolean; message?: string; error?: string }
      if (!response.ok) {
        throw new Error(data.error || data.message || "Không thể thực hiện thao tác này.")
      }

      messageApi.success(data.message || "Thao tác thành công.")
      if (detailRow?.id === order.id) {
        setDetailOpen(false)
        setDetailOrder(null)
        setDetailRow(null)
      }
      setLoading(true)
      if (action === "delete" && orders.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        await load()
      }
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể thực hiện thao tác này.")
    } finally {
      setActingId(null)
    }
  }

  function confirmOrderAction(order: AdminOrderRow, action: OrderAction) {
    const isScheduledCancel = order.is_scheduled && normalizeStatus(order.status) === "pending"
    const configs: Record<OrderAction, { title: string; description: string; okText: string; danger?: boolean }> = {
      process_scheduled: {
        title: "Xử lý đơn đặt lịch?",
        description: `Đơn #${order.order_code} sẽ được gửi đến nhà cung cấp ngay.`,
        okText: "Xử lý ngay",
      },
      cancel: {
        title: isScheduledCancel ? "Hủy đơn đặt lịch?" : "Hủy đơn hàng?",
        description: isScheduledCancel
          ? `Đơn #${order.order_code} sẽ bị hủy lịch và hoàn tiền theo quy trình Laravel.`
          : `Yêu cầu hủy đơn #${order.order_code} sẽ được gửi đến nhà cung cấp.`,
        okText: isScheduledCancel ? "Hủy đặt lịch" : "Hủy đơn",
        danger: true,
      },
      cancel_repeat: {
        title: "Dừng lặp lại đơn hàng?",
        description: `Các lượt lặp tiếp theo của đơn #${order.order_code} sẽ không được thực hiện.`,
        okText: "Dừng lặp lại",
        danger: true,
      },
      refill: {
        title: "Gửi yêu cầu bảo hành?",
        description: `Hệ thống sẽ gửi yêu cầu bảo hành cho đơn #${order.order_code}.`,
        okText: "Bảo hành",
      },
      delete: {
        title: "Xóa đơn hàng?",
        description: `Đơn #${order.order_code} sẽ bị xóa vĩnh viễn.`,
        okText: "Xóa đơn",
        danger: true,
      },
    }
    const config = configs[action]
    const execute = () => handleOrderAction(order, action)

    if (!confirmModal) {
      if (window.confirm(`${config.title}\n${config.description}`)) void execute()
      return
    }

    confirmModal.confirm({
      title: config.title,
      content: config.description,
      okText: config.okText,
      cancelText: "Đóng",
      okButtonProps: { danger: config.danger, loading: actingId === order.id },
      onOk: execute,
    })
  }

  function getOrderActionItems(order: AdminOrderRow): MenuProps["items"] {
    const items: NonNullable<MenuProps["items"]> = [
      { key: "details", icon: <Eye className="size-4" />, label: "Chi tiết" },
    ]
    if (order.can_process_scheduled) {
      items.push({ key: "process_scheduled", icon: <PlayCircle className="size-4" />, label: "Xử lý ngay" })
    }
    if (order.can_cancel) {
      items.push({
        key: "cancel",
        icon: <XCircle className="size-4" />,
        label: order.is_scheduled && normalizeStatus(order.status) === "pending" ? "Hủy đặt lịch" : "Hủy đơn",
        danger: true,
      })
    }
    if (order.can_cancel_repeat) {
      items.push({ key: "cancel_repeat", icon: <Repeat2 className="size-4" />, label: "Hủy lặp lại" })
    }
    if (order.can_refill) {
      items.push({ key: "refill", icon: <RotateCcw className="size-4" />, label: "Bảo hành" })
    }
    if (order.can_delete) {
      if (items.length > 0) items.push({ type: "divider" })
      items.push({ key: "delete", icon: <Trash2 className="size-4" />, label: "Xóa đơn", danger: true })
    }
    return items
  }

  const summaryCards = [
    { label: "Tổng đơn", value: stats.total, icon: ListOrdered, color: "blue", status: "all" },
    { label: "Hoàn thành", value: stats.completed, icon: CheckCircle2, color: "green", status: "completed" },
    { label: "Đang chờ", value: stats.pending, icon: Clock3, color: "amber", status: "pending" },
    { label: "Đang xử lý", value: stats.processing, icon: RefreshCw, color: "cyan", status: "processing" },
    { label: "Đang chạy", value: stats.in_progress, icon: BadgeCheck, color: "indigo", status: "in_progress" },
    { label: "Đã hủy", value: stats.canceled, icon: XCircle, color: "rose", status: "canceled" },
    {
      label: "Lợi nhuận hôm nay",
      value: stats.today_profit,
      icon: CircleDollarSign,
      color: "green",
      status: null,
    },
  ] as const
  const startItem = total === 0 ? 0 : (page - 1) * Number(appliedFilters.perPage) + 1
  const endItem = Math.min(page * Number(appliedFilters.perPage), total)

  return (
    <AdminLayout>
      <div className="space-y-5 pb-2">
        <div>
          <h2 className="text-[22px] font-bold tracking-tight text-[#1D2630] dark:text-white">
            Quản lý đơn hàng
          </h2>
          <p className="mt-1 text-[13.5px] text-[#5B6B79] dark:text-[#8996A4]">
            Theo dõi và xử lý đơn hàng trên toàn hệ thống
          </p>
        </div>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
          {summaryCards.map((card) => {
            const Icon = card.icon
            const selected = card.status !== null && appliedFilters.status === card.status
            const colorClasses: Record<string, string> = {
              blue: "bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-300",
              green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300",
              amber: "bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300",
              cyan: "bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300",
              indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300",
              rose: "bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300",
            }
            return (
              <button
                key={card.label}
                type="button"
                disabled={card.status === null}
                onClick={() => {
                  if (card.status === null) return
                  const nextFilters = { ...appliedFilters, status: card.status }
                  setLoading(true)
                  setFilters(nextFilters)
                  setAppliedFilters(nextFilters)
                  setPage(1)
                }}
                className={`rounded-xl border bg-white p-3.5 text-left shadow-2xs transition dark:bg-[#1D2630] ${
                  selected
                    ? "border-[#4680FF] ring-2 ring-[#4680FF]/10"
                    : "border-[#DBE0E5] hover:border-[#B9C9E8] dark:border-[#3E4853]"
                } ${card.status === null ? "cursor-default" : "cursor-pointer"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                    {card.label}
                  </span>
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${colorClasses[card.color]}`}>
                    <Icon className="size-4" />
                  </span>
                </span>
                <span
                  className="mt-2 block truncate text-[18px] font-bold text-[#1D2630] dark:text-white"
                  title={card.status === null ? `Tổng: ${formatNumber(stats.total_profit)} ₫` : undefined}
                >
                  {card.status === null ? `${formatNumber(card.value)} ₫` : formatNumber(card.value)}
                </span>
              </button>
            )
          })}
        </section>

        <section className="overflow-visible rounded-xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-4 py-3.5 dark:border-[#3E4853]">
            <SlidersHorizontal className="size-4 text-[#4680FF]" />
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Bộ lọc đơn hàng</h3>
          </div>
          <form onSubmit={applyFilters} className="space-y-4 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                  Mã đơn
                </span>
                <input
                  value={filters.orderCode}
                  onChange={(event) => updateFilter("orderCode", event.target.value)}
                  placeholder="VD: 1234567"
                  className={FIELD_CLASS}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                  Trạng thái
                </span>
                <select
                  value={filters.status}
                  onChange={(event) => updateFilter("status", event.target.value)}
                  className={FIELD_CLASS}
                >
                  {FILTER_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                  Người đặt
                </span>
                <select
                  value={filters.userId}
                  onChange={(event) => updateFilter("userId", event.target.value)}
                  className={FIELD_CLASS}
                >
                  <option value="">Tất cả người dùng</option>
                  {filterUsers.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                  Dịch vụ
                </span>
                <select
                  value={filters.serviceId}
                  onChange={(event) => updateFilter("serviceId", event.target.value)}
                  className={FIELD_CLASS}
                >
                  <option value="">Tất cả dịch vụ</option>
                  {filterServices.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                  Hiển thị
                </span>
                <select
                  value={filters.perPage}
                  onChange={(event) => updateFilter("perPage", event.target.value)}
                  className={FIELD_CLASS}
                >
                  {[15, 25, 50, 100].map((count) => (
                    <option key={count} value={count}>
                      {count} dòng
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(180px,240px)_minmax(180px,240px)_auto]">
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                  Từ ngày
                </span>
                <span className="relative block">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8996A4]" />
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(event) => updateFilter("startDate", event.target.value)}
                    className={`${FIELD_CLASS} pl-9`}
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                  Đến ngày
                </span>
                <span className="relative block">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8996A4]" />
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(event) => updateFilter("endDate", event.target.value)}
                    className={`${FIELD_CLASS} pl-9`}
                  />
                </span>
              </label>
              <div className="flex items-end gap-2 sm:col-span-2 xl:col-span-1">
                <button
                  type="submit"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#4680FF] px-3 text-[12.5px] font-semibold text-white transition hover:bg-[#376DFF]"
                >
                  <Search className="size-3.5" />
                  Tìm kiếm
                </button>
                <button
                  type="button"
                  onClick={resetFilters}
                  title="Xóa bộ lọc"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#DBE0E5] px-3 text-[12.5px] font-semibold text-[#5B6B79] transition hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:text-[#BEC8D0]"
                >
                  <RefreshCw className="size-3.5" />
                  Làm mới
                </button>
              </div>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DBE0E5]/70 px-4 py-3.5 dark:border-[#3E4853]">
            <h3 className="flex items-center gap-2 text-[14px] font-bold text-[#1D2630] dark:text-white">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#4680FF]/10 text-[#4680FF]">
                <ListOrdered className="size-4" />
              </span>
              Danh sách đơn hàng
              <span className="rounded-full bg-[#F3F5F7] px-2 py-0.5 text-[11px] font-bold text-[#5B6B79] dark:bg-[#131920] dark:text-[#BEC8D0]">
                {formatNumber(total)}
              </span>
            </h3>
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="mr-1 text-[#8996A4]">Sắp xếp:</span>
              {(["desc", "asc"] as const).map((order) => (
                <button
                  key={order}
                  type="button"
                  onClick={() => {
                    if (order === sortOrder) return
                    setLoading(true)
                    setPage(1)
                    setSortOrder(order)
                  }}
                  className={`rounded-lg px-2.5 py-1.5 font-semibold transition ${
                    sortOrder === order
                      ? "bg-[#4680FF] text-white"
                      : "text-[#5B6B79] hover:bg-[#F3F5F7] hover:text-[#4680FF] dark:text-[#BEC8D0] dark:hover:bg-white/5"
                  }`}
                >
                  {order === "desc" ? "Mới nhất" : "Cũ nhất"}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setLoading(true)
                  void load()
                }}
                disabled={loading}
                title="Tải lại dữ liệu"
                className="ml-1 inline-flex size-8 items-center justify-center rounded-lg border border-[#DBE0E5] text-[#5B6B79] transition hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:text-[#BEC8D0]"
              >
                <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-[13px]">
              <thead className="bg-[#F8F9FA] text-[11.5px] font-bold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                <tr>
                  <th className="px-4 py-3.5">Đơn hàng / Dịch vụ</th>
                  <th className="px-4 py-3.5">Người đặt</th>
                  <th className="px-4 py-3.5 text-center">Số lượng</th>
                  <th className="px-4 py-3.5 text-right">Thanh toán</th>
                  <th className="px-4 py-3.5 text-right">Lợi nhuận</th>
                  <th className="px-4 py-3.5 text-center">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-[#5B6B79] dark:text-[#8996A4]">
                      <RefreshCw className="mx-auto mb-2 size-5 animate-spin text-[#4680FF]" />
                      Đang tải danh sách đơn hàng...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-[#F3F5F7] text-[#8996A4] dark:bg-[#131920]">
                        <ListOrdered className="size-5" />
                      </div>
                      <p className="mt-3 text-[13px] font-semibold text-[#1D2630] dark:text-white">
                        Không tìm thấy đơn hàng nào
                      </p>
                      <p className="mt-1 text-[12px] text-[#8996A4]">Thử thay đổi bộ lọc để xem kết quả</p>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-[#F8F9FA] dark:hover:bg-white/[0.025]"
                    >
                      <td className="max-w-[360px] px-4 py-3.5">
                        <div className="flex items-start gap-2.5">
                          {order.platform_icon_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={order.platform_icon_url}
                              alt=""
                              className="mt-0.5 size-8 shrink-0 rounded-lg border border-[#DBE0E5] bg-white object-contain p-1 dark:border-[#3E4853]"
                            />
                          ) : (
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#4680FF]/10 text-[#4680FF]">
                              <ListOrdered className="size-4" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-[#1D2630] dark:text-white">
                              {order.service_name}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                              <span className="font-mono font-bold text-[#4680FF]">#{order.order_code}</span>
                              <span className="text-[#8996A4]">{formatDate(order.created_at)}</span>
                            </div>
                            <a
                              href={order.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 block max-w-[300px] truncate text-[11px] text-[#5B6B79] hover:text-[#4680FF] dark:text-[#8996A4]"
                              title={order.link}
                            >
                              {order.link || "—"}
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-[#1D2630] dark:text-white">{order.username}</span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="font-mono font-bold text-[#1D2630] dark:text-white">
                          {formatNumber(order.quantity)}
                        </span>
                        <span className="mt-0.5 block text-[10.5px] text-[#8996A4]">
                          Còn lại {formatNumber(order.remains)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold text-[#1D2630] dark:text-white">
                        {formatNumber(order.charge)} ₫
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono font-bold ${
                          order.profit >= 0 ? "text-[#21976C]" : "text-[#DC2626]"
                        }`}
                      >
                        {formatNumber(order.profit)} ₫
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex flex-col items-center gap-1.5">
                          <span
                            className={`inline-flex rounded-md px-2 py-1 text-[10.5px] font-bold ring-1 ring-inset ${statusClasses(order.is_scheduled ? "scheduled" : order.status)}`}
                          >
                            {statusLabel(order.status, order.is_scheduled)}
                          </span>
                          {order.is_manual && (
                            <select
                              aria-label={`Cập nhật trạng thái đơn ${order.order_code}`}
                              disabled={updatingId === order.id}
                              value={normalizeStatus(order.status)}
                              onChange={(event) => void handleStatusChange(order.id, event.target.value)}
                              className="h-7 max-w-[145px] rounded-md border border-[#DBE0E5] bg-white px-1.5 text-[10.5px] text-[#5B6B79] outline-none focus:border-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:bg-[#131920] dark:text-[#BEC8D0]"
                            >
                              {STATUS_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void openOrderDetails(order)}
                            title="Chi tiết"
                            className="inline-flex size-8 items-center justify-center rounded-lg bg-[#4680FF] text-white transition hover:bg-[#376DFF]"
                          >
                            <Eye className="size-3.5" />
                          </button>
                          {(getOrderActionItems(order)?.length || 0) > 0 && (
                            <Dropdown
                              trigger={["click"]}
                              placement="bottomRight"
                              menu={{
                                items: getOrderActionItems(order),
                                onClick: ({ key }) => {
                                  if (key === "details") void openOrderDetails(order)
                                  else confirmOrderAction(order, key as OrderAction)
                                },
                              }}
                            >
                              <button
                                type="button"
                                disabled={actingId === order.id}
                                title="Thao tác khác"
                                className="inline-flex size-8 items-center justify-center rounded-lg border border-[#DBE0E5] text-[#5B6B79] transition hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:text-[#8996A4]"
                              >
                                {actingId === order.id ? (
                                  <RefreshCw className="size-3.5 animate-spin" />
                                ) : (
                                  <EllipsisVertical className="size-3.5" />
                                )}
                              </button>
                            </Dropdown>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DBE0E5]/70 px-4 py-3 dark:border-[#3E4853]">
            <span className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
              Hiển thị <strong className="text-[#1D2630] dark:text-white">{formatNumber(startItem)}–{formatNumber(endItem)}</strong>
              {" "}trong <strong className="text-[#1D2630] dark:text-white">{formatNumber(total)}</strong> đơn hàng
            </span>
            <div className="flex items-center gap-2">
              <span className="mr-1 text-[12px] text-[#8996A4]">
                Trang {page} / {lastPage}
              </span>
              <button
                type="button"
                disabled={loading || page <= 1}
                onClick={() => {
                  setLoading(true)
                  setPage((current) => Math.max(1, current - 1))
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 text-[12px] font-semibold text-[#5B6B79] transition hover:border-[#4680FF] hover:text-[#4680FF] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3E4853] dark:text-[#BEC8D0]"
              >
                <ChevronLeft className="size-3.5" />
                Trước
              </button>
              <button
                type="button"
                disabled={loading || page >= lastPage}
                onClick={() => {
                  setLoading(true)
                  setPage((current) => Math.min(lastPage, current + 1))
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 text-[12px] font-semibold text-[#5B6B79] transition hover:border-[#4680FF] hover:text-[#4680FF] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3E4853] dark:text-[#BEC8D0]"
              >
                Sau
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>

      <Modal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        centered
        width={1080}
        footer={null}
        title="Chi tiết đơn hàng"
        styles={{ body: { maxHeight: "78vh", overflowY: "auto" } }}
      >
        {detailLoading ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center text-[#5B6B79] dark:text-[#8996A4]">
            <RefreshCw className="mb-3 size-6 animate-spin text-[#4680FF]" />
            Đang tải chi tiết đơn hàng...
          </div>
        ) : detailError ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
            <XCircle className="mb-3 size-9 text-[#DC2626]" />
            <p className="text-[14px] font-semibold text-[#1D2630] dark:text-white">{detailError}</p>
            {detailRow && (
              <button
                type="button"
                onClick={() => void openOrderDetails(detailRow)}
                className="mt-4 h-9 rounded-lg bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white"
              >
                Tải lại
              </button>
            )}
          </div>
        ) : detailOrder ? (
          <div className="space-y-4 pt-1 text-[13px]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DBE0E5] pb-3 dark:border-[#3E4853]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[18px] font-bold text-[#4680FF]">#{detailOrder.order_code}</span>
                <span
                  className={`inline-flex rounded-md px-2 py-1 text-[11px] font-bold ring-1 ring-inset ${statusClasses(
                    detailOrder.is_scheduled ? "scheduled" : detailOrder.status
                  )}`}
                >
                  {statusLabel(detailOrder.status, detailOrder.is_scheduled)}
                </span>
                <span className="rounded-md bg-[#F3F5F7] px-2 py-1 font-mono text-[11px] text-[#5B6B79] dark:bg-[#131920] dark:text-[#BEC8D0]">
                  API: {detailOrder.api_order_id || "—"}
                </span>
              </div>
              {detailOrder.is_manual && (
                <span className="rounded-md bg-amber-50 px-2 py-1 text-[10.5px] font-bold text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
                  ĐƠN THỦ CÔNG
                </span>
              )}
            </div>

            {normalizeStatus(detailOrder.status) === "canceled" && detailOrder.cancel_note && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300">
                <strong>Lý do hủy:</strong> {detailOrder.cancel_note}
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-3">
              <section className="rounded-xl border border-[#DBE0E5] bg-[#F8F9FA]/60 dark:border-[#3E4853] dark:bg-[#131920]">
                <h3 className="flex items-center gap-2 border-b border-[#DBE0E5] px-3.5 py-3 font-bold text-[#1D2630] dark:border-[#3E4853] dark:text-white">
                  <UserRound className="size-4 text-[#4680FF]" /> Người đặt
                </h3>
                <div className="space-y-1.5 p-3.5">
                  <p className="font-bold text-[#1D2630] dark:text-white">{detailOrder.user.username}</p>
                  {detailOrder.user.email ? (
                    <a href={`mailto:${detailOrder.user.email}`} className="block break-all text-[#4680FF] hover:underline">
                      {detailOrder.user.email}
                    </a>
                  ) : (
                    <span className="text-[#8996A4]">Chưa có email</span>
                  )}
                  <p className="text-[#5B6B79] dark:text-[#8996A4]">
                    <span className="mr-1.5 rounded bg-[#4680FF]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#4680FF]">
                      {detailOrder.user.level}
                    </span>
                    {detailOrder.user.name} · {detailOrder.user.phone}
                  </p>
                </div>
              </section>

              <section className="rounded-xl border border-[#DBE0E5] bg-[#F8F9FA]/60 dark:border-[#3E4853] dark:bg-[#131920]">
                <h3 className="flex items-center gap-2 border-b border-[#DBE0E5] px-3.5 py-3 font-bold text-[#1D2630] dark:border-[#3E4853] dark:text-white">
                  <Wallet className="size-4 text-[#4680FF]" /> Tài chính
                </h3>
                <div className="divide-y divide-[#DBE0E5] p-3.5 dark:divide-[#3E4853]">
                  <div className="flex justify-between py-1.5"><span className="text-[#5B6B79]">Giá bán</span><strong className="text-[#21976C]">{formatNumber(detailOrder.financial.charge)} ₫</strong></div>
                  <div className="flex justify-between py-1.5"><span className="text-[#5B6B79]">Giá gốc</span><strong>{formatNumber(detailOrder.financial.base_cost)} ₫</strong></div>
                  <div className="flex justify-between py-1.5"><span className="font-semibold">Lợi nhuận</span><strong className={detailOrder.financial.profit >= 0 ? "text-[#21976C]" : "text-[#DC2626]"}>{formatNumber(detailOrder.financial.profit)} ₫</strong></div>
                </div>
              </section>

              <section className="rounded-xl border border-[#DBE0E5] bg-[#F8F9FA]/60 dark:border-[#3E4853] dark:bg-[#131920]">
                <h3 className="flex items-center gap-2 border-b border-[#DBE0E5] px-3.5 py-3 font-bold text-[#1D2630] dark:border-[#3E4853] dark:text-white">
                  <PackageOpen className="size-4 text-[#4680FF]" /> Dịch vụ & đơn hàng
                </h3>
                <div className="space-y-3 p-3.5">
                  <div className="flex gap-2.5">
                    {detailOrder.service.platform_icon_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={detailOrder.service.platform_icon_url} alt="" className="size-8 rounded-lg bg-white object-contain p-1" />
                    ) : (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#4680FF]/10 text-[#4680FF]"><PackageOpen className="size-4" /></span>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1D2630] dark:text-white">{detailOrder.service.name}</p>
                      <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-700">#{detailOrder.service.id}</span>
                        {detailOrder.service.category && <span className="rounded bg-blue-50 px-1.5 py-0.5 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">{detailOrder.service.category}</span>}
                        {detailOrder.service.provider && <span className="rounded bg-cyan-50 px-1.5 py-0.5 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">{detailOrder.service.provider}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="min-w-0 flex-1 truncate rounded-lg border border-[#DBE0E5] bg-white px-2.5 py-2 font-mono text-[11px] dark:border-[#3E4853] dark:bg-[#1D2630]" title={detailOrder.link}>
                      {detailOrder.link || "—"}
                    </span>
                    <button type="button" onClick={() => void copyText(detailOrder.link, "Đã sao chép link.")} className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#DBE0E5] dark:border-[#3E4853]" title="Sao chép"><Copy className="size-3.5" /></button>
                    {detailOrder.link && <a href={detailOrder.link} target="_blank" rel="noopener noreferrer" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#4680FF] text-white" title="Mở link"><Link2 className="size-3.5" /></a>}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div><span className="block text-[#8996A4]">Số lượng</span><strong>{formatNumber(detailOrder.quantity)}</strong></div>
                    <div><span className="block text-[#8996A4]">Ban đầu</span><strong>{formatNumber(detailOrder.start_count)}</strong></div>
                    <div><span className="block text-[#8996A4]">Còn lại</span><strong>{formatNumber(detailOrder.remains)}</strong></div>
                  </div>
                </div>
              </section>
            </div>

            {detailOrder.comments && (
              <section className="rounded-xl border border-[#DBE0E5] p-3.5 dark:border-[#3E4853]">
                <h3 className="mb-2 font-bold text-[#1D2630] dark:text-white">Ghi chú / Comments</h3>
                <pre className="max-h-28 overflow-auto whitespace-pre-wrap rounded-lg bg-[#F8F9FA] p-3 text-[11px] dark:bg-[#131920]">{detailOrder.comments}</pre>
              </section>
            )}

            {(detailOrder.is_scheduled || detailOrder.dripfeed.enabled) && (
              <section className="rounded-xl border border-[#DBE0E5] p-3.5 dark:border-[#3E4853]">
                <h3 className="mb-3 flex items-center gap-2 font-bold text-[#1D2630] dark:text-white"><CalendarClock className="size-4 text-[#4680FF]" /> Cấu hình</h3>
                <div className="flex flex-wrap gap-5 text-[#5B6B79] dark:text-[#BEC8D0]">
                  {detailOrder.is_scheduled && <span>Đặt lịch: <strong className="text-[#1D2630] dark:text-white">{detailOrder.scheduled_time ? formatDate(detailOrder.scheduled_time) : "—"}</strong></span>}
                  {detailOrder.dripfeed.enabled && <span>Dripfeed: <strong className="text-[#1D2630] dark:text-white">{detailOrder.dripfeed.runs} lần / {detailOrder.dripfeed.interval} phút</strong></span>}
                </div>
                {detailOrder.dripfeed.enabled && detailOrder.dripfeed.runs > 0 && (
                  <div className="mt-3">
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#E8EBEF] dark:bg-[#3E4853]"><div className="h-full rounded-full bg-amber-500" style={{ width: `${detailOrder.dripfeed.progress}%` }} /></div>
                    <p className="mt-1 text-[11px] text-[#8996A4]">{detailOrder.dripfeed.current_run}/{detailOrder.dripfeed.runs}{detailOrder.dripfeed.next_run ? ` · Tiếp: ${formatDate(detailOrder.dripfeed.next_run)}` : ""}</p>
                  </div>
                )}
              </section>
            )}

            <section className="rounded-xl border border-[#DBE0E5] dark:border-[#3E4853]">
              <h3 className="flex items-center justify-between border-b border-[#DBE0E5] px-3.5 py-3 font-bold text-[#1D2630] dark:border-[#3E4853] dark:text-white">
                <span className="flex items-center gap-2"><Code2 className="size-4 text-[#4680FF]" /> Dữ liệu API</span>
                <span className="rounded bg-[#F3F5F7] px-1.5 py-0.5 text-[9px] text-[#8996A4] dark:bg-[#131920]">GỠ LỖI</span>
              </h3>
              <div className="grid gap-3 p-3.5 md:grid-cols-2">
                {([[
                  "Request",
                  detailOrder.api_data,
                ], ["Response", detailOrder.api_response]] as const).map(([label, value]) => (
                  <div key={label} className="overflow-hidden rounded-lg border border-[#DBE0E5] dark:border-[#3E4853]">
                    <div className="flex items-center justify-between bg-[#F3F5F7] px-3 py-2 text-[11px] font-bold dark:bg-[#131920]">
                      {label}
                      <button type="button" onClick={() => void copyText(formatJson(value), `Đã sao chép ${label}.`)} className="text-[#8996A4] hover:text-[#4680FF]"><Copy className="size-3.5" /></button>
                    </div>
                    <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-all bg-[#111827] p-3 text-[10.5px] leading-5 text-[#D1D5DB]">{formatJson(value)}</pre>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DBE0E5] pt-3 text-[11px] text-[#8996A4] dark:border-[#3E4853]">
              <span>Tạo {formatDate(detailOrder.created_at)}</span>
              <span>Cập nhật {formatDate(detailOrder.updated_at)}</span>
            </div>

            {detailRow && (detailRow.can_cancel || detailRow.can_cancel_repeat || detailRow.can_refill || detailRow.can_process_scheduled || detailRow.can_delete) && (
              <div className="flex flex-wrap justify-center gap-2 border-t border-[#DBE0E5] pt-3 dark:border-[#3E4853]">
                {detailRow.can_process_scheduled && <button type="button" onClick={() => confirmOrderAction(detailRow, "process_scheduled")} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#21976C] px-3 text-[12px] font-semibold text-white"><PlayCircle className="size-3.5" /> Xử lý ngay</button>}
                {detailRow.can_cancel && <button type="button" onClick={() => confirmOrderAction(detailRow, "cancel")} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#DC2626] px-3 text-[12px] font-semibold text-white"><XCircle className="size-3.5" /> {detailRow.is_scheduled ? "Hủy đặt lịch" : "Hủy đơn"}</button>}
                {detailRow.can_cancel_repeat && <button type="button" onClick={() => confirmOrderAction(detailRow, "cancel_repeat")} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-[12px] font-semibold text-white"><Repeat2 className="size-3.5" /> Hủy lặp lại</button>}
                {detailRow.can_refill && <button type="button" onClick={() => confirmOrderAction(detailRow, "refill")} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sky-600 px-3 text-[12px] font-semibold text-white"><RotateCcw className="size-3.5" /> Bảo hành</button>}
                {detailRow.can_delete && <button type="button" onClick={() => confirmOrderAction(detailRow, "delete")} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DC2626] px-3 text-[12px] font-semibold text-[#DC2626]"><Trash2 className="size-3.5" /> Xóa</button>}
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </AdminLayout>
  )
}
