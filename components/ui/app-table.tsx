"use client"

import * as React from "react"
import { Checkbox, DatePicker, Popover, Segmented, Select, Spin, Table } from "antd"
import type { ColumnsType, TablePaginationConfig, TableProps } from "antd/es/table"
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Filter,
  LayoutGrid,
  List,
  ListChecks,
  ListFilter,
  Loader2,
  PieChart,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  X,
  XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

export type AppTableColumns<T> = ColumnsType<T>

export interface AppTableProps<T extends object> extends Omit<TableProps<T>, "pagination"> {
  /** Custom title when table has no rows */
  emptyText?: string
  /** Custom subtitle when table has no rows */
  emptySubtext?: string
  /** Wrap inside the clean outer shell card with toolbar + footer (default: true) */
  card?: boolean
  /** Show top search + filter + column settings toolbar (default: true when card=true) */
  showToolbar?: boolean
  /** Placeholder for built-in quick search bar */
  searchPlaceholder?: string
  /** Default page size (default: 10) */
  defaultPageSize?: number
  /** Custom pagination config or false to disable footer pagination */
  pagination?: false | TablePaginationConfig
  /** Optional className for outer wrapper */
  wrapperClassName?: string
}

function SkeletonEmptyState({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  const skeletonRows = Array.from({ length: 8 })
  return (
    <div className="relative min-h-[340px] w-full overflow-hidden select-none">
      {/* Faded skeleton table rows backdrop matching reference screenshot */}
      <div className="pointer-events-none space-y-0 px-4 py-2 opacity-60 dark:opacity-35">
        {skeletonRows.map((_, idx) => (
          <div
            key={idx}
            className="grid grid-cols-6 items-center gap-6 border-b border-slate-100/80 py-3.5 last:border-none dark:border-white/[0.04]"
          >
            <div className="h-2 w-14 rounded-full bg-slate-200/80 dark:bg-white/[0.08]" />
            <div className="h-2 w-20 rounded-full bg-blue-200/75 dark:bg-white/[0.12]" />
            <div className="h-2 w-28 rounded-full bg-slate-200/70 dark:bg-white/[0.07]" />
            <div className="h-2 w-16 rounded-full bg-blue-200/70 dark:bg-white/[0.11]" />
            <div className="h-2 w-24 rounded-full bg-slate-200/70 dark:bg-white/[0.07]" />
            <div className="h-2 w-12 rounded-full bg-blue-200/75 dark:bg-white/[0.12]" />
          </div>
        ))}
      </div>

      {/* Centered frosted empty box */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-white/55 via-white/85 to-white/65 px-4 text-center dark:from-[#111318]/55 dark:via-[#111318]/85 dark:to-[#111318]/65">
        <div className="mb-3 flex size-16 items-center justify-center rounded-2xl bg-white/90 shadow-sm ring-1 ring-slate-200/70 dark:bg-[#1b1c22]/95 dark:ring-white/10">
          <svg
            width="44"
            height="44"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M12 28L18 16H46L52 28V48C52 50.2091 50.2091 52 48 52H16C13.7909 52 12 50.2091 12 48V28Z"
              fill="#E2E8F0"
              className="dark:fill-[#272930]"
            />
            <path
              d="M12 28H24C24 32.4183 27.5817 36 32 36C36.4183 36 40 32.4183 40 28H52V48C52 50.2091 50.2091 52 48 52H16C13.7909 52 12 50.2091 12 48V28Z"
              fill="#F8FAFC"
              className="dark:fill-[#1b1c22]"
            />
            <circle cx="26" cy="43" r="1.8" fill="#94A3B8" />
            <circle cx="38" cy="43" r="1.8" fill="#94A3B8" />
            <path
              d="M29 46.5H35"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M36 22C38 17 42 15 44 10"
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="2.5 2.5"
              strokeLinecap="round"
            />
            <circle cx="44.5" cy="9.5" r="2.2" fill="#93C5FD" />
          </svg>
        </div>
        <h4 className="text-[14.5px] font-bold text-slate-900 dark:text-slate-100">
          {title}
        </h4>
        <p className="mt-1 max-w-sm text-[12.5px] text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      </div>
    </div>
  )
}

const STATUS_META: Record<
  string,
  { label: string; colorClass: string; icon: React.ReactNode }
> = {
  pending: {
    label: "Đang chờ",
    colorClass: "text-amber-600 dark:text-amber-400",
    icon: <Clock className="size-3.5 shrink-0" />,
  },
  processing: {
    label: "Đang chạy",
    colorClass: "text-blue-600 dark:text-blue-400",
    icon: <Loader2 className="size-3.5 shrink-0" />,
  },
  in_progress: {
    label: "Đang chạy",
    colorClass: "text-blue-600 dark:text-blue-400",
    icon: <Loader2 className="size-3.5 shrink-0" />,
  },
  running: {
    label: "Đang chạy",
    colorClass: "text-blue-600 dark:text-blue-400",
    icon: <Loader2 className="size-3.5 shrink-0" />,
  },
  completed: {
    label: "Hoàn thành",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    icon: <CheckCircle2 className="size-3.5 shrink-0" />,
  },
  success: {
    label: "Thành công",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    icon: <CheckCircle2 className="size-3.5 shrink-0" />,
  },
  approved: {
    label: "Đã duyệt",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    icon: <CheckCircle2 className="size-3.5 shrink-0" />,
  },
  partial: {
    label: "Hoàn tiền một phần",
    colorClass: "text-orange-600 dark:text-orange-400",
    icon: <PieChart className="size-3.5 shrink-0" />,
  },
  cancelled: {
    label: "Đã hủy",
    colorClass: "text-rose-600 dark:text-rose-400",
    icon: <XCircle className="size-3.5 shrink-0" />,
  },
  canceled: {
    label: "Đã hủy",
    colorClass: "text-rose-600 dark:text-rose-400",
    icon: <XCircle className="size-3.5 shrink-0" />,
  },
  cancelling: {
    label: "Đang chờ hủy",
    colorClass: "text-amber-600 dark:text-amber-400",
    icon: <Clock className="size-3.5 shrink-0" />,
  },
  failed: {
    label: "Thất bại",
    colorClass: "text-rose-600 dark:text-rose-400",
    icon: <AlertCircle className="size-3.5 shrink-0" />,
  },
  rejected: {
    label: "Từ chối",
    colorClass: "text-rose-600 dark:text-rose-400",
    icon: <XCircle className="size-3.5 shrink-0" />,
  },
  refunded: {
    label: "Đã hoàn tiền",
    colorClass: "text-purple-600 dark:text-purple-400",
    icon: <RotateCcw className="size-3.5 shrink-0" />,
  },
  active: {
    label: "Hoạt động",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    icon: <CheckCircle2 className="size-3.5 shrink-0" />,
  },
  maintenance: {
    label: "Bảo trì",
    colorClass: "text-amber-600 dark:text-amber-400",
    icon: <AlertCircle className="size-3.5 shrink-0" />,
  },
  inactive: {
    label: "Tạm dừng",
    colorClass: "text-slate-500 dark:text-slate-400",
    icon: <XCircle className="size-3.5 shrink-0" />,
  },
  stopped: {
    label: "Ngừng nhận đơn",
    colorClass: "text-rose-600 dark:text-rose-400",
    icon: <XCircle className="size-3.5 shrink-0" />,
  },
  open: {
    label: "Đang mở",
    colorClass: "text-blue-600 dark:text-blue-400",
    icon: <Loader2 className="size-3.5 shrink-0" />,
  },
  answered: {
    label: "Đã xử lý",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    icon: <CheckCircle2 className="size-3.5 shrink-0" />,
  },
  closed: {
    label: "Đã đóng",
    colorClass: "text-slate-500 dark:text-slate-400",
    icon: <XCircle className="size-3.5 shrink-0" />,
  },
  scheduled: {
    label: "Đặt lịch",
    colorClass: "text-indigo-600 dark:text-indigo-400",
    icon: <Calendar className="size-3.5 shrink-0" />,
  },
}

const DEFAULT_ORDER_STATUS_KEYS = [
  "pending",
  "processing",
  "in_progress",
  "completed",
  "partial",
  "canceled",
  "refunded",
  "scheduled",
  "failed",
]

export function AppTable<T extends object>({
  emptyText = "Hiện chưa có dữ liệu",
  emptySubtext = "Thử tìm kiếm khác hoặc điều chỉnh bộ lọc để tìm nội dung bạn cần.",
  card = true,
  showToolbar,
  searchPlaceholder = "Tìm kiếm nhanh theo mã, tên, nội dung...",
  defaultPageSize = 10,
  pagination,
  wrapperClassName,
  scroll,
  size: initialSize = "middle",
  className,
  columns = [],
  dataSource = [],
  rowSelection,
  ...rest
}: AppTableProps<T>) {
  const [quickSearch, setQuickSearch] = React.useState("")
  const [viewMode, setViewMode] = React.useState<"List" | "Kanban">("List")
  const [filterOpen, setFilterOpen] = React.useState(false)
  const [draftStatus, setDraftStatus] = React.useState<string[]>([])
  const [appliedStatus, setAppliedStatus] = React.useState<string[]>([])
  const [draftDateRange, setDraftDateRange] = React.useState<[string, string] | null>(null)
  const [appliedDateRange, setAppliedDateRange] = React.useState<[string, string] | null>(null)
  const [density, setDensity] = React.useState<"small" | "middle" | "large">(
    initialSize === "small" || initialSize === "large" ? initialSize : "middle"
  )
  const [hiddenKeys, setHiddenKeys] = React.useState<Set<string>>(new Set())

  const isControlledPagination =
    pagination !== false && typeof pagination === "object" && pagination.current !== undefined

  const [internalPage, setInternalPage] = React.useState(1)
  const [internalPageSize, setInternalPageSize] = React.useState(
    (pagination && typeof pagination === "object" && pagination.pageSize) || defaultPageSize
  )

  const currentPage =
    isControlledPagination && typeof pagination === "object"
      ? pagination.current || 1
      : internalPage
  const pageSize =
    isControlledPagination && typeof pagination === "object"
      ? pagination.pageSize || defaultPageSize
      : internalPageSize

  const toolbarVisible = showToolbar ?? card

  // Always show full standard statuses + any additional distinct statuses from dataSource
  const statusOptions = React.useMemo(() => {
    const normKey = (raw: string) => {
      const s = raw.toLowerCase().trim()
      if (s === "cancelled") return "canceled"
      if (s === "in progress" || s === "running") return "in_progress"
      return s
    }

    const keysSet = new Set<string>(DEFAULT_ORDER_STATUS_KEYS)
    for (const row of dataSource) {
      const st = (row as Record<string, unknown>).status
      if (st !== null && st !== undefined && String(st).trim() !== "") {
        keysSet.add(normKey(String(st)))
      }
    }

    const renderOpt = (
      icon: React.ReactNode,
      text: string,
      colorClass = "text-slate-700 dark:text-slate-200"
    ) => (
      <span className={cn("inline-flex items-center gap-2 text-[13px] font-medium", colorClass)}>
        {icon}
        <span>{text}</span>
      </span>
    )

    return Array.from(keysSet).map((s) => {
      const meta = STATUS_META[s.toLowerCase()]
      return {
        value: s,
        label: meta
          ? renderOpt(meta.icon, meta.label, meta.colorClass)
          : renderOpt(<ListChecks className="size-3.5 shrink-0 text-slate-400" />, s),
      }
    })
  }, [dataSource])

  // Client-side quick search + multi-status + date range filter
  const filteredData = React.useMemo(() => {
    const q = quickSearch.trim().toLowerCase()
    const normKey = (raw: string) => {
      const s = raw.toLowerCase().trim()
      if (s === "cancelled") return "canceled"
      if (s === "in progress" || s === "running") return "in_progress"
      return s
    }
    const selectedStatuses = new Set(appliedStatus.map(normKey))

    return dataSource.filter((row) => {
      const rec = row as Record<string, unknown>

      if (selectedStatuses.size > 0) {
        const rowStatus = normKey(String(rec.status ?? ""))
        if (!selectedStatuses.has(rowStatus)) {
          return false
        }
      }

      if (appliedDateRange && appliedDateRange[0] && appliedDateRange[1]) {
        const rawDate = rec.created_at ?? rec.updated_at ?? rec.date
        if (!rawDate) return false
        const t = new Date(String(rawDate)).getTime()
        if (Number.isNaN(t)) return false
        const start = new Date(`${appliedDateRange[0]}T00:00:00`).getTime()
        const end = new Date(`${appliedDateRange[1]}T23:59:59.999`).getTime()
        if (t < start || t > end) return false
      }

      if (!q) return true
      return Object.values(rec).some((val) => {
        if (val === null || val === undefined) return false
        if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
          return String(val).toLowerCase().includes(q)
        }
        return false
      })
    })
  }, [dataSource, quickSearch, appliedStatus, appliedDateRange])

  const hasActiveFilter = appliedStatus.length > 0 || Boolean(appliedDateRange)

  const totalItems =
    pagination !== false && typeof pagination === "object" && pagination.total !== undefined
      ? pagination.total
      : filteredData.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedData = React.useMemo(() => {
    if (pagination === false) return filteredData
    const start = (safePage - 1) * pageSize
    return filteredData.slice(start, start + pageSize)
  }, [filteredData, pagination, safePage, pageSize])

  // Enhance columns with subtle header filter icon & column visibility
  const colMeta = React.useMemo(
    () =>
      columns.map((col, idx) => {
        const key = String(col.key ?? ("dataIndex" in col ? col.dataIndex : idx))
        const label = typeof col.title === "string" ? col.title : `Cột ${idx + 1}`
        return { key, label, col }
      }),
    [columns]
  )

  const enhancedColumns: ColumnsType<T> = React.useMemo(
    () => colMeta.filter((m) => !hiddenKeys.has(m.key)).map(({ col }) => col),
    [colMeta, hiddenKeys]
  )

  function handlePageChange(nextPage: number, nextSize = pageSize) {
    const clamped = Math.max(1, Math.min(nextPage, Math.max(1, Math.ceil(totalItems / nextSize))))
    if (!isControlledPagination) {
      setInternalPage(clamped)
      setInternalPageSize(nextSize)
    }
    if (pagination && typeof pagination === "object" && pagination.onChange) {
      pagination.onChange(clamped, nextSize)
    }
  }

  function toggleColumn(key: string) {
    setHiddenKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const selectedCount =
    rowSelection && Array.isArray(rowSelection.selectedRowKeys)
      ? rowSelection.selectedRowKeys.length
      : 0

  const settingsContent = (
    <div className="w-56 space-y-3 p-1">
      <div>
        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Mật độ hiển thị
        </div>
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { k: "small", l: "Gọn" },
              { k: "middle", l: "Vừa" },
              { k: "large", l: "Thoáng" },
            ] as const
          ).map((d) => (
            <button
              key={d.k}
              type="button"
              onClick={() => setDensity(d.k)}
              className={cn(
                "rounded-md border px-2 py-1 text-xs font-medium transition-colors",
                density === d.k
                  ? "border-blue-600 bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              )}
            >
              {d.l}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            Hiển thị cột
          </span>
          {hiddenKeys.size > 0 && (
            <button
              type="button"
              onClick={() => setHiddenKeys(new Set())}
              className="text-[11px] font-semibold text-blue-600 hover:underline"
            >
              Đặt lại
            </button>
          )}
        </div>
        <div className="max-h-48 space-y-1.5 overflow-y-auto">
          {colMeta.map((m) => (
            <label key={m.key} className="flex cursor-pointer items-center gap-2 text-xs">
              <Checkbox
                checked={!hiddenKeys.has(m.key)}
                onChange={() => toggleColumn(m.key)}
              />
              <span className="truncate text-slate-700 dark:text-slate-300">{m.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  )

  const filterContent = (
    <div className="w-[300px] space-y-3.5 p-1 sm:w-[320px]">
      <div className="text-[12px] font-bold tracking-wide text-slate-600 uppercase dark:text-slate-300">
        BỘ LỌC
      </div>

      <div>
        <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600 dark:text-slate-300">
          Trạng thái
        </label>
        <Select
          mode="multiple"
          allowClear
          maxTagCount="responsive"
          placeholder="Tất cả trạng thái"
          value={draftStatus}
          onChange={setDraftStatus}
          size="large"
          className="w-full"
          options={statusOptions}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600 dark:text-slate-300">
          Thời gian
        </label>
        <DatePicker.RangePicker
          size="large"
          className="w-full"
          format="DD/MM/YYYY"
          placeholder={["Lọc thời gian", "Đến ngày"]}
          prefix={<Calendar className="mr-1 size-4 text-slate-400" />}
          onChange={(_dates, dateStrings) => {
            if (dateStrings[0] && dateStrings[1]) {
              const toIso = (dmy: string) => {
                const [d, m, y] = dmy.split("/")
                return y && m && d ? `${y}-${m}-${d}` : dmy
              }
              setDraftDateRange([toIso(dateStrings[0]), toIso(dateStrings[1])])
            } else {
              setDraftDateRange(null)
            }
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => {
            setAppliedStatus(draftStatus)
            setAppliedDateRange(draftDateRange)
            setInternalPage(1)
            setFilterOpen(false)
          }}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-blue-300 bg-blue-50 text-[13px] font-semibold text-blue-600 transition-colors hover:bg-blue-100 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-400 dark:hover:bg-blue-500/25"
        >
          <Search className="size-4" />
          <span>Tìm kiếm</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setQuickSearch("")
            setDraftStatus([])
            setAppliedStatus([])
            setDraftDateRange(null)
            setAppliedDateRange(null)
            setHiddenKeys(new Set())
            setInternalPage(1)
            setFilterOpen(false)
          }}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-200 dark:hover:bg-white/[0.06]"
        >
          <Trash2 className="size-4" />
          <span>Xoá lọc</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className={cn(card ? "app-antd-table-shell" : "p-0", wrapperClassName)}>
      {/* Top Integrated Search + Filter + Settings Bar (Matching Screenshot) */}
      {toolbarVisible && (
        <div className="mb-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => {
                setQuickSearch(e.target.value)
                setInternalPage(1)
              }}
              placeholder={searchPlaceholder}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-9 text-[13px] text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-100"
            />
            {quickSearch && (
              <button
                type="button"
                onClick={() => setQuickSearch("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <Segmented
            value={viewMode}
            onChange={(val) => setViewMode(val as "List" | "Kanban")}
            options={[
              {
                value: "List",
                icon: <List className="mt-0.5 inline size-3.5" />,
                title: "Dạng danh sách (List)",
              },
              {
                value: "Kanban",
                icon: <LayoutGrid className="mt-0.5 inline size-3.5" />,
                title: "Dạng thẻ (Kanban)",
              },
            ]}
          />

          <Popover
            content={filterContent}
            trigger="click"
            placement="bottomRight"
            open={filterOpen}
            onOpenChange={setFilterOpen}
          >
            <button
              type="button"
              title="Bộ lọc nâng cao"
              className={cn(
                "relative flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
                hasActiveFilter
                  ? "border-blue-500 bg-blue-50 text-blue-600 dark:border-blue-500/50 dark:bg-blue-500/15 dark:text-blue-400"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300 dark:hover:bg-white/10"
              )}
            >
              <Filter className="size-4" />
              {hasActiveFilter && (
                <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-blue-600" />
              )}
            </button>
          </Popover>

          <Popover
            content={settingsContent}
            trigger="click"
            placement="bottomRight"
          >
            <button
              type="button"
              title="Cài đặt cột & mật độ"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300 dark:hover:bg-white/10"
            >
              <Settings className="size-4" />
            </button>
          </Popover>
        </div>
      )}

      {/* Inner Bordered Ant Design Table OR Kanban Card Grid */}
      {viewMode === "List" ? (
        <div className={cn(card && "app-antd-table-frame")}>
          <Table<T>
            size={density}
            columns={enhancedColumns}
            dataSource={paginatedData}
            rowSelection={rowSelection}
            scroll={scroll ?? { x: "max-content" }}
            pagination={false}
            locale={{
              emptyText: <SkeletonEmptyState title={emptyText} subtitle={emptySubtext} />,
            }}
            className={cn("app-antd-table", className)}
            {...rest}
          />
        </div>
      ) : (
        <Spin spinning={Boolean(rest.loading)}>
          {paginatedData.length === 0 ? (
            <div className={cn(card && "app-antd-table-frame")}>
              <SkeletonEmptyState title={emptyText} subtitle={emptySubtext} />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedData.map((record, rowIdx) => {
                const recObj = record as Record<string, unknown>
                const rk = rest.rowKey
                const keyVal =
                  typeof rk === "function"
                    ? rk(record, rowIdx)
                    : typeof rk === "string"
                      ? String(recObj[rk] ?? rowIdx)
                      : String(recObj.id ?? recObj.key ?? rowIdx)

                const visibleCols = enhancedColumns.filter((c) => c)

                return (
                  <div
                    key={String(keyVal)}
                    className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all hover:border-blue-300/80 hover:shadow-xs dark:border-white/[0.08] dark:bg-[#1b1c22] dark:hover:border-blue-500/40"
                  >
                    <div className="space-y-2.5">
                      {visibleCols.map((col, colIdx) => {
                        const c = col as {
                          key?: React.Key
                          dataIndex?: string | string[]
                          title?: React.ReactNode
                          render?: (val: unknown, rec: T, idx: number) => React.ReactNode
                        }
                        const colKey = String(
                          c.key ??
                            (Array.isArray(c.dataIndex) ? c.dataIndex.join(".") : c.dataIndex) ??
                            colIdx
                        )
                        const rawVal =
                          typeof c.dataIndex === "string"
                            ? recObj[c.dataIndex]
                            : Array.isArray(c.dataIndex)
                              ? c.dataIndex.reduce<unknown>(
                                  (acc, k) =>
                                    acc && typeof acc === "object"
                                      ? (acc as Record<string, unknown>)[k]
                                      : undefined,
                                  recObj
                                )
                              : undefined

                        const rendered = c.render
                          ? c.render(rawVal, record, rowIdx)
                          : (rawVal as React.ReactNode) ?? "—"

                        const labelNode =
                          typeof c.title === "string" || typeof c.title === "number"
                            ? String(c.title)
                            : colKey

                        const isAction =
                          colKey.toLowerCase().includes("action") ||
                          labelNode.toLowerCase().includes("thao tác")

                        if (colIdx === 0) {
                          return (
                            <div
                              key={colKey}
                              className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 dark:border-white/[0.07]"
                            >
                              <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                {labelNode}
                              </span>
                              <div className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                                {rendered}
                              </div>
                            </div>
                          )
                        }

                        if (isAction) {
                          return (
                            <div
                              key={colKey}
                              className="mt-2 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2.5 dark:border-white/[0.07]"
                            >
                              {rendered}
                            </div>
                          )
                        }

                        return (
                          <div
                            key={colKey}
                            className="flex items-start justify-between gap-3 text-[12.5px]"
                          >
                            <span className="shrink-0 text-slate-400 dark:text-slate-500">
                              {labelNode}
                            </span>
                            <div className="min-w-0 text-right text-slate-800 dark:text-slate-200">
                              {rendered}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Spin>
      )}

      {/* Custom Clean Footer Bar */}
      {pagination !== false && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-slate-500 dark:text-slate-400",
            card
              ? "mt-3 px-1"
              : "border-t border-slate-100 bg-slate-50/40 px-5 py-3.5 dark:border-white/[0.07] dark:bg-white/[0.015]"
          )}
        >
          <div>
            {rowSelection
              ? `Đã chọn ${selectedCount}/${totalItems} hàng.`
              : `Hiển thị ${paginatedData.length}/${totalItems} hàng.`}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Số hàng/trang
              </span>
              <select
                value={pageSize}
                onChange={(e) => handlePageChange(1, Number(e.target.value))}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-200"
              >
                {[10, 20, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Trang {safePage}/{totalPages}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(1)}
                title="Trang đầu"
                className="flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300"
              >
                <ChevronsLeft className="size-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
                title="Trang trước"
                className="flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
                title="Trang sau"
                className="flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300"
              >
                <ChevronRight className="size-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(totalPages)}
                title="Trang cuối"
                className="flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300"
              >
                <ChevronsRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
