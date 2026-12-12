"use client"

import * as React from "react"
import Link from "next/link"
import { Spin } from "antd"
import Chart from "chart.js/auto"
import {
  Activity,
  BarChart3,
  Calendar,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Play,
  RefreshCw,
  ShoppingCart,
  Ticket as TicketIcon,
  TrendingUp,
  User as UserIcon,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { laravelApiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface AdminDashboardPayload {
  kpis: {
    total_users: number
    users_today: number
    users_week: number
    users_month: number
    total_user_balance: number
    total_deposits: number
    deposits_today: number
    deposits_week: number
    deposits_month: number
    deposits_pending: number
    total_orders: number
    orders_today: number
    orders_pending: number
    orders_processing: number
    orders_in_progress: number
    orders_completed: number
    orders_canceled: number
    total_revenue: number
    total_user_spending: number
    total_profit: number
    total_cashflow_deposit: number
    tickets_total: number
    tickets_open: number
    tickets_in_progress: number
    tickets_resolved: number
  }
  activity_logs: {
    total: number
    today: number
    week: number
    month: number
    by_type: { activity_type: string; count: number }[]
  }
  service_updates: {
    total: number
    today: number
    week: number
    month: number
  }
  charts: {
    labels: string[]
    deposits: number[]
    order_counts: number[]
  }
  recent_orders: {
    id: number
    order_code: string
    username: string
    charge: number
    status: string
    created_at: string
  }[]
  recent_users: {
    id: number
    name: string
    username: string
    email: string
    created_at: string
  }[]
  recent_tickets: {
    id: number
    ticket_number: string
    title: string
    username: string
    status: string
    status_label: string
    created_at: string
  }[]
}

function fmtNum(v: number): string {
  return Number(v || 0).toLocaleString("vi-VN")
}

function fmtVnd(v: number): string {
  return `${Number(v || 0).toLocaleString("vi-VN")} VND`
}

function fmtDate(iso?: string): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const p = (n: number) => String(n).padStart(2, "0")
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`
}

function SingleChart({
  type,
  labels,
  values,
  label,
  color,
  fillColor,
  isVnd,
}: {
  type: "line" | "bar"
  labels: string[]
  values: number[]
  label: string
  color: string
  fillColor: string
  isVnd?: boolean
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const chartRef = React.useRef<Chart | null>(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (chartRef.current) {
      chartRef.current.destroy()
      chartRef.current = null
    }
    chartRef.current = new Chart(canvas, {
      type,
      data: {
        labels,
        datasets: [
          {
            label,
            data: values,
            borderColor: color,
            backgroundColor: fillColor,
            fill: type === "line",
            tension: 0.35,
            borderWidth: 2,
            borderRadius: type === "bar" ? 6 : 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const v = Number(ctx.parsed.y || 0).toLocaleString("vi-VN")
                return isVnd ? `${label}: ${v} VND` : `${label}: ${v}`
              },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          y: {
            beginAtZero: true,
            grid: { color: "rgba(137, 150, 164, 0.16)" },
            ticks: {
              precision: 0,
              font: { size: 11 },
              callback: (v) => Number(v).toLocaleString("vi-VN"),
            },
          },
        },
      },
    })
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy()
        chartRef.current = null
      }
    }
  }, [type, labels, values, label, color, fillColor, isVnd])

  return (
    <div style={{ height: 280, width: "100%" }}>
      <canvas ref={canvasRef} />
    </div>
  )
}

function StatTile({
  label,
  value,
  icon: Icon,
  tone,
  valueClass,
  compact,
}: {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  tone: "primary" | "success" | "info" | "warning"
  valueClass?: string
  compact?: boolean
}) {
  const toneCls = {
    primary: "bg-[#E9F0FF] text-[#4680FF] dark:bg-[#4680FF]/20 dark:text-[#7EA6FF]",
    success: "bg-[#C0E5D9]/55 text-[#2CA87F] dark:bg-[#2CA87F]/20 dark:text-[#6BC2A5]",
    info: "bg-[#C5EFF3]/60 text-[#3EC9D6] dark:bg-[#3EC9D6]/20 dark:text-[#78D9E2]",
    warning: "bg-[#F7DCB3]/55 text-[#E58A00] dark:bg-[#E58A00]/20 dark:text-[#EDAD4D]",
  }[tone]

  return (
    <div
      className={cn(
        "flex items-center rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]",
        compact ? "gap-2.5 p-3.5" : "gap-3.5 p-4"
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl",
          compact ? "size-9" : "size-11",
          toneCls
        )}
      >
        <Icon className={compact ? "size-4.5" : "size-5"} />
      </div>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-medium text-[#5B6B79] dark:text-[#8996A4]", compact ? "text-[11.5px]" : "text-[12.5px]")}>
          {label}
        </p>
        <div
          className={cn(
            "mt-0.5 truncate font-mono leading-tight font-extrabold text-[#1D2630] dark:text-white",
            compact ? "text-[15px]" : "text-[17px]",
            valueClass
          )}
          title={value}
        >
          {value}
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [data, setData] = React.useState<AdminDashboardPayload | null>(null)
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/admin/dashboard")
      if (res.ok) {
        setData((await res.json()) as AdminDashboardPayload)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void load()
  }, [load])

  const k = data?.kpis

  return (
    <AdminLayout>
      {loading || !data || !k ? (
        <div className="flex min-h-[360px] items-center justify-center">
          <Spin size="large" />
        </div>
      ) : (
        <div className="space-y-5">
          {/* 1. USER STATISTICS (4 cards - 1:1 Laravel) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Tổng thành viên" value={fmtNum(k.total_users)} icon={Users} tone="primary" />
            <StatTile label="Đăng ký hôm nay" value={fmtNum(k.users_today)} icon={UserPlus} tone="success" />
            <StatTile label="Đăng ký tuần này" value={fmtNum(k.users_week)} icon={CalendarDays} tone="info" />
            <StatTile label="Đăng ký tháng này" value={fmtNum(k.users_month)} icon={CalendarRange} tone="warning" />
          </div>

          {/* 2. TOTAL USER BALANCE (Full-width card - 1:1 Laravel) */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-[#DBE0E5] bg-white p-5 shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
            <div>
              <p className="text-[13px] font-medium text-[#5B6B79] dark:text-[#8996A4]">
                Tổng số dư thành viên
              </p>
              <div className="mt-1 font-mono text-[24px] leading-tight font-extrabold text-[#4680FF]">
                {fmtVnd(k.total_user_balance)}
              </div>
            </div>
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E9F0FF] text-[#4680FF] dark:bg-[#4680FF]/20">
              <Wallet className="size-6" />
            </div>
          </div>

          {/* 3. DEPOSIT STATISTICS (4 cards - 1:1 Laravel) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Tổng nạp tiền" value={fmtVnd(k.total_deposits)} icon={Wallet} tone="primary" />
            <StatTile label="Nạp hôm nay" value={fmtVnd(k.deposits_today)} icon={Calendar} tone="success" />
            <StatTile label="Nạp tuần này" value={fmtVnd(k.deposits_week)} icon={CalendarDays} tone="info" />
            <StatTile label="Nạp tháng này" value={fmtVnd(k.deposits_month)} icon={CalendarRange} tone="warning" />
          </div>

          {/* 4. ORDER STATISTICS (6 cards - 1:1 Laravel) */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <StatTile compact label="Tổng đơn" value={fmtNum(k.total_orders)} icon={ShoppingCart} tone="primary" />
            <StatTile compact label="Hôm nay" value={fmtNum(k.orders_today)} icon={Calendar} tone="success" />
            <StatTile compact label="Đang chờ" value={fmtNum(k.orders_pending)} icon={Clock} tone="warning" />
            <StatTile compact label="Xử lý" value={fmtNum(k.orders_processing)} icon={RefreshCw} tone="info" />
            <StatTile compact label="Đang chạy" value={fmtNum(k.orders_in_progress)} icon={Play} tone="primary" />
            <StatTile compact label="Hoàn thành" value={fmtNum(k.orders_completed)} icon={CheckCircle2} tone="success" />
          </div>

          {/* 5. FINANCIAL STATISTICS (4 cards - 1:1 Laravel) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Tổng doanh thu" value={fmtVnd(k.total_revenue)} icon={DollarSign} tone="primary" />
            <StatTile label="Tổng chi tiêu" value={fmtVnd(k.total_user_spending)} icon={CreditCard} tone="success" />
            <StatTile
              label="Lợi nhuận"
              value={fmtVnd(k.total_profit)}
              icon={TrendingUp}
              tone="info"
              valueClass={k.total_profit >= 0 ? "text-[#2CA87F] dark:text-[#6BC2A5]" : "text-[#DC2626]"}
            />
            <StatTile label="Tổng nạp (Cashflow)" value={fmtVnd(k.total_cashflow_deposit)} icon={CreditCard} tone="warning" />
          </div>

          {/* 6. TICKET STATISTICS (4 cards - 1:1 Laravel) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Tổng tickets" value={fmtNum(k.tickets_total)} icon={TicketIcon} tone="primary" />
            <StatTile label="Đang mở" value={fmtNum(k.tickets_open)} icon={RefreshCw} tone="warning" />
            <StatTile label="Đang xử lý" value={fmtNum(k.tickets_in_progress)} icon={RefreshCw} tone="info" />
            <StatTile label="Đã giải quyết" value={fmtNum(k.tickets_resolved)} icon={CheckCircle2} tone="success" />
          </div>

          {/* 7. ACTIVITY LOG & SERVICE UPDATE STATISTICS (2 cards - 1:1 Laravel) */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
              <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-3.5 dark:border-[#3E4853]">
                <Activity className="size-4.5 text-[#4680FF]" />
                <h3 className="text-[14.5px] font-bold text-[#1D2630] dark:text-white">
                  Thống kê nhật ký hoạt động
                </h3>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { l: "Tổng nhật ký", v: data.activity_logs.total },
                    { l: "Hôm nay", v: data.activity_logs.today },
                    { l: "Tuần này", v: data.activity_logs.week },
                    { l: "Tháng này", v: data.activity_logs.month },
                  ].map((box) => (
                    <div
                      key={box.l}
                      className="rounded-xl bg-[#F8F9FA] p-3.5 dark:bg-[#131920]"
                    >
                      <div className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">{box.l}</div>
                      <div className="mt-1 font-mono text-[19px] font-extrabold text-[#1D2630] dark:text-white">
                        {fmtNum(box.v)}
                      </div>
                    </div>
                  ))}
                </div>
                {data.activity_logs.by_type.length > 0 && (
                  <div className="mt-4 border-t border-[#DBE0E5]/70 pt-3.5 dark:border-[#3E4853]">
                    <div className="mb-2 text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
                      Hoạt động theo loại:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {data.activity_logs.by_type.map((item) => (
                        <span
                          key={item.activity_type}
                          className="inline-flex rounded-md bg-[#E9F0FF] px-2.5 py-1 text-[11.5px] font-semibold text-[#4680FF] dark:bg-[#4680FF]/20 dark:text-[#7EA6FF]"
                        >
                          {item.activity_type}: {item.count}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
              <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-3.5 dark:border-[#3E4853]">
                <RefreshCw className="size-4.5 text-[#2CA87F]" />
                <h3 className="text-[14.5px] font-bold text-[#1D2630] dark:text-white">
                  Thống kê cập nhật dịch vụ
                </h3>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { l: "Tổng cập nhật", v: data.service_updates.total },
                    { l: "Hôm nay", v: data.service_updates.today },
                    { l: "Tuần này", v: data.service_updates.week },
                    { l: "Tháng này", v: data.service_updates.month },
                  ].map((box) => (
                    <div
                      key={box.l}
                      className="rounded-xl bg-[#F8F9FA] p-3.5 dark:bg-[#131920]"
                    >
                      <div className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">{box.l}</div>
                      <div className="mt-1 font-mono text-[19px] font-extrabold text-[#1D2630] dark:text-white">
                        {fmtNum(box.v)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 8. MONTHLY CHARTS (2 separate charts - 1:1 Laravel) */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
              <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-3.5 dark:border-[#3E4853]">
                <TrendingUp className="size-4.5 text-[#4680FF]" />
                <h3 className="text-[14.5px] font-bold text-[#1D2630] dark:text-white">
                  Thống kê nạp tiền theo tháng
                </h3>
              </div>
              <div className="p-5">
                <SingleChart
                  type="line"
                  labels={data.charts.labels}
                  values={data.charts.deposits}
                  label="Nạp tiền"
                  color="#4680FF"
                  fillColor="rgba(70, 128, 255, 0.14)"
                  isVnd
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
              <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-3.5 dark:border-[#3E4853]">
                <BarChart3 className="size-4.5 text-[#2CA87F]" />
                <h3 className="text-[14.5px] font-bold text-[#1D2630] dark:text-white">
                  Thống kê đơn hàng theo tháng
                </h3>
              </div>
              <div className="p-5">
                <SingleChart
                  type="bar"
                  labels={data.charts.labels}
                  values={data.charts.order_counts}
                  label="Số đơn hàng"
                  color="#2CA87F"
                  fillColor="rgba(44, 168, 127, 0.75)"
                />
              </div>
            </div>
          </div>

          {/* 9. RECENT DATA (3 columns: Đơn hàng gần đây | Thành viên mới | Tickets gần đây - 1:1 Laravel) */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {/* Recent Orders */}
            <div className="overflow-hidden rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
              <div className="flex items-center justify-between border-b border-[#DBE0E5]/70 px-5 py-3.5 dark:border-[#3E4853]">
                <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[#1D2630] dark:text-white">
                  <ShoppingCart className="size-4 text-[#4680FF]" />
                  Đơn hàng gần đây
                </h3>
                <Link href="/admin/orders" className="text-[12px] font-semibold text-[#4680FF] hover:underline">
                  Tất cả
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-[#F8F9FA] text-[11.5px] text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                    <tr>
                      <th className="px-4 py-2.5">ID</th>
                      <th className="px-4 py-2.5">Khách hàng</th>
                      <th className="px-4 py-2.5 text-right">Giá</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                    {data.recent_orders.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-[#5B6B79]">
                          Chưa có đơn hàng
                        </td>
                      </tr>
                    ) : (
                      data.recent_orders.map((o) => (
                        <tr key={o.id} className="hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02]">
                          <td className="px-4 py-2.5">
                            <span className="inline-flex rounded bg-[#E9F0FF] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#4680FF] dark:bg-[#4680FF]/20">
                              #{o.order_code}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-[#4680FF]">
                            {o.username}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-bold text-[#1D2630] dark:text-white">
                            {fmtVnd(o.charge)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Users */}
            <div className="overflow-hidden rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
              <div className="flex items-center justify-between border-b border-[#DBE0E5]/70 px-5 py-3.5 dark:border-[#3E4853]">
                <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[#1D2630] dark:text-white">
                  <Users className="size-4 text-[#2CA87F]" />
                  Thành viên mới
                </h3>
                <Link href="/admin/users" className="text-[12px] font-semibold text-[#4680FF] hover:underline">
                  Tất cả
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-[#F8F9FA] text-[11.5px] text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                    <tr>
                      <th className="px-4 py-2.5">Tên</th>
                      <th className="px-4 py-2.5">Email</th>
                      <th className="px-4 py-2.5 text-right">Ngày ĐK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                    {data.recent_users.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-[#5B6B79]">
                          Chưa có thành viên mới
                        </td>
                      </tr>
                    ) : (
                      data.recent_users.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02]">
                          <td className="px-4 py-2.5">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#4680FF]">
                              <UserIcon className="size-3.5 shrink-0" />
                              <span className="max-w-[100px] truncate">{u.name}</span>
                            </span>
                          </td>
                          <td className="max-w-[130px] truncate px-4 py-2.5 text-[#5B6B79] dark:text-[#8996A4]">
                            {u.email}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-[11.5px] text-[#5B6B79]">
                            {fmtDate(u.created_at)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Tickets */}
            <div className="overflow-hidden rounded-2xl border border-dashed border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
              <div className="flex items-center justify-between border-b border-[#DBE0E5]/70 px-5 py-3.5 dark:border-[#3E4853]">
                <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[#1D2630] dark:text-white">
                  <TicketIcon className="size-4 text-[#E58A00]" />
                  Tickets gần đây
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-[#F8F9FA] text-[11.5px] text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                    <tr>
                      <th className="px-4 py-2.5">Mã</th>
                      <th className="px-4 py-2.5">Tiêu đề</th>
                      <th className="px-4 py-2.5 text-right">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                    {data.recent_tickets.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-[#5B6B79]">
                          Chưa có ticket nào
                        </td>
                      </tr>
                    ) : (
                      data.recent_tickets.map((t) => (
                        <tr key={t.id} className="hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02]">
                          <td className="px-4 py-2.5 font-mono text-[11.5px] font-bold text-[#4680FF]">
                            {t.ticket_number}
                          </td>
                          <td className="max-w-[140px] truncate px-4 py-2.5 font-medium text-[#1D2630] dark:text-white">
                            {t.title}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <span className="inline-flex rounded bg-[#E9F0FF] px-2 py-0.5 text-[11px] font-semibold text-[#4680FF] dark:bg-[#4680FF]/20">
                              {t.status_label || t.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
