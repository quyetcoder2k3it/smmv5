"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Inbox } from "lucide-react"
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Filler,
  Tooltip,
  Legend,
} from "chart.js"
import { useTheme } from "@/components/theme-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import type { Chart6MonthPoint, RecentOrderStat } from "@/lib/dashboard-data"
import { formatDateTime, formatVnd } from "@/lib/types"

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Filler,
  Tooltip,
  Legend
)

interface StatisticsSectionProps {
  chart6Months: Chart6MonthPoint[]
  recentOrders: RecentOrderStat[]
}

function statusPillClasses(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
    case "processing":
    case "in_progress":
    case "in progress":
    case "running":
      return "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
    case "pending":
      return "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
    case "cancelled":
    case "canceled":
      return "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
    default:
      return "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
  }
}

export function StatisticsSection({
  chart6Months,
  recentOrders,
}: StatisticsSectionProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const chartInstanceRef = React.useRef<Chart | null>(null)
  const { resolvedTheme } = useTheme()
  const { isVi, pick } = useI18n()

  const pointsData: Chart6MonthPoint[] = React.useMemo(() => {
    if (chart6Months && chart6Months.length > 0) return chart6Months
    const now = new Date()
    const fallback: Chart6MonthPoint[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const label = d.toLocaleDateString("en-US", { month: "short", year: "numeric" })
      fallback.push({
        month: `T${d.getMonth() + 1}/${d.getFullYear()}`,
        label,
        deposits: 0,
        orders: 0,
      })
    }
    return fallback
  }, [chart6Months])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy()
      chartInstanceRef.current = null
    }

    const isDark = resolvedTheme === "dark"
    const gridColor = isDark ? "rgba(255,255,255,0.07)" : "rgba(148,163,184,0.16)"
    const tickColor = isDark ? "#94a3b8" : "#64748b"
    const legendColor = isDark ? "#e2e8f0" : "#334155"

    const gradient = ctx.createLinearGradient(0, 0, 0, 280)
    gradient.addColorStop(0, "rgba(34, 197, 94, 0.22)")
    gradient.addColorStop(1, "rgba(34, 197, 94, 0.01)")

    const labels = pointsData.map((p) => p.label || p.month)
    const depositValues = pointsData.map((p) => Number(p.deposits || 0))
    const orderValues = pointsData.map((p) => Number(p.orders || 0))

    chartInstanceRef.current = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: pick("Deposits", "Tiền nạp"),
            data: depositValues,
            yAxisID: "y",
            borderColor: "#22c55e",
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            borderWidth: 2.5,
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: "#22c55e",
            pointBorderColor: isDark ? "#15171c" : "#ffffff",
            pointBorderWidth: 2,
          },
          {
            label: pick("Orders", "Số đơn hàng"),
            data: orderValues,
            yAxisID: "y1",
            borderColor: "#f59e0b",
            backgroundColor: "transparent",
            fill: false,
            tension: 0.4,
            borderWidth: 2.5,
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: "#f59e0b",
            pointBorderColor: isDark ? "#15171c" : "#ffffff",
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: {
          legend: {
            display: true,
            position: "top",
            align: "end",
            labels: {
              usePointStyle: true,
              pointStyle: "circle",
              boxWidth: 8,
              boxHeight: 8,
              padding: 16,
              color: legendColor,
              font: {
                size: 12.5,
                weight: 600,
              },
            },
          },
          tooltip: {
            backgroundColor: isDark ? "rgba(15, 23, 42, 0.95)" : "rgba(51, 65, 85, 0.95)",
            titleColor: "#ffffff",
            bodyColor: "#f1f5f9",
            padding: 10,
            cornerRadius: 8,
            displayColors: true,
            callbacks: {
              label: (item) => {
                const raw = Number(item.raw || 0)
                if (item.dataset.yAxisID === "y") {
                  return ` ${pick("Deposits", "Tiền nạp")}: ${formatVnd(raw)}`
                }
                return ` ${pick("Orders", "Số đơn hàng")}: ${raw.toLocaleString(isVi ? "vi-VN" : "en-US")} ${pick("orders", "đơn")}`
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            border: {
              display: false,
            },
            ticks: {
              color: tickColor,
              font: { size: 11.5 },
            },
          },
          y: {
            type: "linear",
            display: true,
            position: "left",
            beginAtZero: true,
            border: {
              display: false,
            },
            grid: {
              color: gridColor,
            },
            ticks: {
              color: tickColor,
              font: { size: 11 },
              maxTicksLimit: 5,
              callback: (v) => `${Number(v).toLocaleString("vi-VN")} VND`,
            },
          },
          y1: {
            type: "linear",
            display: true,
            position: "right",
            beginAtZero: true,
            suggestedMax: Math.max(1, ...orderValues),
            border: {
              display: false,
            },
            grid: {
              drawOnChartArea: false,
            },
            ticks: {
              color: tickColor,
              font: { size: 11 },
              maxTicksLimit: 5,
              callback: (v) => `${v} ${pick("orders", "đơn")}`,
            },
          },
        },
      },
    })

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
        chartInstanceRef.current = null
      }
    }
  }, [pointsData, resolvedTheme, isVi, pick])

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* LEFT (8 cols) */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c] lg:col-span-8">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.07]">
          <h2 className="text-[14.5px] font-bold text-slate-900 dark:text-slate-100">
            {pick("Statistics Chart", "Biểu đồ thống kê")}
          </h2>
          <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11.5px] font-semibold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            {pick("Last 6 months", "6 tháng gần nhất")}
          </span>
        </div>

        <div className="flex-1 p-5">
          <div className="relative h-[300px] w-full">
            <canvas ref={canvasRef} />
          </div>
        </div>
      </div>

      {/* RIGHT (4 cols) */}
      <div className="flex flex-col gap-4 lg:col-span-4">
        {/* Card 1: Blue Gradient CTA */}
        <div
          className="relative overflow-hidden rounded-2xl p-5 text-white shadow-sm"
          style={{
            background: "linear-gradient(135deg, #2563eb 0%, #3b82f6 55%, #4f46e5 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -bottom-10 size-32 rounded-full bg-white/10"
          />
          <div className="relative z-10">
            <div className="text-[11px] font-bold tracking-wider text-white/80 uppercase">
              {pick("SERVICES", "DỊCH VỤ")}
            </div>
            <h3 className="mt-1 text-[17px] font-bold text-white">
              {pick("Place a new order", "Tạo đơn hàng ngay")}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/85">
              {pick(
                "Pick the right service and track live delivery progress right here.",
                "Chọn dịch vụ phù hợp và theo dõi tiến độ thực hiện ngay trên trang này."
              )}
            </p>
            <Link
              href="/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-[13px] font-bold text-blue-600 shadow-xs transition hover:bg-blue-50"
            >
              {pick("Order now", "Đặt dịch vụ")}
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: Recent Orders */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.07]">
            <h3 className="text-[14.5px] font-bold text-slate-900 dark:text-slate-100">
              {pick("Recent Orders", "Đơn gần đây")}
            </h3>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              {pick("View all", "Xem tất cả")}
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="flex flex-1 flex-col justify-center p-4">
            {recentOrders && recentOrders.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[12px] font-bold text-slate-800 dark:text-slate-100">
                          {ord.order_code}
                        </span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${statusPillClasses(ord.status)}`}
                        >
                          {ord.status_label}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[12.5px] text-slate-600 dark:text-slate-300">
                        {ord.service_name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateTime(ord.created_at)}
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-[13px] font-bold text-blue-600 dark:text-blue-400">
                      {formatVnd(ord.charge)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="mb-2.5 flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
                  <Inbox className="size-5" />
                </div>
                <p className="text-[13px] text-slate-500 dark:text-slate-400">
                  {pick("No orders yet", "Chưa có đơn hàng nào")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
