"use client"

import * as React from "react"
import { Spin } from "antd"
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pencil,
  Plus,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { useCurrency } from "@/components/providers/currency-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { cn } from "@/lib/utils"

interface UpdateBadge {
  class?: string
  text: string
  icon?: string | null
}

interface UpdateDetailLine {
  label: string
  html: string
}

interface ServiceUpdateRow {
  id: number
  action: string
  change_types?: string[]
  old_rate_vnd?: number | null
  new_rate_vnd?: number | null
  date: string
  time: string
  timestamp?: string
  category_name: string
  service_id: string
  service_name: string
  badges: UpdateBadge[]
  detail_lines: UpdateDetailLine[]
  created_at: string
}

interface UpdateStats {
  total: number
  added: number
  updated: number
  deleted: number
  today: number
}

export default function ServiceUpdatePage() {
  const { formatPrice } = useCurrency()

  const [rows, setRows] = React.useState<ServiceUpdateRow[]>([])
  const [stats, setStats] = React.useState<UpdateStats>({
    total: 0,
    added: 0,
    updated: 0,
    deleted: 0,
    today: 0,
  })
  const [loading, setLoading] = React.useState(true)
  const [keyword, setKeyword] = React.useState("")
  const [actionFilter, setActionFilter] = React.useState<string>("")
  const [pageSize, setPageSize] = React.useState<number>(20)
  const [page, setPage] = React.useState<number>(1)

  const loadUpdates = React.useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams()
      if (actionFilter) qs.set("action", actionFilter)
      qs.set("limit", "200")
      const res = await laravelApiFetch(`/service-updates?${qs.toString()}`)
      const data = (await res.json()) as {
        stats?: UpdateStats
        updates?: ServiceUpdateRow[]
      }
      if (data.stats) setStats(data.stats)
      setRows(data.updates || [])
      setPage(1)
    } catch {
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [actionFilter])

  React.useEffect(() => {
    loadUpdates()
  }, [loadUpdates])

  const filtered = React.useMemo(() => {
    const q = keyword.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        (r.service_name || "").toLowerCase().includes(q) ||
        (r.service_id || "").toLowerCase().includes(q) ||
        (r.category_name || "").toLowerCase().includes(q)
    )
  }, [rows, keyword])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = React.useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  )

  function handleReset() {
    setKeyword("")
    setActionFilter("")
    setPageSize(20)
    setPage(1)
  }

  const statCards = [
    {
      label: "Tổng cập nhật",
      value: stats.total,
      icon: RefreshCw,
      iconCls: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Dịch vụ mới",
      value: stats.added,
      icon: PlusCircle,
      iconCls: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Đã cập nhật",
      value: stats.updated,
      icon: Pencil,
      iconCls: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      label: "Đã xóa",
      value: stats.deleted,
      icon: Trash2,
      iconCls: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    },
    {
      label: "Hôm nay",
      value: stats.today,
      icon: Calendar,
      iconCls: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ]

  function renderTimelineIcon(r: ServiceUpdateRow) {
    const types = r.change_types || []
    const isPriceUp = types.includes("price_increased")
    const isPriceDown = types.includes("price_decreased")

    if (isPriceUp) {
      return (
        <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
          <ChevronUp className="size-4 stroke-[2.5]" />
        </span>
      )
    }
    if (isPriceDown) {
      return (
        <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-500 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
          <ChevronDown className="size-4 stroke-[2.5]" />
        </span>
      )
    }
    if (r.action === "added") {
      return (
        <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
          <Plus className="size-4 stroke-[2.5]" />
        </span>
      )
    }
    if (r.action === "deleted") {
      return (
        <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
          <Trash2 className="size-3.5" />
        </span>
      )
    }
    return (
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-400">
        <Pencil className="size-3.5" />
      </span>
    )
  }

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Cập nhật dịch vụ
            </h1>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Theo dõi các thay đổi về giá, trạng thái và máy chủ dịch vụ mới nhất
            </p>
          </div>
          <button
            type="button"
            onClick={loadUpdates}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-200 dark:hover:bg-white/5"
          >
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
            Làm mới
          </button>
        </div>

        {/* 5 Stat Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((c) => {
            const Icon = c.icon
            return (
              <div
                key={c.label}
                className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]"
              >
                <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", c.iconCls)}>
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[12px] text-slate-500 dark:text-slate-400">
                    {c.label}
                  </div>
                  <div className="font-mono text-[18px] font-bold text-slate-900 dark:text-white">
                    {c.value.toLocaleString("vi-VN")}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Filter Bar (dàn đều full chiều ngang 1 dòng) */}
        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
          <div style={{ flex: "2 1 240px", minWidth: 0 }}>
            <label className="mb-1 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Tìm kiếm
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value)
                  setPage(1)
                }}
                placeholder="Tìm ID, tên dịch vụ..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#14161b] dark:text-slate-100"
              />
            </div>
          </div>

          <div style={{ flex: "1 1 180px", minWidth: 0 }}>
            <label className="mb-1 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Loại cập nhật
            </label>
            <SearchableSelect
              size="sm"
              value={actionFilter}
              onChange={(v) => setActionFilter(v)}
              options={[
                { value: "", label: "Tất cả" },
                { value: "added", label: "Dịch vụ mới" },
                { value: "updated", label: "Cập nhật" },
                { value: "deleted", label: "Xóa dịch vụ" },
              ]}
            />
          </div>

          <div style={{ flex: "1 1 150px", minWidth: 0 }}>
            <label className="mb-1 block text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Hiển thị
            </label>
            <SearchableSelect
              size="sm"
              value={pageSize}
              onChange={(v) => {
                setPageSize(v)
                setPage(1)
              }}
              options={[
                { value: 10, label: "10 bản ghi" },
                { value: 20, label: "20 bản ghi" },
                { value: 50, label: "50 bản ghi" },
                { value: 100, label: "100 bản ghi" },
              ]}
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/10"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
        </div>

        {/* Vertical Timeline Feed (1:1 ảnh mẫu) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 dark:border-white/[0.08] dark:bg-[#15171c]">
          {loading ? (
            <div className="flex min-h-[240px] items-center justify-center">
              <Spin size="large" />
            </div>
          ) : paginated.length === 0 ? (
            <div className="py-12 text-center text-[13.5px] text-slate-400">
              Chưa có lịch sử cập nhật dịch vụ nào.
            </div>
          ) : (
            <div className="relative space-y-6">
              {paginated.map((r, idx) => {
                const isLast = idx === paginated.length - 1
                const types = r.change_types || []
                const isPriceUp = types.includes("price_increased")
                const isPriceDown = types.includes("price_decreased")
                const cleanId = (r.service_id || "").replace(/^#/, "")
                const nonPriceLines = (r.detail_lines || []).filter(
                  (l) => !l.label.toLowerCase().startsWith("giá")
                )

                return (
                  <div key={r.id} className="relative flex items-start gap-4">
                    {/* Vertical timeline connector line */}
                    {!isLast && (
                      <span className="pointer-events-none absolute top-9 -bottom-6 left-[15.5px] w-px bg-slate-200/80 dark:bg-white/[0.08]" />
                    )}

                    {/* Left circular status icon */}
                    <div className="pt-0.5">{renderTimelineIcon(r)}</div>

                    {/* Right content (3 crisp lines giống ảnh mẫu) */}
                    <div className="min-w-0 flex-1 space-y-1">
                      {/* Line 1: ID | Full Service Name */}
                      <div className="text-[13.5px] leading-snug font-semibold text-slate-900 dark:text-slate-100">
                        {cleanId && cleanId !== "-" ? (
                          <>
                            <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                              {cleanId}
                            </span>
                            <span className="mx-1.5 text-slate-300 dark:text-slate-600">|</span>
                          </>
                        ) : null}
                        <span>{r.service_name}</span>
                      </div>

                      {/* Line 2: Change detail (Tăng giá / Giảm giá / Dịch vụ mới / Xóa / Khác) */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                        {isPriceUp && r.old_rate_vnd != null && r.new_rate_vnd != null && (
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <span className="font-bold text-rose-500">Tăng giá:</span>
                            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                              {formatPrice(r.old_rate_vnd)}
                            </span>
                            <ArrowUp className="size-3.5 text-rose-500" />
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                              {formatPrice(r.new_rate_vnd)}
                            </span>
                          </span>
                        )}

                        {isPriceDown && r.old_rate_vnd != null && r.new_rate_vnd != null && (
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <span className="font-bold text-emerald-500">Giảm giá:</span>
                            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                              {formatPrice(r.old_rate_vnd)}
                            </span>
                            <ArrowDown className="size-3.5 text-emerald-500" />
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                              {formatPrice(r.new_rate_vnd)}
                            </span>
                          </span>
                        )}

                        {r.action === "added" && (
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              Dịch vụ mới:
                            </span>
                            {r.new_rate_vnd != null && r.new_rate_vnd > 0 && (
                              <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                                {formatPrice(r.new_rate_vnd)}
                              </span>
                            )}
                          </span>
                        )}

                        {r.action === "deleted" && (
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <span className="font-bold text-rose-500">Xóa dịch vụ</span>
                            {r.old_rate_vnd != null && r.old_rate_vnd > 0 && (
                              <span className="font-mono text-slate-500">
                                ({formatPrice(r.old_rate_vnd)})
                              </span>
                            )}
                          </span>
                        )}

                        {nonPriceLines.map((line, i) => (
                          <span key={i} className="inline-flex items-baseline gap-1 text-[12.5px]">
                            <span className="font-semibold text-sky-600 dark:text-sky-400">
                              {line.label}
                            </span>
                            <span
                              className="text-slate-700 dark:text-slate-200 [&_.text-danger]:font-semibold [&_.text-danger]:text-rose-500 [&_.text-decoration-line-through]:line-through [&_.text-muted]:text-slate-400 [&_.text-success]:font-semibold [&_.text-success]:text-emerald-500 [&_.text-warning]:font-semibold [&_.text-warning]:text-amber-500"
                              dangerouslySetInnerHTML={{ __html: sanitizeHtml(line.html) }}
                            />
                          </span>
                        ))}
                      </div>

                      {/* Line 3: Timestamp */}
                      <div className="font-mono text-[11.5px] text-slate-400 dark:text-slate-500">
                        {r.timestamp || `${r.date} ${r.time}`}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && filtered.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-[12.5px] text-slate-500 dark:border-white/[0.07] dark:text-slate-400">
              <div>
                Hiển thị{" "}
                <strong>
                  {(safePage - 1) * pageSize + 1} – {Math.min(safePage * pageSize, filtered.length)}
                </strong>{" "}
                / <strong>{filtered.length}</strong> bản ghi
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <span className="px-2 font-mono font-semibold text-slate-700 dark:text-slate-200">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
