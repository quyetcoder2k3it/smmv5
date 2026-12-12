import * as React from "react"
import { MoreVertical, ArrowUp, Globe } from "lucide-react"
import { formatVnd } from "@/lib/types"
import type { PlatformStat } from "./social-stats"

interface HighlightsProps {
  totalAmount: number
  completedOrders: number
  processingOrders: number
  pendingOrders: number
  refundedOrders: number
  platformStats: PlatformStat[]
}

export function HighlightsCard({
  totalAmount = 0,
  completedOrders = 0,
  processingOrders = 0,
  pendingOrders = 0,
  refundedOrders = 0,
  platformStats = [],
}: Partial<HighlightsProps>) {
  const totalCount = Math.max(
    1,
    completedOrders + processingOrders + pendingOrders + refundedOrders
  )
  const completedPct = Math.round((completedOrders / totalCount) * 100)
  const runningPct = Math.round(((processingOrders + pendingOrders) / totalCount) * 100)
  const refundedPct = Math.max(0, 100 - completedPct - runningPct)

  const segments = [
    {
      label: `Hoàn thành (${completedOrders})`,
      color: "bg-emerald-500",
      dot: "bg-emerald-500",
      width: `${Math.max(completedPct, completedOrders > 0 ? 8 : 0)}%`,
    },
    {
      label: `Đang chạy (${processingOrders + pendingOrders})`,
      color: "bg-blue-500",
      dot: "bg-blue-500",
      width: `${Math.max(runningPct, processingOrders + pendingOrders > 0 ? 8 : 0)}%`,
    },
    {
      label: `Hủy/Hoàn (${refundedOrders})`,
      color: "bg-rose-500",
      dot: "bg-rose-500",
      width: `${Math.max(refundedPct, refundedOrders > 0 ? 8 : 0)}%`,
    },
  ]

  const topPlatforms = [...platformStats]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 3)

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200/80 bg-white shadow-2xs transition-colors dark:border-white/[0.08] dark:bg-[#15171c]">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-white/[0.08]">
        <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
          Tổng quan đơn hàng
        </h3>
        <MoreVertical className="size-4 text-slate-400" />
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
            Tổng chi tiêu dịch vụ SMM
          </div>

          <div className="mt-1.5 flex items-center gap-2.5">
            <span className="text-[28px] leading-none font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {formatVnd(totalAmount)}
            </span>
            <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
              {completedPct}% xong
            </span>
          </div>

          <div className="mt-5 flex h-2 w-full gap-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
            {segments.map((seg) => (
              <div
                key={seg.label}
                className={`h-full rounded-full ${seg.color}`}
                style={{ width: seg.width }}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] font-medium text-slate-600 dark:text-slate-400">
            {segments.map((seg) => (
              <div key={seg.label} className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${seg.dot}`} />
                <span>{seg.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-3.5 border-t border-slate-100 pt-5 dark:border-white/[0.08]">
          {topPlatforms.length === 0 ? (
            <div className="text-[12.5px] text-slate-400">Chưa có dữ liệu nền tảng.</div>
          ) : (
            topPlatforms.map((p) => {
              const share =
                totalAmount > 0 ? Math.round((p.totalSpent / totalAmount) * 100) : 0
              return (
                <div
                  key={p.slug}
                  className="flex items-center justify-between text-[13px]"
                >
                  <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400">
                    <Globe className="size-4 text-slate-400 dark:text-slate-500" />
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {p.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {formatVnd(p.totalSpent)}
                    </span>
                    <span className="inline-flex w-12 items-center justify-end gap-0.5 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <ArrowUp className="size-3.5" />
                      {share}%
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
