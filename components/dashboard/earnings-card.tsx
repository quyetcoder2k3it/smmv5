"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatVnd } from "@/lib/types"

export interface MonthlyPoint {
  month: string
  orders: number
  deposits: number
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  const tension = 0.22

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2

    const cp1x = p1.x + (p2.x - p0.x) * tension
    const cp1y = p1.y + (p2.y - p0.y) * tension
    const cp2x = p2.x - (p3.x - p1.x) * tension
    const cp2y = p2.y - (p3.y - p1.y) * tension

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }

  return d
}

export function EarningsCard({ data = [] }: { data?: MonthlyPoint[] }) {
  const [depositsOnly, setDepositsOnly] = React.useState(false)
  const [period, setPeriod] = React.useState<"12m" | "6m" | "3m">("12m")
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null)

  const baseData: MonthlyPoint[] =
    data.length > 0
      ? data
      : ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"].map(
          (m) => ({ month: m, orders: 0, deposits: 0 })
        )

  const visibleData = React.useMemo(() => {
    if (period === "6m") return baseData.slice(6)
    if (period === "3m") return baseData.slice(9)
    return baseData
  }, [baseData, period])

  const maxVal = Math.max(
    100000,
    ...visibleData.map((d) => (depositsOnly ? d.deposits : d.orders))
  )
  // Round maxVal up cleanly
  const yMax = Math.ceil(maxVal / 100000) * 100000
  const yTicks = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(yMax * ratio))

  const width = 680
  const height = 240
  const padLeft = 58
  const padRight = 18
  const padTop = 18
  const padBottom = 34

  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const points = visibleData.map((d, i) => {
    const val = depositsOnly ? d.deposits : d.orders
    const x =
      padLeft +
      (visibleData.length > 1 ? (i / (visibleData.length - 1)) * plotW : plotW / 2)
    const y = padTop + plotH - (val / yMax) * plotH
    return { x, y, val, month: d.month }
  })

  const linePath = buildSmoothPath(points)
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} L ${points[0].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} Z`
      : ""

  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200/80 bg-white shadow-2xs transition-colors dark:border-white/[0.08] dark:bg-[#15171c]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-white/[0.08]">
        <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
          Thống kê dòng tiền theo tháng
        </h3>

        <div className="flex items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-slate-600 select-none dark:text-slate-300">
            <button
              type="button"
              role="switch"
              aria-checked={depositsOnly}
              onClick={() => setDepositsOnly((prev) => !prev)}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                depositsOnly ? "bg-blue-600" : "bg-slate-200 dark:bg-white/15"
              )}
            >
              <span
                className={cn(
                  "inline-block size-3.5 transform rounded-full bg-white shadow-xs transition-transform",
                  depositsOnly ? "translate-x-[18px]" : "translate-x-[3px]"
                )}
              />
            </button>
            <span>{depositsOnly ? "Tiền nạp" : "Chi tiêu đơn"}</span>
          </label>

          <div className="relative">
            <select
              aria-label="Chọn khoảng thời gian"
              value={period}
              onChange={(e) => setPeriod(e.target.value as "12m" | "6m" | "3m")}
              className="h-8 appearance-none rounded-lg border border-slate-200 bg-white pr-8 pl-3 text-[12.5px] font-medium text-slate-700 shadow-2xs outline-none transition-colors hover:border-slate-300 focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-200 dark:hover:border-white/20"
            >
              <option value="12m">12 tháng</option>
              <option value="6m">6 tháng cuối</option>
              <option value="3m">3 tháng cuối</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 items-center px-4 pt-5 pb-4 sm:px-6">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full overflow-visible"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="earningsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = padTop + plotH - (tick / yMax) * plotH
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-white/10"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10.5px] dark:fill-slate-500"
                >
                  {tick >= 1_000_000
                    ? `${(tick / 1_000_000).toFixed(1)}M`
                    : `${Math.round(tick / 1000)}K`}
                </text>
              </g>
            )
          })}

          <path d={areaPath} fill="url(#earningsAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {hoveredPoint && (
            <line
              x1={hoveredPoint.x}
              y1={padTop}
              x2={hoveredPoint.x}
              y2={padTop + plotH}
              stroke="#93c5fd"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          )}

          {points.map((pt, idx) => {
            const isHovered = hoveredIdx === idx
            return (
              <g key={pt.month}>
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className={cn(
                    "text-[11px] transition-colors",
                    isHovered
                      ? "fill-slate-800 font-semibold dark:fill-slate-100"
                      : "fill-slate-400 dark:fill-slate-500"
                  )}
                >
                  {pt.month}
                </text>

                {isHovered && (
                  <>
                    <circle cx={pt.x} cy={pt.y} r={7} fill="#3b82f6" fillOpacity={0.18} />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={4}
                      fill="#ffffff"
                      stroke="#3b82f6"
                      strokeWidth={2.5}
                    />
                  </>
                )}

                <rect
                  x={pt.x - plotW / (points.length * 2)}
                  y={padTop}
                  width={plotW / points.length}
                  height={plotH + padBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                />
              </g>
            )
          })}

          {hoveredPoint && (
            <g
              transform={`translate(${Math.min(
                Math.max(hoveredPoint.x - 54, padLeft),
                width - padRight - 108
              )}, ${Math.max(hoveredPoint.y - 46, 0)})`}
            >
              <rect width="108" height="36" rx="6" fill="#0f172a" fillOpacity="0.92" />
              <text x="54" y="14" textAnchor="middle" className="fill-slate-300 text-[9.5px]">
                {hoveredPoint.month} ({depositsOnly ? "Nạp" : "Đơn"})
              </text>
              <text
                x="54"
                y="28"
                textAnchor="middle"
                className="fill-white text-[11px] font-semibold"
              >
                {formatVnd(hoveredPoint.val)}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  )
}
