"use client"

import * as React from "react"
import { Spin } from "antd"
import { Check, ChevronDown, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SearchableOption<T extends string | number = number> {
  value: T
  label: string
  searchText?: string
  renderTrigger?: React.ReactNode
  renderOption?: React.ReactNode
}

interface SearchableSelectProps<T extends string | number = number> {
  value?: T
  onChange: (value: T) => void
  options: SearchableOption<T>[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  loading?: boolean
  clearable?: boolean
  onClear?: () => void
  size?: "sm" | "md"
  className?: string
}

export function SearchableSelect<T extends string | number = number>({
  value,
  onChange,
  options,
  placeholder = "Chọn một mục...",
  searchPlaceholder = "Tìm kiếm...",
  emptyText = "Không tìm thấy kết quả.",
  loading = false,
  clearable = false,
  onClear,
  size = "md",
  className,
}: SearchableSelectProps<T>) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const rootRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const selected = React.useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  )

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) =>
      (o.searchText || o.label).toLowerCase().includes(q)
    )
  }, [options, query])

  React.useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10)
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onOutside)
    document.addEventListener("keydown", onKey)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("mousedown", onOutside)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          setOpen((prev) => !prev)
          setQuery("")
        }}
        className={cn(
          "flex w-full items-center justify-between gap-2.5 border border-slate-200 bg-white text-left text-slate-900 shadow-2xs transition-colors",
          size === "sm"
            ? "h-10 rounded-lg px-3 text-[13px]"
            : "min-h-12 rounded-xl px-3.5 py-2.5 text-[13.5px] sm:h-12 sm:py-0",
          "hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none",
          "dark:border-white/10 dark:bg-[#14161b] dark:text-slate-100 dark:hover:border-white/20 dark:focus:border-blue-500 dark:focus:ring-blue-500/20",
          open && "border-blue-500 ring-2 ring-blue-500/15 dark:border-blue-500 dark:ring-blue-500/20",
          loading && "cursor-wait opacity-60"
        )}
      >
        <div className="min-w-0 flex-1">
          {loading ? (
            <span className="text-slate-400">Đang tải...</span>
          ) : selected ? (
            selected.renderTrigger ?? <span className="block truncate font-medium">{selected.label}</span>
          ) : (
            <span className="text-slate-400 dark:text-slate-500">{placeholder}</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 text-slate-400">
          {clearable && selected && onClear && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation()
                onClear()
              }}
              className="rounded p-0.5 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
            >
              <X className="size-3.5" />
            </span>
          )}
          {loading ? (
            <Spin size="small" />
          ) : (
            <ChevronDown
              className={cn(
                "size-4 opacity-60 transition-transform duration-150",
                open && "rotate-180"
              )}
            />
          )}
        </div>
      </button>

      {open && (
        <div className="absolute right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-white/10 dark:bg-[#181a20]">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2 dark:border-white/[0.07]">
            <Search className="size-3.5 shrink-0 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="max-h-80 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <div className="py-6 text-center text-[12.5px] text-slate-400">{emptyText}</div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => {
                      onChange(opt.value)
                      setOpen(false)
                      setQuery("")
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-[13px] transition-colors",
                      isSelected
                        ? "bg-slate-100 font-semibold text-slate-900 dark:bg-white/10 dark:text-white"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]"
                    )}
                  >
                    {!opt.renderOption && (
                      <Check
                        className={cn(
                          "size-3.5 shrink-0 text-blue-600 dark:text-blue-400",
                          isSelected ? "opacity-100" : "opacity-0"
                        )}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      {opt.renderOption ?? <span className="block whitespace-normal break-words">{opt.label}</span>}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
