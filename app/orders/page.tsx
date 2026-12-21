"use client"

import { laravelApiFetch } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import { Dropdown, Tooltip } from "antd"
import { AppLayout } from "@/components/dashboard/app-layout"
import { AppTable } from "@/components/ui/app-table"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { Button } from "@/components/ui/button"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { formatDateTime, formatVnd } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  Eye,
  Info,
  Layers,
  Link2,
  Loader2,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Wallet,
  X,
  XCircle,
} from "lucide-react"

interface OrderItem {
  id: number
  order_code: string
  provider_order_id?: string | null
  platform_name: string
  platform_icon?: string | null
  service_name: string
  server_code: string
  server_name: string
  target_link: string
  quantity: number
  start_count: number
  remains: number
  unit_price: number
  discount_amount: number
  total_price: number
  coupon_code: string | null
  note: string | null
  note_admin?: string | null
  comments?: string | null
  is_refund?: number
  is_warranty?: number
  status: string
  created_at: string
  updated_at?: string | null
  server_id?: number
}

const statusMap: Record<string, { label: string; cls: string }> = {
  pending: {
    label: "Đang chờ",
    cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  },
  processing: {
    label: "Đang xử lý",
    cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  },
  in_progress: {
    label: "Đang chạy",
    cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  },
  "in progress": {
    label: "Đang chạy",
    cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  },
  completed: {
    label: "Hoàn thành",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  },
  partial: {
    label: "Hoàn 1 phần",
    cls: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
  },
  canceled: {
    label: "Đã hủy",
    cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  },
  cancelled: {
    label: "Đã hủy",
    cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  },
  refunded: {
    label: "Hoàn tiền",
    cls: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30",
  },
  scheduled: {
    label: "Đặt lịch",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
  },
}

