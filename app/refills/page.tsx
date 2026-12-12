"use client"

import * as React from "react"
import Link from "next/link"
import { Tooltip } from "antd"
import {
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Link2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  XCircle,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { AppTable } from "@/components/ui/app-table"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { useNotify } from "@/components/providers/antd-provider"
import { Button } from "@/components/ui/button"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { formatDateTime } from "@/lib/types"
import { cn } from "@/lib/utils"

interface RefillRow {
  id: number
  order_id: number
  order_code: string
  platform_name?: string
  platform_icon?: string | null
  server_code?: string
  service_name: string
  link: string
  quantity?: number
  api_refill_id?: string | null
  status: string
  created_at: string
  updated_at?: string | null
}

function normalizeRefillStatus(raw: string): string {
  const s = (raw || "").toLowerCase().trim()
  if (s === "success" || s === "completed") return "completed"
  if (s === "processing" || s === "in_progress" || s === "in progress" || s === "running") {
    return "in_progress"
  }
  if (s === "rejected" || s === "failed" || s === "canceled" || s === "cancelled") {
    return "rejected"
  }
  return "pending"
}

const statusMap: Record<string, { label: string; cls: string; solid: string }> = {
  pending: {
    label: "Đang chờ",
    cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    solid: "bg-amber-500 text-white",
  },
  in_progress: {
    label: "Đang xử lý",
    cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
    solid: "bg-blue-600 text-white",
  },
  completed: {
    label: "Hoàn thành",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    solid: "bg-emerald-600 text-white",
  },
  rejected: {
    label: "Từ chối",
    cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    solid: "bg-rose-600 text-white",
  },
}

export default function RefillsPage() {
  const messageApi = useNotify()

  const [rows, setRows] = React.useState<RefillRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [filter, setFilter] = React.useState("all")
  const [search, setSearch] = React.useState("")
  const [perPage, setPerPage] = React.useState<number>(10)
  const [selectedRowKeys, setSelectedRowKeys] = React.useState<React.Key[]>([])
  const [selectedRefill, setSelectedRefill] = React.useState<RefillRow | null>(null)

  const loadRefills = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/refills")
      const data = (await res.json()) as { refills?: RefillRow[] }
      setRows(data.refills || [])
    } catch {
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadRefills()
  }, [loadRefills])

  const counts = React.useMemo(() => {
    let pending = 0
    let inProgress = 0
    let completed = 0
    let rejected = 0
    for (const r of rows) {
      const st = normalizeRefillStatus(r.status)
      if (st === "pending") pending++
      else if (st === "in_progress") inProgress++
      else if (st === "completed") completed++
      else if (st === "rejected") rejected++
    }
    return { all: rows.length, pending, inProgress, completed, rejected }
  }, [rows])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((r) => {
      if (filter !== "all" && normalizeRefillStatus(r.status) !== filter) {
        return false
      }
      if (q) {
        const hay = `${r.id} ${r.order_code} ${r.service_name} ${r.link} ${r.server_code || ""}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [rows, filter, search])

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Bảo hành dịch vụ (Refill)
            </h1>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Theo dõi trạng thái các yêu cầu bảo hành đơn hàng của bạn
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={loadRefills} className="gap-1.5">
              <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Làm mới
            </Button>
            <Link
              href="/orders"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[12.5px] font-semibold text-white transition hover:bg-blue-700"
            >
              Xem đơn hàng
            </Link>
          </div>
        </div>

        {/* 4 KPI Stat Cards (1:1 Laravel client/refills, style giống /orders) */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              key: "pending",
              label: "Đang chờ",
              value: counts.pending.toLocaleString("vi-VN"),
              cls: "text-amber-600 dark:text-amber-400",
              iconBg: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
              ring: "border-amber-400/70 ring-2 ring-amber-500/15 dark:border-amber-500/60",
              bar: "bg-amber-500",
              icon: <Clock className="size-4.5" />,
            },
            {
              key: "in_progress",
              label: "Đang xử lý",
              value: counts.inProgress.toLocaleString("vi-VN"),
              cls: "text-blue-600 dark:text-blue-400",
              iconBg: "bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
              ring: "border-blue-400/70 ring-2 ring-blue-500/15 dark:border-blue-500/60",
              bar: "bg-blue-500",
              icon: <Loader2 className="size-4.5" />,
            },
            {
              key: "completed",
              label: "Hoàn thành",
              value: counts.completed.toLocaleString("vi-VN"),
              cls: "text-emerald-600 dark:text-emerald-400",
              iconBg: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
              ring: "border-emerald-400/70 ring-2 ring-emerald-500/15 dark:border-emerald-500/60",
              bar: "bg-emerald-500",
              icon: <CheckCircle2 className="size-4.5" />,
            },
            {
              key: "rejected",
              label: "Từ chối",
              value: counts.rejected.toLocaleString("vi-VN"),
              cls: "text-rose-600 dark:text-rose-400",
              iconBg: "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400",
              ring: "border-rose-400/70 ring-2 ring-rose-500/15 dark:border-rose-500/60",
              bar: "bg-rose-500",
              icon: <XCircle className="size-4.5" />,
            },
          ].map((k) => {
            const isActive = filter === k.key
            return (
              <button
                key={k.key}
                type="button"
                onClick={() => setFilter((prev) => (prev === k.key ? "all" : k.key))}
                className={cn(
                  "group relative cursor-pointer overflow-hidden rounded-2xl border bg-white p-4 text-left shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm dark:bg-[#15171c]",
                  isActive ? k.ring : "border-slate-200/80 dark:border-white/[0.08]"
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

        {/* Bộ lọc gọn 1 hàng giống Laravel client/refills */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[12px] font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
                Trạng thái
              </label>
              <SearchableSelect
                size="sm"
                value={filter}
                onChange={(val) => setFilter(val)}
                options={[
                  { value: "all", label: `Tất cả (${counts.all})` },
                  { value: "pending", label: `Đang chờ (${counts.pending})` },
                  { value: "in_progress", label: `Đang xử lý (${counts.inProgress})` },
                  { value: "completed", label: `Hoàn thành (${counts.completed})` },
                  { value: "rejected", label: `Từ chối (${counts.rejected})` },
                ]}
              />
            </div>

            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[12px] font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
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

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={loadRefills}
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
                  setPerPage(10)
                  loadRefills()
                }}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-[13px] font-semibold whitespace-nowrap text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* AppTable giống hệt /orders */}
        <AppTable<RefillRow>
          rowKey="id"
          loading={loading}
          dataSource={filtered}
          defaultPageSize={perPage}
          searchPlaceholder="Tìm nhanh mã đơn, dịch vụ, liên kết..."
          emptyText="Chưa có yêu cầu bảo hành nào"
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          columns={[
            {
              title: "ID",
              dataIndex: "id",
              key: "id",
              width: 72,
              align: "center",
              render: (id: number) => (
                <span className="font-mono text-[12px] font-bold text-slate-600 dark:text-slate-300">
                  #{id}
                </span>
              ),
            },
            {
              title: "Mã đơn hàng",
              dataIndex: "order_code",
              key: "order_code",
              width: 170,
              render: (_, r) => (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(r.order_code)
                      messageApi.success(`Đã sao chép mã đơn: ${r.order_code}`)
                    }}
                    className="inline-flex items-center gap-1 font-mono font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {r.order_code} <Copy className="size-3 opacity-60" />
                  </button>
                  <div className="text-[11px] text-slate-400">{formatDateTime(r.created_at)}</div>
                </div>
              ),
            },
            {
              title: "Dịch vụ / Server",
              key: "service",
              render: (_, r) => {
                const iconUrl = getUploadThumbnailUrl(r.platform_icon, 24, false)
                return (
                  <div className="flex items-center gap-2">
                    {iconUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={iconUrl}
                        alt={r.platform_name || "SMM"}
                        className="size-5 shrink-0 rounded object-contain"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-800 dark:text-slate-100">
                        {r.service_name}
                      </div>
                      {r.server_code && (
                        <div className="text-[11.5px] text-slate-400">[{r.server_code}]</div>
                      )}
                    </div>
                  </div>
                )
              },
            },
            {
              title: "Link / UID",
              dataIndex: "link",
              key: "link",
              render: (link: string) => (
                <div className="max-w-[220px] truncate text-slate-600 dark:text-slate-300" title={link}>
                  {link || "-"}
                </div>
              ),
            },
            {
              title: "Trạng thái",
              dataIndex: "status",
              key: "status",
              width: 130,
              render: (status: string) => {
                const st = statusMap[normalizeRefillStatus(status)] || statusMap.pending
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
              title: "Cập nhật",
              dataIndex: "updated_at",
              key: "updated_at",
              width: 155,
              render: (v: string, r) => (
                <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
                  {formatDateTime(v || r.created_at)}
                </span>
              ),
            },
            {
              title: "Thao tác",
              key: "actions",
              width: 100,
              align: "center",
              render: (_, r) => (
                <div className="flex items-center justify-center gap-1">
                  <Tooltip title="Xem chi tiết">
                    <button
                      type="button"
                      onClick={() => setSelectedRefill(r)}
                      className="inline-flex size-7 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <Eye className="size-4" />
                    </button>
                  </Tooltip>
                  {r.link && (
                    <Tooltip title="Copy liên kết">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(r.link)
                          messageApi.success("Đã sao chép liên kết!")
                        }}
                        className="inline-flex size-7 items-center justify-center rounded-md text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/15"
                      >
                        <Copy className="size-4" />
                      </button>
                    </Tooltip>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Modal Chi Tiết Bảo Hành (compact 480px giống /orders) */}
      {selectedRefill && (() => {
        const stMeta = statusMap[normalizeRefillStatus(selectedRefill.status)] || statusMap.pending
        const iconUrl = getUploadThumbnailUrl(selectedRefill.platform_icon, 40, false)
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
            onClick={() => setSelectedRefill(null)}
          >
            <div
              style={{ maxWidth: 480 }}
              className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#15171c]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
                <h3 className="flex items-center gap-2 text-[15.5px] font-bold text-slate-900 dark:text-slate-100">
                  <RotateCcw className="size-4.5 text-blue-600 dark:text-blue-400" />
                  Chi tiết bảo hành
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedRefill(null)}
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[16px] font-extrabold text-slate-900 dark:text-white">
                      #{selectedRefill.order_code}
                    </span>
                    <span className={cn("rounded-md px-2.5 py-0.5 text-[11.5px] font-bold", stMeta.solid)}>
                      {stMeta.label}
                    </span>
                  </div>
                  <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
                    {formatDateTime(selectedRefill.created_at)}
                  </span>
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="flex items-center gap-3">
                    {iconUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={iconUrl}
                        alt={selectedRefill.platform_name || "SMM"}
                        className="size-10 shrink-0 rounded-xl object-contain"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-bold text-slate-900 dark:text-white">
                        {selectedRefill.service_name}
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400">
                        Mã bảo hành: #{selectedRefill.id}
                        {selectedRefill.api_refill_id ? ` • API #${selectedRefill.api_refill_id}` : ""}
                      </div>
                    </div>
                  </div>

                  {selectedRefill.link && (
                    <div>
                      <div className="mb-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400">
                        Link/Địa chỉ nhận
                      </div>
                      <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111318]">
                        <input
                          type="text"
                          readOnly
                          value={selectedRefill.link}
                          className="h-10 min-w-0 flex-1 bg-transparent px-3 text-[13px] text-slate-700 focus:outline-none dark:text-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(selectedRefill.link)
                            messageApi.success("Đã sao chép liên kết!")
                          }}
                          className="inline-flex w-10 shrink-0 items-center justify-center border-l border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
                        >
                          <Copy className="size-4" />
                        </button>
                        <a
                          href={selectedRefill.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-10 shrink-0 items-center justify-center bg-blue-600 text-white hover:bg-blue-700"
                        >
                          <Link2 className="size-4" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-[12px] text-slate-500 dark:text-slate-400">
                  <span>
                    Cập nhật cuối: {formatDateTime(selectedRefill.updated_at || selectedRefill.created_at)}
                  </span>
                  <span>ID Đơn: #{selectedRefill.order_id}</span>
                </div>
              </div>

              <div className="flex justify-end border-t border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setSelectedRefill(null)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-300 bg-slate-600 px-6 text-[13.5px] font-bold text-white transition hover:bg-slate-700 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/20"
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
