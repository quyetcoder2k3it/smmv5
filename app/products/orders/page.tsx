"use client"

import * as React from "react"
import { Spin, Tooltip } from "antd"
import {
  Calendar,
  Copy,
  Eye,
  FileText,
  FilterX,
  Globe,
  Hash,
  Headphones,
  Layers,
  MessageCircle,
  Package,
  Search,
  Send,
  User as UserIcon,
  X,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { formatDateTime } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ProductOrderRow {
  id: number
  order_code: string
  product_name: string
  product_image?: string | null
  category_name?: string
  contact_info?: string
  quantity: number
  total_price: number
  delivered_data: string
  status?: string
  created_at: string
  updated_at?: string | null
}

interface SupportContact {
  facebook?: string | null
  support_zalo?: string | null
  support_telegram?: string | null
}

function orderStatusBadge(status?: string) {
  const s = (status || "completed").toLowerCase()
  if (s === "completed") {
    return {
      label: "Hoàn thành",
      cls: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400",
    }
  }
  if (s === "cancelled" || s === "canceled" || s === "refunded") {
    return {
      label: "Đã hủy",
      cls: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400",
    }
  }
  return {
    label: "Đang xử lý",
    cls: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400",
  }
}

export default function ProductOrdersHistoryPage() {
  const messageApi = useNotify()
  const { formatPrice } = useCurrency()

  const [loading, setLoading] = React.useState(true)
  const [orders, setOrders] = React.useState<ProductOrderRow[]>([])
  const [contact, setContact] = React.useState<SupportContact>({})

  // Draft filter inputs
  const [keyword, setKeyword] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("")
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")

  // Applied filters
  const [applied, setApplied] = React.useState({
    keyword: "",
    status: "",
    fromDate: "",
    toDate: "",
  })

  const [viewOrder, setViewOrder] = React.useState<ProductOrderRow | null>(null)

  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi

  const loadOrders = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/products")
      const d = (await res.json()) as { orders?: ProductOrderRow[]; error?: string }
      if (d.error) {
        messageApiRef.current.error(d.error)
      } else {
        setOrders(d.orders || [])
      }
    } catch {
      messageApiRef.current.error("Không thể tải lịch sử mua sản phẩm.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadOrders()
    laravelApiFetch("/settings/public")
      .then((r) => r.json())
      .then((d: { contact?: SupportContact }) => {
        if (d.contact) setContact(d.contact)
      })
      .catch(() => {})
  }, [loadOrders])

  const stats = React.useMemo(() => {
    let processing = 0
    let completed = 0
    for (const o of orders) {
      const s = (o.status || "completed").toLowerCase()
      if (s === "completed") completed++
      else if (s === "pending" || s === "processing") processing++
    }
    return { total: orders.length, processing, completed }
  }, [orders])

  const filtered = React.useMemo(() => {
    const q = applied.keyword.trim().toLowerCase()
    const startMs = applied.fromDate ? new Date(`${applied.fromDate}T00:00:00`).getTime() : null
    const endMs = applied.toDate ? new Date(`${applied.toDate}T23:59:59`).getTime() : null

    return orders.filter((o) => {
      const s = (o.status || "completed").toLowerCase()
      if (applied.status) {
        if (applied.status === "processing" && s !== "pending" && s !== "processing") return false
        if (applied.status === "completed" && s !== "completed") return false
        if (
          applied.status === "canceled" &&
          s !== "canceled" &&
          s !== "cancelled" &&
          s !== "refunded"
        ) {
          return false
        }
      }
      if (startMs || endMs) {
        const t = new Date(o.created_at).getTime()
        if (Number.isNaN(t)) return false
        if (startMs && t < startMs) return false
        if (endMs && t > endMs) return false
      }
      if (q) {
        if (
          !(o.order_code || "").toLowerCase().includes(q) &&
          !(o.product_name || "").toLowerCase().includes(q)
        ) {
          return false
        }
      }
      return true
    })
  }, [orders, applied])

  function handleApplyFilter(e: React.FormEvent) {
    e.preventDefault()
    setApplied({
      keyword,
      status: statusFilter,
      fromDate,
      toDate,
    })
  }

  function handleResetFilter() {
    setKeyword("")
    setStatusFilter("")
    setFromDate("")
    setToDate("")
    setApplied({ keyword: "", status: "", fromDate: "", toDate: "" })
  }

  function copyText(text: string, label = "Đã sao chép!") {
    navigator.clipboard.writeText(text).then(
      () => messageApi.success(label),
      () => messageApi.warning("Không thể sao chép.")
    )
  }

  return (
    <AppLayout>
      <div className="space-y-4">
        {/* Header (1:1 ảnh mẫu) */}
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            Đơn hàng của tôi
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
            Theo dõi đơn đã mua, trạng thái giao hàng và số tiền đã thanh toán.
          </p>
        </div>

        {/* 3 Stat Cards (1:1 ảnh mẫu) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
              Tổng đơn
            </div>
            <div className="mt-1 font-mono text-[22px] font-extrabold text-slate-900 dark:text-white">
              {stats.total.toLocaleString("vi-VN")}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
              Đang xử lý
            </div>
            <div className="mt-1 font-mono text-[22px] font-extrabold text-slate-900 dark:text-white">
              {stats.processing.toLocaleString("vi-VN")}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
              Hoàn thành
            </div>
            <div className="mt-1 font-mono text-[22px] font-extrabold text-emerald-500">
              {stats.completed.toLocaleString("vi-VN")}
            </div>
          </div>
        </div>

        {/* 1-Row Filter Bar (1:1 ảnh mẫu) */}
        <form
          onSubmit={handleApplyFilter}
          className="flex flex-wrap items-center gap-2.5"
        >
          <div style={{ flex: "1.4 1 190px", minWidth: 0 }}>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm mã đơn hàng, tên sản phẩm"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none dark:border-white/10 dark:bg-[#14161b] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div style={{ flex: "1.2 1 180px", minWidth: 0 }}>
            <SearchableSelect
              size="sm"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v)}
              searchPlaceholder="Tìm trạng thái..."
              options={[
                {
                  value: "",
                  label: "Tất cả trạng thái",
                  renderTrigger: (
                    <div className="flex items-center gap-2">
                      <Layers className="size-4 shrink-0 text-slate-400" />
                      <span className="truncate font-medium">Tất cả trạng thái</span>
                    </div>
                  ),
                },
                { value: "processing", label: "Đang xử lý" },
                { value: "completed", label: "Hoàn thành" },
                { value: "canceled", label: "Đã hủy" },
              ]}
            />
          </div>

          <div style={{ flex: "1 1 160px", minWidth: 0 }} className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="Từ ngày"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-[13px] text-slate-900 focus:border-rose-500 focus:outline-none dark:border-white/10 dark:bg-[#14161b] dark:text-slate-100"
            />
          </div>

          <div style={{ flex: "1 1 160px", minWidth: 0 }} className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="Đến ngày"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-[13px] text-slate-900 focus:border-rose-500 focus:outline-none dark:border-white/10 dark:bg-[#14161b] dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            style={{ minWidth: 130 }}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-5 text-[13.5px] font-bold text-white shadow-xs transition hover:from-rose-600 hover:to-red-600"
          >
            <Search className="size-4" />
            Lọc
          </button>

          <Tooltip title="Đặt lại bộ lọc">
            <button
              type="button"
              onClick={handleResetFilter}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 dark:border-white/10 dark:bg-[#14161b] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <FilterX className="size-4" />
            </button>
          </Tooltip>
        </form>

        {/* Table Card (7 cột + Empty State giống hệt ảnh mẫu) */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[12.5px] font-bold text-slate-700 dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Mã đơn</th>
                  <th className="px-4 py-3.5">Sản phẩm</th>
                  <th className="px-4 py-3.5 text-center">Số lượng</th>
                  <th className="px-4 py-3.5 text-right">Thanh toán</th>
                  <th className="px-4 py-3.5 text-center">Trạng thái</th>
                  <th className="px-4 py-3.5 text-center">Thời gian</th>
                  <th className="px-5 py-3.5 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <Spin size="large" />
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <div className="mx-auto flex max-w-xs flex-col items-center">
                        <Package className="mb-3 size-12 text-slate-400/60 dark:text-slate-600" />
                        <div className="text-[14.5px] font-bold text-slate-800 dark:text-white">
                          Chưa có đơn hàng nào
                        </div>
                        <div className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                          Bạn chưa mua gì. Đơn mới sẽ hiện ở đây.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => {
                    const b = orderStatusBadge(r.status)
                    return (
                      <tr
                        key={r.id}
                        className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                          #{r.order_code}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                          {r.product_name}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono font-bold text-slate-700 dark:text-slate-200">
                          {r.quantity}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatPrice(r.total_price)}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={cn(
                              "inline-flex rounded-md border px-2 py-0.5 text-[11.5px] font-semibold",
                              b.cls
                            )}
                          >
                            {b.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-[12px] text-slate-500 dark:text-slate-400">
                          {formatDateTime(r.created_at)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center gap-1">
                            <Tooltip title="Xem chi tiết / Dữ liệu bàn giao">
                              <button
                                type="button"
                                onClick={() => setViewOrder(r)}
                                className="inline-flex size-7 items-center justify-center rounded-md text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/15"
                              >
                                <Eye className="size-4" />
                              </button>
                            </Tooltip>
                            {r.delivered_data && (
                              <Tooltip title="Sao chép dữ liệu">
                                <button
                                  type="button"
                                  onClick={() => copyText(r.delivered_data, "Đã sao chép dữ liệu!")}
                                  className="inline-flex size-7 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                                >
                                  <Copy className="size-4" />
                                </button>
                              </Tooltip>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Order Detail Modal (2-column 1:1 ảnh mẫu) */}
      {viewOrder && (() => {
        const badge = orderStatusBadge(viewOrder.status)
        const isCompleted = (viewOrder.status || "").toLowerCase() === "completed"
        const prodImg = getUploadThumbnailUrl(viewOrder.product_image, 64, false)
        const fbHref = contact.facebook || "/tickets"
        const zaloHref = contact.support_zalo
          ? contact.support_zalo.startsWith("http")
            ? contact.support_zalo
            : `https://zalo.me/${contact.support_zalo.replace(/\s+/g, "")}`
          : "/tickets"
        const tgHref = contact.support_telegram
          ? contact.support_telegram.startsWith("http")
            ? contact.support_telegram
            : `https://t.me/${contact.support_telegram.replace(/^@/, "")}`
          : "/tickets"

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]"
            onClick={() => setViewOrder(null)}
          >
            <div
              style={{ maxWidth: 860 }}
              className="max-h-[92vh] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#14161b]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-white/[0.07]">
                <div>
                  <h3 className="text-[16px] font-extrabold tracking-wide text-slate-900 uppercase dark:text-white">
                    CHI TIẾT ĐƠN HÀNG{" "}
                    <span className="font-mono text-blue-600 dark:text-blue-400">
                      #{viewOrder.id}
                    </span>
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(String(viewOrder.id), "Đã copy ID đơn hàng!")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 font-mono text-[12px] font-bold text-blue-600 transition hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-400"
                    >
                      ID: #{viewOrder.id}
                      <Copy className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(viewOrder.order_code, "Đã copy mã giao dịch!")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-0.5 font-mono text-[12px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
                    >
                      Mã: #{viewOrder.order_code}
                      <Copy className="size-3" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setViewOrder(null)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Modal Body (2-column 5/7 split giống ảnh mẫu) */}
              <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-12">
                {/* LEFT COLUMN (5 cols) */}
                <div className="space-y-4 lg:col-span-5">
                  {/* Product Header */}
                  <div className="flex items-start gap-3">
                    {prodImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={prodImg}
                        alt={viewOrder.product_name}
                        className="size-12 shrink-0 rounded-full border border-slate-200 object-cover dark:border-white/10"
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-blue-50 text-blue-600 dark:border-white/10 dark:bg-blue-500/15 dark:text-blue-400">
                        <Package className="size-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[15.5px] leading-snug font-extrabold text-slate-900 dark:text-white">
                        {viewOrder.product_name}
                      </div>
                      {viewOrder.category_name && (
                        <div className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                          {viewOrder.category_name}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status + Qty Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold",
                        badge.cls
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {badge.label}
                    </span>
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                      Số lượng: {viewOrder.quantity}
                    </span>
                  </div>

                  {/* ID & Order Code Card */}
                  <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 text-[13px] dark:border-white/[0.08] dark:bg-white/[0.02]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Hash className="size-3.5 text-blue-500" />
                        ID đơn hàng:
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(String(viewOrder.id), "Đã copy ID đơn hàng!")}
                        className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[12px] font-bold text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-400"
                      >
                        #{viewOrder.id}
                        <Copy className="size-3" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <FileText className="size-3.5 text-slate-400" />
                        Mã giao dịch:
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(viewOrder.order_code, "Đã copy mã giao dịch!")}
                        className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-bold text-slate-800 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        #{viewOrder.order_code}
                        <Copy className="size-3 text-slate-400" />
                      </button>
                    </div>
                  </div>

                  {/* Status Timeline Card */}
                  <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
                    <div className="flex items-start gap-3">
                      <span className="mt-1 size-3 shrink-0 rounded-full bg-amber-400 ring-4 ring-amber-400/20" />
                      <div>
                        <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                          Đơn hàng đã được tạo
                        </div>
                        <div className="font-mono text-[11.5px] text-slate-400">
                          {formatDateTime(viewOrder.created_at)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="mt-1 size-3 shrink-0 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                      <div>
                        <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                          Đang xử lý đơn hàng
                        </div>
                        <div className="font-mono text-[11.5px] text-slate-400">
                          {formatDateTime(viewOrder.created_at)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-1 size-3 shrink-0 rounded-full ring-4",
                          isCompleted
                            ? "bg-emerald-500 ring-emerald-500/20"
                            : "bg-slate-400 ring-slate-400/20"
                        )}
                      />
                      <div>
                        <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                          Đã giao hàng
                        </div>
                        <div className="font-mono text-[11.5px] text-slate-400">
                          {isCompleted
                            ? formatDateTime(viewOrder.updated_at || viewOrder.created_at)
                            : "Đang chờ bàn giao"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Giá thanh toán Box */}
                  <div className="flex items-center justify-between rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3.5 dark:border-blue-500/25 dark:bg-blue-500/10">
                    <span className="text-[13.5px] font-semibold text-slate-600 dark:text-slate-300">
                      Giá thanh toán
                    </span>
                    <span className="font-mono text-[20px] font-extrabold text-blue-600 dark:text-blue-400">
                      {formatPrice(viewOrder.total_price)}
                    </span>
                  </div>
                </div>

                {/* RIGHT COLUMN (7 cols) */}
                <div className="space-y-4 lg:col-span-7">
                  {/* Thông tin bạn đã cung cấp */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 text-[13px] dark:border-white/[0.08] dark:bg-white/[0.02]">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                      <UserIcon className="size-4 text-blue-500" />
                      Thông tin bạn đã cung cấp
                    </div>
                    <div className="mt-2.5 space-y-1 text-slate-600 dark:text-slate-300">
                      <div>
                        Thông tin / Ghi chú:{" "}
                        <strong className="text-slate-900 dark:text-white">
                          {viewOrder.contact_info || "Không có"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Kết quả bàn giao / Ghi chú từ Admin (Warm Amber Card giống ảnh mẫu) */}
                  <div className="rounded-xl border border-amber-300/90 bg-amber-50/70 p-4 dark:border-amber-500/35 dark:bg-amber-500/[0.08]">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[13.5px] font-bold text-amber-800 dark:text-amber-300">
                        <Globe className="size-4 text-amber-600 dark:text-amber-400" />
                        Kết quả bàn giao / Ghi chú từ Admin
                      </div>
                      {viewOrder.delivered_data && (
                        <button
                          type="button"
                          onClick={() =>
                            copyText(viewOrder.delivered_data, "Đã sao chép kết quả bàn giao!")
                          }
                          className="text-[12.5px] font-bold text-amber-700 transition hover:underline dark:text-amber-300"
                        >
                          Copy
                        </button>
                      )}
                    </div>

                    <div className="rounded-xl border border-amber-200/90 bg-white/80 p-3.5 dark:border-amber-500/20 dark:bg-[#0d0f14]/80">
                      <pre className="max-h-52 overflow-auto font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-amber-950 dark:text-amber-100">
                        {viewOrder.delivered_data ||
                          "Đơn hàng đang chờ nhân viên xử lý và bàn giao thông tin tại đây."}
                      </pre>
                    </div>
                  </div>

                  {/* HỖ TRỢ NHANH (3 cards giống ảnh mẫu) */}
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-2 text-[12px] font-extrabold tracking-wider text-slate-700 uppercase dark:text-slate-200">
                      <span className="flex size-7 items-center justify-center rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
                        <Headphones className="size-3.5" />
                      </span>
                      HỖ TRỢ NHANH
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <a
                        href={fbHref}
                        target={fbHref.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 transition hover:border-blue-400 dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-blue-500/40"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[13px] font-extrabold text-white">
                          f
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[12px] font-bold text-slate-900 dark:text-white">
                            Fanpage Facebook
                          </div>
                          <div className="truncate text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                            Hỗ trợ nhanh
                          </div>
                        </div>
                      </a>

                      <a
                        href={zaloHref}
                        target={zaloHref.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 transition hover:border-blue-400 dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-blue-500/40"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-[10px] font-extrabold text-blue-600 dark:text-blue-400">
                          Zalo
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[12px] font-bold text-slate-900 dark:text-white">
                            Zalo Admin
                          </div>
                          <div className="truncate text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                            {contact.support_zalo || "Liên hệ Zalo"}
                          </div>
                        </div>
                      </a>

                      <a
                        href={tgHref}
                        target={tgHref.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 transition hover:border-sky-400 dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-sky-500/40"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white">
                          <Send className="size-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[12px] font-bold text-slate-900 dark:text-white">
                            Telegram Admin
                          </div>
                          <div className="truncate text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                            {contact.support_telegram || "Liên hệ Telegram"}
                          </div>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })()}
    </AppLayout>
  )
}