export default function OrdersPage() {
  const messageApi = useNotify()
  const modalApi = useConfirmModal()
  const [orders, setOrders] = React.useState<OrderItem[]>([])
  const [filter, setFilter] = React.useState("all")
  const [search, setSearch] = React.useState("")
  const [perPage, setPerPage] = React.useState<number>(10)
  const [sortBy, setSortBy] = React.useState<string>("created_at")
  const [sortOrder, setSortOrder] = React.useState<"desc" | "asc">("desc")
  const [platformFilter, setPlatformFilter] = React.useState<string>("all")
  const [serviceFilter, setServiceFilter] = React.useState<string>("all")
  const [error, setError] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [selectedOrder, setSelectedOrder] = React.useState<OrderItem | null>(null)
  const [selectedRowKeys, setSelectedRowKeys] = React.useState<React.Key[]>([])
  const [bulkAction, setBulkAction] = React.useState<"cancel" | "warranty" | "reorder" | null>(null)

  const selectedOrders = React.useMemo(() => {
    const selectedIds = new Set(selectedRowKeys.map(String))
    return orders.filter((order) => selectedIds.has(String(order.id)))
  }, [orders, selectedRowKeys])

  const setNotice = React.useCallback(
    (text: string) => {
      if (text) messageApi.success(text)
    },
    [messageApi]
  )

  const loadOrders = React.useCallback(() => {
    setLoading(true)
    laravelApiFetch("/orders")
      .then((r) => r.json())
      .then((d: { orders?: OrderItem[]; error?: string }) => {
        if (d.error) setError(d.error)
        else setOrders(d.orders || [])
      })
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    loadOrders()
  }, [loadOrders])

  async function handleOrderAction(orderId: number, action: "cancel" | "warranty" | "sync") {
    setNotice("")
    const res = await laravelApiFetch("/orders/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, action }),
    })
    const d = (await res.json()) as { message?: string; error?: string }
    if (!res.ok) messageApi.error(d.error || "Thao tác thất bại.")
    else {
      messageApi.success(d.message || "Đã xử lý thành công!")
      setSelectedOrder(null)
      loadOrders()
    }
  }

  async function copySelectedValues(type: string) {
    const values = selectedOrders
      .map((order) => {
        if (type === "links") return order.target_link
        if (type === "order_ids") return order.order_code
        if (type === "service_ids") return order.server_code.replace(/^SV/i, "")
        return ""
      })
      .filter(Boolean)

    if (values.length === 0) {
      messageApi.error("Không có dữ liệu để sao chép.")
      return
    }

    try {
      await navigator.clipboard.writeText(values.join("\n"))
      messageApi.success(`Đã sao chép ${values.length} mục.`)
    } catch {
      messageApi.error("Không thể truy cập clipboard.")
    }
  }

  async function runBulkAction(action: "cancel" | "warranty" | "reorder") {
    const eligibleOrders = selectedOrders.filter((order) => {
      const status = (order.status || "").toLowerCase()
      const isFinal = ["completed", "canceled", "cancelled", "refunded"].includes(status)
      if (action === "warranty") {
        return Number(order.is_warranty) === 1 && (status === "completed" || status === "partial")
      }
      if (action === "cancel") {
        return Number(order.is_refund) === 1 && !isFinal
      }
      return true
    })
    const skippedCount = selectedOrders.length - eligibleOrders.length

    if (eligibleOrders.length === 0) {
      messageApi.error("Không có đơn nào đủ điều kiện thực hiện thao tác này.")
      return
    }

    setBulkAction(action)
    let successCount = 0
    const failures: string[] = []

    for (const order of eligibleOrders) {
      try {
        const response =
          action === "reorder"
            ? await laravelApiFetch("/orders", {
                method: "POST",
                body: JSON.stringify({
                  serverId: order.server_id,
                  targetLink: order.target_link,
                  quantity: order.quantity,
                  comments: order.comments || undefined,
                  note: order.note || undefined,
                }),
              })
            : await laravelApiFetch("/orders/action", {
                method: "POST",
                body: JSON.stringify({ orderId: order.id, action }),
              })
        const data = (await response.json()) as { message?: string; error?: string }
        if (!response.ok) {
          throw new Error(data.error || "Thao tác thất bại.")
        }
        successCount += 1
      } catch (error) {
        const reason = error instanceof Error ? error.message : "Lỗi kết nối máy chủ."
        failures.push(`#${order.order_code}: ${reason}`)
      }
    }

    setBulkAction(null)
    setSelectedRowKeys([])
    loadOrders()

    const actionLabel =
      action === "reorder"
        ? "đặt lại"
        : action === "warranty"
          ? "gửi bảo hành bù"
          : "gửi yêu cầu hủy"
    if (failures.length === 0) {
      messageApi.success(`Đã ${actionLabel} ${successCount} đơn.`)
      return
    }

    const skippedMessage = skippedCount > 0 ? ` Bỏ qua ${skippedCount} đơn không đủ điều kiện.` : ""
    messageApi.error(
      `${successCount}/${eligibleOrders.length} đơn đã xử lý.${skippedMessage} ${failures
        .slice(0, 2)
        .join(" ")}`
    )
  }

  function confirmBulkAction(action: "cancel" | "warranty" | "reorder") {
    const title =
      action === "reorder"
        ? "Đặt lại các đơn đã chọn?"
        : action === "warranty"
          ? "Gửi yêu cầu bảo hành bù?"
          : "Gửi yêu cầu hủy các đơn đã chọn?"
    const content =
      action === "reorder"
        ? `Sẽ tạo tối đa ${selectedOrders.length} đơn mới theo link và số lượng cũ. Đơn mới sẽ bị tính phí theo giá hiện tại.`
        : action === "warranty"
          ? `Gửi yêu cầu bảo hành cho các đơn đủ điều kiện trong ${selectedOrders.length} đơn đã chọn?`
          : `Gửi yêu cầu hủy cho các đơn đủ điều kiện trong ${selectedOrders.length} đơn đã chọn?`

    if (!modalApi) {
      messageApi.error("Không thể mở hộp thoại xác nhận.")
      return
    }

    modalApi.confirm({
      title,
      content,
      okText: action === "reorder" ? "Đặt lại" : "Xác nhận",
      cancelText: "Hủy",
      okButtonProps: action === "cancel" ? { danger: true } : undefined,
      onOk: () => runBulkAction(action),
    })
  }

  const counts = React.useMemo(() => {
    const isRunning = (s: string) =>
      s === "processing" || s === "in_progress" || s === "in progress" || s === "running"
    const isCanceledOrRefunded = (s: string) =>
      s === "refunded" || s === "cancelled" || s === "canceled"
    return {
      all: orders.length,
      processing: orders.filter((o) => isRunning(o.status)).length,
      completed: orders.filter((o) => o.status === "completed").length,
      pending: orders.filter((o) => o.status === "pending").length,
      refunded: orders.filter((o) => isCanceledOrRefunded(o.status)).length,
      totalSpent: orders
        .filter((o) => !isCanceledOrRefunded(o.status))
        .reduce((acc, o) => acc + Number(o.total_price || 0), 0),
    }
  }, [orders])

  const platformPills = React.useMemo(() => {
    const map = new Map<string, string | null>()
    for (const o of orders) {
      if (o.platform_name && !map.has(o.platform_name)) {
        map.set(o.platform_name, o.platform_icon || null)
      }
    }
    return Array.from(map.entries()).map(([name, icon]) => ({ name, icon }))
  }, [orders])

  const serviceOptions = React.useMemo(() => {
    const set = new Set<string>()
    for (const o of orders) {
      if (platformFilter !== "all" && o.platform_name !== platformFilter) continue
      const label = o.server_name || o.service_name
      if (label) set.add(label)
    }
    return Array.from(set)
  }, [orders, platformFilter])

  const filtered = React.useMemo(() => {
    const list = orders.filter((o) => {
      if (filter !== "all") {
        if (filter === "processing") {
          if (
            o.status !== "processing" &&
            o.status !== "in_progress" &&
            o.status !== "in progress" &&
            o.status !== "running"
          ) {
            return false
          }
        } else if (filter === "cancelled" || filter === "canceled") {
          if (o.status !== "cancelled" && o.status !== "canceled") return false
        } else if (o.status !== filter) {
          return false
        }
      }
      if (platformFilter !== "all" && o.platform_name !== platformFilter) {
        return false
      }
      if (serviceFilter !== "all" && (o.server_name || o.service_name) !== serviceFilter) {
        return false
      }
      if (
        search &&
        !o.order_code.toLowerCase().includes(search.toLowerCase()) &&
        !o.target_link.toLowerCase().includes(search.toLowerCase()) &&
        !o.server_name.toLowerCase().includes(search.toLowerCase())
      ) {
        return false
      }
      return true
    })

    const sorted = [...list].sort((a, b) => {
      let diff = 0
      if (sortBy === "total_price") {
        diff = Number(a.total_price || 0) - Number(b.total_price || 0)
      } else if (sortBy === "quantity") {
        diff = Number(a.quantity || 0) - Number(b.quantity || 0)
      } else {
        diff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      }
      return sortOrder === "asc" ? diff : -diff
    })
    return sorted
  }, [orders, filter, platformFilter, serviceFilter, search, sortBy, sortOrder])

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Quản lý đơn hàng
          </h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">
            Theo dõi tiến độ thời gian thực, bảo hành và hoàn tiền tự động
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadOrders} className="gap-1.5">
            <RefreshCw className="size-3.5" /> Làm mới
          </Button>
          <Link
            href="/orders/bulk"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-[13px] font-semibold text-sky-700 transition hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/15"
          >
            <Layers className="size-3.5" /> Bulk SMM
          </Link>
          <Link
            href="/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-blue-700"
          >
            + Tạo đơn mới
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {[
          {
            key: "all",
            label: "Tổng đơn",
            value: counts.all.toLocaleString("vi-VN"),
            cls: "text-slate-900 dark:text-white",
            iconBg: "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400",
            ring: "border-indigo-400/70 ring-2 ring-indigo-500/15 dark:border-indigo-500/60",
            bar: "bg-indigo-500",
            icon: <ShoppingBag className="size-4.5" />,
            clickable: true,
          },
          {
            key: "processing",
            label: "Đang chạy",
            value: counts.processing.toLocaleString("vi-VN"),
            cls: "text-blue-600 dark:text-blue-400",
            iconBg: "bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
            ring: "border-blue-400/70 ring-2 ring-blue-500/15 dark:border-blue-500/60",
            bar: "bg-blue-500",
            icon: <Loader2 className={cn("size-4.5", counts.processing > 0 && "animate-spin")} />,
            clickable: true,
          },
          {
            key: "completed",
            label: "Hoàn tất",
            value: counts.completed.toLocaleString("vi-VN"),
            cls: "text-emerald-600 dark:text-emerald-400",
            iconBg: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
            ring: "border-emerald-400/70 ring-2 ring-emerald-500/15 dark:border-emerald-500/60",
            bar: "bg-emerald-500",
            icon: <CheckCircle2 className="size-4.5" />,
            clickable: true,
          },
          {
            key: "pending",
            label: "Chờ xử lý",
            value: counts.pending.toLocaleString("vi-VN"),
            cls: "text-amber-600 dark:text-amber-400",
            iconBg: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
            ring: "border-amber-400/70 ring-2 ring-amber-500/15 dark:border-amber-500/60",
            bar: "bg-amber-500",
            icon: <Clock className="size-4.5" />,
            clickable: true,
          },
          {
            key: "refunded",
            label: "Hủy / Hoàn",
            value: counts.refunded.toLocaleString("vi-VN"),
            cls: "text-rose-600 dark:text-rose-400",
            iconBg: "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400",
            ring: "border-rose-400/70 ring-2 ring-rose-500/15 dark:border-rose-500/60",
            bar: "bg-rose-500",
            icon: <RotateCcw className="size-4.5" />,
            clickable: true,
          },
          {
            key: "spent",
            label: "Tổng chi tiêu",
            value: formatVnd(counts.totalSpent),
            cls: "text-violet-600 dark:text-violet-400",
            iconBg: "bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
            ring: "",
            bar: "bg-violet-500",
            icon: <Wallet className="size-4.5" />,
            clickable: false,
          },
        ].map((k) => {
          const isActive = k.clickable && filter === k.key
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => {
                if (k.clickable) setFilter(k.key)
              }}
              className={cn(
                "group relative overflow-hidden rounded-2xl border bg-white p-4 text-left shadow-2xs transition-all duration-150 dark:bg-[#15171c]",
                k.clickable
                  ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-sm"
                  : "cursor-default",
                isActive
                  ? k.ring
                  : "border-slate-200/80 dark:border-white/[0.08]"
              )}
            >
              <span
                className={cn(
                  "absolute inset-x-0 top-0 h-[3px] transition-opacity",
                  k.bar,
                  isActive ? "opacity-100" : "opacity-60 group-hover:opacity-100"
                )}
              />
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                    {k.label}
                  </div>
                  <div
                    className={cn(
                      "mt-1 truncate font-mono text-[19px] font-extrabold tracking-tight tabular-nums",
                      k.cls
                    )}
                  >
                    {k.value}
                  </div>
                </div>
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105",
                    k.iconBg
                  )}
                >
                  {k.icon}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {error}{" "}
          <Link href="/login" className="font-semibold underline">
            Đăng nhập ngay
          </Link>
        </div>
      )}

      {/* Bộ lọc 2 hàng giống Laravel (trên bảng AppTable cũ) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
        {/* Row 1: 5 cột đều nhau tuyệt đối (h-10) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Mã đơn hàng
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã đơn hàng..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-[13px] text-slate-900 shadow-2xs transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none dark:border-white/10 dark:bg-[#14161b] dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Trạng thái
            </label>
            <SearchableSelect
              size="sm"
              value={filter}
              onChange={(val) => setFilter(val)}
              options={[
                { value: "all", label: "Tất cả" },
                { value: "processing", label: "Đang xử lý / chạy" },
                { value: "pending", label: "Đang chờ" },
                { value: "completed", label: "Hoàn thành" },
                { value: "partial", label: "Hoàn 1 phần" },
                { value: "canceled", label: "Đã hủy" },
                { value: "refunded", label: "Hoàn tiền" },
                { value: "scheduled", label: "Đặt lịch" },
              ]}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Hiển thị
            </label>
            <SearchableSelect
              size="sm"
              value={perPage}
              onChange={(val) => setPerPage(val)}
              options={[
                { value: 10, label: "10" },
                { value: 20, label: "20" },
                { value: 50, label: "50" },
                { value: 100, label: "100" },
              ]}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Sắp xếp theo
            </label>
            <SearchableSelect
              size="sm"
              value={sortBy}
              onChange={(val) => setSortBy(val)}
              options={[
                { value: "created_at", label: "Thời gian đặt hàng" },
                { value: "total_price", label: "Thành tiền" },
                { value: "quantity", label: "Số lượng" },
              ]}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Thứ tự
            </label>
            <SearchableSelect
              size="sm"
              value={sortOrder}
              onChange={(val) => setSortOrder(val as "desc" | "asc")}
              options={[
                { value: "desc", label: "Mới nhất" },
                { value: "asc", label: "Cũ nhất" },
              ]}
            />
          </div>
        </div>

        {/* Row 2: Chọn Nền tảng | Chọn Dịch vụ (bằng nhau) | Tìm kiếm & Làm mới cùng 1 hàng */}
        <div className="mt-4 border-t border-dashed border-slate-200 pt-3.5 dark:border-white/10">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                Nền tảng
              </label>
              <SearchableSelect
                size="sm"
                value={platformFilter}
                onChange={(val) => {
                  setPlatformFilter(val)
                  setServiceFilter("all")
                }}
                searchPlaceholder="Tìm nền tảng..."
                options={[
                  { value: "all", label: "Tất cả nền tảng" },
                  ...platformPills.map((p) => {
                    const iconUrl = getUploadThumbnailUrl(p.icon, 20, false)
                    const content = (
                      <div className="flex items-center gap-2">
                        {iconUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={iconUrl}
                            alt={p.name}
                            className="size-4 shrink-0 rounded object-contain"
                          />
                        )}
                        <span className="truncate">{p.name}</span>
                      </div>
                    )
                    return {
                      value: p.name,
                      label: p.name,
                      renderTrigger: content,
                      renderOption: content,
                    }
                  }),
                ]}
              />
            </div>

            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                Dịch vụ
              </label>
              <SearchableSelect
                size="sm"
                value={serviceFilter}
                onChange={(val) => setServiceFilter(val)}
                searchPlaceholder="Tìm dịch vụ..."
                options={[
                  { value: "all", label: "Tất cả dịch vụ" },
                  ...serviceOptions.map((name) => ({
                    value: name,
                    label: name,
                  })),
                ]}
              />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={loadOrders}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-blue-700"
              >
                <Search className="size-3.5" />
                Tìm kiếm
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setFilter("all")
                  setPlatformFilter("all")
                  setServiceFilter("all")
                  setSortBy("created_at")
                  setSortOrder("desc")
                  setPerPage(10)
                  loadOrders()
                }}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-[13px] font-semibold whitespace-nowrap text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
              >
                <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
                Làm mới
              </button>
            </div>
          </div>
        </div>
      </div>

      {selectedOrders.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-800 px-3 py-2 text-white shadow-sm">
          <div className="flex items-center gap-3 text-[12px]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="size-4 text-emerald-400" />
              {selectedOrders.length} đơn đã chọn
            </span>
            <button
              type="button"
              onClick={() => setSelectedRowKeys([])}
              className="text-slate-300 transition hover:text-white"
            >
              Bỏ chọn
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  { key: "order_ids", label: "Mã đơn hàng" },
                  { key: "links", label: "Link / UID" },
                  { key: "service_ids", label: "ID dịch vụ" },
                ],
                onClick: ({ key }) => void copySelectedValues(key),
              }}
            >
              <button
                type="button"
                disabled={bulkAction !== null}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white px-2.5 text-[12px] font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-60"
              >
                <Copy className="size-3.5" />
                Sao chép
                <ChevronDown className="size-3.5" />
              </button>
            </Dropdown>

            <button
              type="button"
              disabled={bulkAction !== null}
              onClick={() => confirmBulkAction("warranty")}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-violet-600 px-2.5 text-[12px] font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
            >
              <RotateCcw className={cn("size-3.5", bulkAction === "warranty" && "animate-spin")} />
              Bảo hành bù
            </button>

            <button
              type="button"
              disabled={bulkAction !== null}
              onClick={() => confirmBulkAction("cancel")}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-amber-600 px-2.5 text-[12px] font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
            >
              <XCircle className="size-3.5" />
              Yêu cầu hủy
            </button>

            <button
              type="button"
              disabled={bulkAction !== null}
              onClick={() => confirmBulkAction("reorder")}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-blue-600 px-2.5 text-[12px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <RefreshCw className={cn("size-3.5", bulkAction === "reorder" && "animate-spin")} />
              Đặt lại
            </button>
          </div>
        </div>
      )}

      {/* Ant Design Table with Progress Bar & Detail Modal Trigger */}
      <AppTable<OrderItem>
        rowKey="id"
        loading={loading}
        dataSource={filtered}
        defaultPageSize={perPage}
        searchPlaceholder="Mã đơn, liên kết, tên dịch vụ..."
        emptyText="Hiện chưa có đơn hàng nào"
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        columns={[
          {
            title: "ID",
            dataIndex: "id",
            key: "id",
            width: 70,
            align: "center",
            render: (id: number) => (
              <span className="font-mono text-[12px] font-bold text-slate-600 dark:text-slate-300">
                #{id}
              </span>
            ),
          },
          {
            title: "Mã đơn",
            dataIndex: "order_code",
            render: (_, o) => (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(o.order_code)
                    setNotice(`Đã sao chép mã đơn: ${o.order_code}`)
                  }}
                  className="inline-flex items-center gap-1 font-mono font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  {o.order_code} <Copy className="size-3 opacity-60" />
                </button>
                <div className="text-[11px] text-slate-400">{formatDateTime(o.created_at)}</div>
              </div>
            ),
          },
          {
            title: "Dịch vụ / Server",
            key: "service",
            render: (_, o) => (
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">
                  {o.platform_name} — {o.service_name}
                </div>
                <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-emerald-800 dark:text-emerald-400">
                    {o.server_code.replace(/^SV/i, "")}
                  </span>
                  {o.server_name && <span> — {o.server_name}</span>}
                </div>
              </div>
            ),
          },
          {
            title: "Link / UID",
            dataIndex: "target_link",
            render: (link: string) => (
              <div className="flex max-w-[240px] items-center gap-1">
                <div className="min-w-0 flex-1 truncate text-slate-600 dark:text-slate-300">
                  {link}
                </div>
                {link && (
                  <>
                    <Tooltip title="Sao chép link / UID">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(link)
                          setNotice("Đã sao chép link / UID!")
                        }}
                        aria-label="Sao chép link / UID"
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/15"
                      >
                        <Copy className="size-3.5" />
                      </button>
                    </Tooltip>
                    <Tooltip title="Mở link">
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Mở link"
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/15"
                      >
                        <Link2 className="size-3.5" />
                      </a>
                    </Tooltip>
                  </>
                )}
              </div>
            ),
          },
          {
            title: "Số lượng",
            dataIndex: "quantity",
            key: "quantity",
            align: "right",
            width: 95,
            render: (qty: number) => (
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {Number(qty || 0).toLocaleString("vi-VN")}
              </span>
            ),
          },
          {
            title: "Bắt đầu",
            dataIndex: "start_count",
            key: "start_count",
            align: "right",
            width: 95,
            render: (val: number) => (
              <span className="inline-flex rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[12px] font-bold text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                {Number(val || 0).toLocaleString("vi-VN")}
              </span>
            ),
          },
          {
            title: "Đã tăng",
            key: "buffed",
            align: "right",
            width: 95,
            render: (_, o) => {
              const done = Math.max(0, o.quantity - o.remains)
              return (
                <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[12px] font-bold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  {done.toLocaleString("vi-VN")}
                </span>
              )
            },
          },
          {
            title: "Tiến độ",
            key: "progress",
            width: 115,
            render: (_, o) => {
              const done = Math.max(0, o.quantity - o.remains)
              const pct = o.quantity > 0 ? Math.min(100, Math.round((done / o.quantity) * 100)) : 0
              return (
                <div>
                  <div className="text-right text-[11.5px] font-semibold text-blue-600 dark:text-blue-400">
                    {pct}%
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        pct === 100 ? "bg-emerald-500" : "bg-blue-500"
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            },
          },
          {
            title: "Thành tiền",
            dataIndex: "total_price",
            sorter: (a, b) => a.total_price - b.total_price,
            render: (price: number) => (
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatVnd(price)}
              </span>
            ),
          },
          {
            title: "Trạng thái",
            dataIndex: "status",
            render: (status: string) => {
              const st = statusMap[status] || statusMap.pending
              return (
                <span
                  className={cn(
                    "inline-flex rounded-md border px-2 py-0.5 text-[11.5px] font-semibold",
                    st.cls
                  )}
                >
                  {st.label}
                </span>
              )
            },
          },
          {
            title: "Thao tác",
            key: "actions",
            width: 170,
            align: "center",
            render: (_, o) => {
              const st = (o.status || "").toLowerCase()
              const isFinal =
                st === "completed" ||
                st === "canceled" ||
                st === "cancelled" ||
                st === "refunded"
              const canSync = Boolean(o.provider_order_id) && !isFinal
              const canCancel = Number(o.is_refund) === 1 && !isFinal
              const canWarranty =
                Number(o.is_warranty) === 1 &&
                (st === "completed" || st === "partial")

              return (
                <div className="flex items-center justify-center gap-1">
                  <Tooltip title="Xem chi tiết">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="inline-flex size-7 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <Eye className="size-4" />
                    </button>
                  </Tooltip>

                  <Tooltip title="Copy liên kết">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(o.target_link)
                        setNotice("Đã sao chép liên kết đơn hàng!")
                      }}
                      className="inline-flex size-7 items-center justify-center rounded-md text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/15"
                    >
                      <Copy className="size-4" />
                    </button>
                  </Tooltip>

                  {o.note_admin && (
                    <Tooltip title={`Ghi chú / Lý do hủy: ${o.note_admin}`}>
                      <button
                        type="button"
                        onClick={() => messageApi.info(o.note_admin || "")}
                        className="inline-flex size-7 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        <Info className="size-4" />
                      </button>
                    </Tooltip>
                  )}

                  {o.comments && (
                    <Tooltip title="Xem bình luận">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="inline-flex size-7 items-center justify-center rounded-md text-sky-600 transition hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-500/15"
                      >
                        <MessageCircle className="size-4" />
                      </button>
                    </Tooltip>
                  )}

                  {canSync && (
                    <Tooltip title="Cập nhật trạng thái">
                      <button
                        type="button"
                        onClick={() => handleOrderAction(o.id, "sync")}
                        className="inline-flex size-7 items-center justify-center rounded-md text-emerald-600 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/15"
                      >
                        <RefreshCw className="size-4" />
                      </button>
                    </Tooltip>
                  )}

                  {canCancel && (
                    <Tooltip title="Hủy đơn hàng">
                      <button
                        type="button"
                        onClick={() => handleOrderAction(o.id, "cancel")}
                        className="inline-flex size-7 items-center justify-center rounded-md text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                      >
                        <XCircle className="size-4" />
                      </button>
                    </Tooltip>
                  )}

                  {canWarranty && (
                    <Tooltip title="Bảo hành đơn hàng">
                      <button
                        type="button"
                        onClick={() => handleOrderAction(o.id, "warranty")}
                        className="inline-flex size-7 items-center justify-center rounded-md text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/15"
                      >
                        <RotateCcw className="size-4" />
                      </button>
                    </Tooltip>
                  )}
                </div>
              )
            },
          },
        ]}
      />

      {/* Order Detail Modal (1:1 ảnh mẫu Laravel) */}
      {selectedOrder && (() => {
        const stLower = (selectedOrder.status || "").toLowerCase()
        const stMeta = statusMap[stLower] || statusMap.pending
        const solidBadgeCls =
          stLower === "completed"
            ? "bg-emerald-600 text-white"
            : stLower === "canceled" || stLower === "cancelled"
              ? "bg-rose-600 text-white"
              : stLower === "pending"
                ? "bg-amber-500 text-white"
                : stLower === "refunded"
                  ? "bg-purple-600 text-white"
                  : "bg-blue-600 text-white"
        const iconUrl = getUploadThumbnailUrl(selectedOrder.platform_icon, 40, false)

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              style={{ maxWidth: 480 }}
              className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#15171c]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
                <h3 className="flex items-center gap-2 text-[15.5px] font-bold text-slate-900 dark:text-slate-100">
                  <CreditCard className="size-4.5 text-blue-600 dark:text-blue-400" />
                  Chi tiết đơn hàng
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              {/* Body */}
              <div className="space-y-4 p-5">
                {/* Order Code + Status Pill + Created Time */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[16px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                      #{selectedOrder.order_code}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-md px-2.5 py-0.5 text-[11.5px] font-bold",
                        solidBadgeCls
                      )}
                    >
                      {stMeta.label}
                    </span>
                  </div>
                  <span className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                    {formatDateTime(selectedOrder.created_at)}
                  </span>
                </div>

                {/* Cancel Reason / Admin Note Alert */}
                {selectedOrder.note_admin && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-300/80 bg-rose-50 px-3.5 py-2.5 text-[12.5px] text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertCircle className="size-4 shrink-0 text-rose-500 dark:text-rose-400" />
                    <span className="text-rose-700 dark:text-rose-200">
                      <strong className="font-bold">Lý do hủy:</strong> {selectedOrder.note_admin}
                    </span>
                  </div>
                )}

                {/* Main Service Card Box */}
                <div className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  {/* Service Header */}
                  <div className="flex items-center gap-3">
                    {iconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={iconUrl}
                        alt={selectedOrder.platform_name}
                        className="size-10 shrink-0 rounded-xl object-contain"
                      />
                    ) : (
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600">
                        <ShoppingBag className="size-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-bold text-slate-900 dark:text-white">
                        {selectedOrder.server_name || selectedOrder.service_name}
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400">
                        ID Dịch vụ: #{selectedOrder.server_id || selectedOrder.server_code}
                      </div>
                    </div>
                  </div>

                  {/* Link / Địa chỉ nhận */}
                  <div>
                    <div className="mb-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400">
                      Link/Địa chỉ nhận
                    </div>
                    <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111318]">
                      <input
                        type="text"
                        readOnly
                        value={selectedOrder.target_link}
                        className="h-10 min-w-0 flex-1 bg-transparent px-3 text-[13px] text-slate-700 focus:outline-none dark:text-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(selectedOrder.target_link)
                          setNotice("Đã sao chép liên kết!")
                        }}
                        title="Sao chép link"
                        className="inline-flex w-10 shrink-0 items-center justify-center border-l border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-blue-600 dark:border-white/10 dark:bg-transparent dark:text-slate-300 dark:hover:bg-white/10"
                      >
                        <Copy className="size-4" />
                      </button>
                      <a
                        href={selectedOrder.target_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Mở liên kết"
                        className="inline-flex w-10 shrink-0 items-center justify-center bg-blue-600 text-white transition hover:bg-blue-700"
                      >
                        <Link2 className="size-4" />
                      </a>
                    </div>
                  </div>

                  {/* Comments if present */}
                  {selectedOrder.comments && (
                    <div>
                      <div className="mb-1 text-[12px] font-medium text-slate-500 dark:text-slate-400">
                        Nội dung bình luận
                      </div>
                      <pre className="max-h-32 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2.5 font-sans text-[12.5px] whitespace-pre-wrap text-slate-700 dark:border-white/10 dark:bg-[#111318] dark:text-slate-200">
                        {selectedOrder.comments}
                      </pre>
                    </div>
                  )}

                  {/* 3 Stat Mini Boxes: Số lượng | Ban đầu | Còn lại */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-center dark:border-white/[0.08] dark:bg-[#15171c]">
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                        Số lượng
                      </div>
                      <div className="mt-0.5 font-mono text-[15px] font-extrabold text-slate-900 dark:text-white">
                        {Number(selectedOrder.quantity || 0).toLocaleString("vi-VN")}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-center dark:border-white/[0.08] dark:bg-[#15171c]">
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                        Ban đầu
                      </div>
                      <div className="mt-0.5 font-mono text-[15px] font-extrabold text-slate-900 dark:text-white">
                        {Number(selectedOrder.start_count || 0).toLocaleString("vi-VN")}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-center dark:border-white/[0.08] dark:bg-[#15171c]">
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                        Còn lại
                      </div>
                      <div className="mt-0.5 font-mono text-[15px] font-extrabold text-slate-900 dark:text-white">
                        {Number(selectedOrder.remains || 0).toLocaleString("vi-VN")}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tổng cộng Box */}
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-slate-600 dark:text-slate-300">
                    <Wallet className="size-4 text-blue-600 dark:text-blue-400" />
                    Tổng cộng:
                  </span>
                  <span className="font-mono text-[17px] font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatVnd(selectedOrder.total_price)}
                  </span>
                </div>

                {/* Meta Footer Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500 dark:text-slate-400">
                  <span>
                    Cập nhật cuối:{" "}
                    {formatDateTime(selectedOrder.updated_at || selectedOrder.created_at)}
                  </span>
                  <span>ID Hệ thống: #{selectedOrder.id}</span>
                </div>
              </div>

              {/* Footer Action */}
              <div className="flex justify-end border-t border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-300 bg-slate-600 px-6 text-[13.5px] font-bold text-white shadow-xs transition hover:bg-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )
      })()}
    </AppLayout>
  )
}
