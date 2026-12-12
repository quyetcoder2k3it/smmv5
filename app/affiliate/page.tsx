"use client"

import * as React from "react"
import { Spin } from "antd"
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  DollarSign,
  Download,
  FileText,
  Hash,
  History,
  Info,
  MousePointerClick,
  Percent,
  RefreshCw,
  Search,
  Share2,
  Trophy,
  User as UserIcon,
  UserPlus,
  Users,
  UserX,
  Wallet,
  XCircle,
  Zap,
} from "lucide-react"
import Chart from "chart.js/auto"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { laravelApiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface AffiliateConfigData {
  first_deposit_commission_percent: number
  deposit_commission_percent: number
  first_deposit_max: number
  min_withdraw_amount: number
  withdraw_methods: string[]
  note: string
}

interface AffiliateStats {
  commissionPercent: number
  clicks: number
  referralsCount: number
  affiliateBalance: number
  totalWithdrawn: number
  totalEarned: number
}

interface ReferralRow {
  id: number
  username: string
  name: string
  email: string
  total_commission: number
  commission_count: number
  created_at: string
}

interface CommissionRow {
  id: number
  referred_user_id: number
  referred_username: string
  referred_name: string
  amount: number
  note: string
  created_at: string
}

interface WithdrawalRow {
  id: number
  transaction_id: string
  type: "balance" | "bank" | string
  amount: number
  bank_name?: string | null
  account_number?: string | null
  account_name?: string | null
  status: string
  status_text: string
  note?: string | null
  created_at: string
}

interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

interface ChartPointCount {
  month: string
  count: number
}

interface ChartPointAmount {
  month: string
  amount: number
}

type TabKey = "overview" | "referrals" | "commissions" | "withdraw"

function formatPct(v: number): string {
  const num = Number(v || 0)
  return Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, "")
}

function formatDateOnly(iso?: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

function formatDateTimeShort(iso?: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function getWithdrawalStatusCls(status: string): string {
  switch (status) {
    case "completed":
    case "approved":
      return "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
    case "rejected":
      return "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300"
    case "pending":
      return "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300"
    default:
      return "bg-slate-500/12 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300"
  }
}

function MonthlyChartCanvas({
  labels,
  values,
  label,
  color,
  fillColor,
  isCurrency,
}: {
  labels: string[]
  values: number[]
  label: string
  color: string
  fillColor: string
  isCurrency?: boolean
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
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label,
            data: values,
            borderColor: color,
            backgroundColor: fillColor,
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointRadius: 3.5,
            pointHoverRadius: 5,
            pointBackgroundColor: color,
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
                const val = Number(ctx.parsed.y || 0)
                return isCurrency
                  ? `${label}: ${val.toLocaleString("vi-VN")} VND`
                  : `${label}: ${val.toLocaleString("vi-VN")}`
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: "rgba(148,163,184,0.16)" },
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
  }, [labels, values, label, color, fillColor, isCurrency])

  return (
    <div style={{ height: 260, width: "100%" }}>
      <canvas ref={canvasRef} />
    </div>
  )
}

export default function AffiliatePage() {
  const messageApi = useNotify()
  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi
  const { formatPrice } = useCurrency()

  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [activeTab, setActiveTab] = React.useState<TabKey>("overview")
  const [copiedKey, setCopiedKey] = React.useState<"code" | "link" | null>(null)
  const [origin, setOrigin] = React.useState("")

  const [referralCode, setReferralCode] = React.useState("")
  const [config, setConfig] = React.useState<AffiliateConfigData>({
    first_deposit_commission_percent: 0,
    deposit_commission_percent: 0,
    first_deposit_max: 0,
    min_withdraw_amount: 50000,
    withdraw_methods: [],
    note: "",
  })
  const [stats, setStats] = React.useState<AffiliateStats>({
    commissionPercent: 0,
    clicks: 0,
    referralsCount: 0,
    affiliateBalance: 0,
    totalWithdrawn: 0,
    totalEarned: 0,
  })
  const [referrals, setReferrals] = React.useState<ReferralRow[]>([])
  const [commissions, setCommissions] = React.useState<CommissionRow[]>([])
  const [commissionsPagination, setCommissionsPagination] = React.useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  })
  const [withdrawals, setWithdrawals] = React.useState<WithdrawalRow[]>([])
  const [withdrawalsPagination, setWithdrawalsPagination] = React.useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  })
  const [referralsChart, setReferralsChart] = React.useState<ChartPointCount[]>([])
  const [commissionsChart, setCommissionsChart] = React.useState<ChartPointAmount[]>([])

  // Commission filters
  const [perPageInput, setPerPageInput] = React.useState("20")
  const [memberInput, setMemberInput] = React.useState("")
  const [queryState, setQueryState] = React.useState({
    perPage: 20,
    member: "",
    page: 1,
    withdrawPage: 1,
  })

  // Withdraw form
  const [withdrawType, setWithdrawType] = React.useState<"1" | "2">("1")
  const [withdrawAmount, setWithdrawAmount] = React.useState("")
  const [bankName, setBankName] = React.useState("")
  const [accountNumber, setAccountNumber] = React.useState("")
  const [accountName, setAccountName] = React.useState("")
  const [withdrawNote, setWithdrawNote] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin)
    }
  }, [])

  const loadData = React.useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams({
        per_page: String(queryState.perPage),
        page: String(queryState.page),
        withdraw_page: String(queryState.withdrawPage),
      })
      if (queryState.member.trim()) {
        qs.set("member", queryState.member.trim())
      }

      const res = await laravelApiFetch(`/affiliate?${qs.toString()}`)
      const d = (await res.json()) as {
        referralCode?: string
        config?: AffiliateConfigData
        stats?: AffiliateStats
        referrals?: ReferralRow[]
        commissions?: CommissionRow[]
        commissionsPagination?: PaginationMeta
        withdrawals?: WithdrawalRow[]
        withdrawalsPagination?: PaginationMeta
        charts?: {
          referrals?: ChartPointCount[]
          commissions?: ChartPointAmount[]
        }
        error?: string
      }

      if (!res.ok || d.error) {
        setError(d.error || "Không thể tải dữ liệu tiếp thị liên kết.")
      } else {
        setError("")
        if (d.referralCode) setReferralCode(d.referralCode)
        if (d.config) setConfig(d.config)
        if (d.stats) setStats(d.stats)
        setReferrals(d.referrals || [])
        setCommissions(d.commissions || [])
        if (d.commissionsPagination) setCommissionsPagination(d.commissionsPagination)
        setWithdrawals(d.withdrawals || [])
        if (d.withdrawalsPagination) setWithdrawalsPagination(d.withdrawalsPagination)
        setReferralsChart(d.charts?.referrals || [])
        setCommissionsChart(d.charts?.commissions || [])
      }
    } catch {
      setError("Không thể kết nối máy chủ.")
    } finally {
      setLoading(false)
    }
  }, [queryState])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  const referralLink = origin && referralCode ? `${origin}/register?ref=${referralCode}` : ""

  function handleCopy(text: string, key: "code" | "link") {
    if (!text) return
    navigator.clipboard.writeText(text).then(
      () => {
        setCopiedKey(key)
        messageApi.success(key === "code" ? "Đã sao chép mã giới thiệu!" : "Đã sao chép link giới thiệu!")
        window.setTimeout(() => setCopiedKey(null), 1800)
      },
      () => messageApi.warning("Không thể sao chép.")
    )
  }

  function handleCommissionFilterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setQueryState((prev) => ({
      ...prev,
      perPage: Number(perPageInput) || 20,
      member: memberInput.trim(),
      page: 1,
    }))
  }

  function handleResetCommissionFilter() {
    setPerPageInput("20")
    setMemberInput("")
    setQueryState((prev) => ({
      ...prev,
      perPage: 20,
      member: "",
      page: 1,
    }))
  }

  async function handleWithdrawSubmit(e: React.FormEvent) {
    e.preventDefault()
    const amountNum = Number(withdrawAmount || 0)
    if (!Number.isFinite(amountNum) || amountNum < config.min_withdraw_amount) {
      messageApi.warning(
        `Số tiền rút tối thiểu là ${config.min_withdraw_amount.toLocaleString("vi-VN")} VND`
      )
      return
    }
    if (amountNum > stats.affiliateBalance) {
      messageApi.error("Số dư hoa hồng không đủ!")
      return
    }
    if (withdrawType === "2") {
      if (config.withdraw_methods.length === 0) {
        messageApi.error("Chức năng rút tiền về ngân hàng chưa được cấu hình!")
        return
      }
      if (!bankName) {
        messageApi.warning("Vui lòng chọn ngân hàng")
        return
      }
      if (!accountNumber.trim()) {
        messageApi.warning("Vui lòng nhập số tài khoản")
        return
      }
      if (!accountName.trim()) {
        messageApi.warning("Vui lòng nhập tên chủ tài khoản")
        return
      }
    }

    setSubmitting(true)
    try {
      const res = await laravelApiFetch("/affiliate", {
        method: "POST",
        body: JSON.stringify({
          type: withdrawType,
          amount: Math.floor(amountNum),
          bank_name: withdrawType === "2" ? bankName : null,
          account_number: withdrawType === "2" ? accountNumber.trim() : null,
          account_name: withdrawType === "2" ? accountName.trim() : null,
          note: withdrawNote.trim() || null,
        }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Không thể gửi yêu cầu rút tiền.")
        return
      }
      messageApi.success(d.message || "Yêu cầu rút tiền đã được gửi thành công!")
      setWithdrawAmount("")
      setAccountNumber("")
      setAccountName("")
      setWithdrawNote("")
      await loadData()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSubmitting(false)
    }
  }

  const statCards = [
    {
      label: "% Thưởng",
      value: `${formatPct(stats.commissionPercent)}%`,
      accent: "#4680ff",
      iconBg: "bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
      icon: Percent,
    },
    {
      label: "Lượt click",
      value: stats.clicks.toLocaleString("vi-VN"),
      accent: "#0dcaf0",
      iconBg: "bg-cyan-500/12 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400",
      icon: MousePointerClick,
    },
    {
      label: "Đã giới thiệu",
      value: stats.referralsCount.toLocaleString("vi-VN"),
      accent: "#8b5cf6",
      iconBg: "bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
      icon: UserPlus,
    },
    {
      label: "Số dư hoa hồng",
      value: formatPrice(stats.affiliateBalance),
      accent: "#f59e0b",
      iconBg: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
      icon: Wallet,
      compact: true,
    },
    {
      label: "Đã rút",
      value: formatPrice(stats.totalWithdrawn),
      accent: "#10b981",
      iconBg: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
      icon: Download,
      compact: true,
    },
    {
      label: "Tổng thưởng",
      value: formatPrice(stats.totalEarned),
      accent: "#ef4444",
      iconBg: "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400",
      icon: Trophy,
      compact: true,
    },
  ]

  return (
    <AppLayout>
      <div className="space-y-5">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        {/* HERO CARD (Clean SaaS card matching dashboard theme) */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Program Info */}
            <div className="flex flex-col justify-center p-5 sm:p-6 lg:col-span-6">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-200">
                  <Share2 className="size-4.5" />
                </div>
                <div>
                  <h1 className="text-[17px] leading-tight font-bold text-slate-900 dark:text-white">
                    Chương trình tiếp thị liên kết
                  </h1>
                  <p className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                    Chia sẻ link — nhận hoa hồng tự động mỗi khi bạn bè nạp tiền
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[12.5px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  <Zap className="size-3.5 text-blue-600 dark:text-blue-400" />
                  Nạp đầu{" "}
                  <strong className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatPct(config.first_deposit_commission_percent)}%
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[12.5px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  <RefreshCw className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  Nạp tiếp{" "}
                  <strong className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatPct(config.deposit_commission_percent)}%
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[12.5px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  <DollarSign className="size-3.5 text-amber-600 dark:text-amber-400" />
                  Tối đa{" "}
                  <strong className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatPrice(config.first_deposit_max)}
                  </strong>
                </span>
              </div>

              {config.note && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                  <Info className="mt-0.5 size-4 shrink-0 text-slate-400" />
                  <span>{config.note}</span>
                </div>
              )}
            </div>

            {/* Right: Referral Code & Link */}
            <div className="flex flex-col justify-center border-t border-slate-100 bg-slate-50/50 p-5 sm:p-6 lg:col-span-6 lg:border-t-0 lg:border-l dark:border-white/[0.06] dark:bg-white/[0.015]">
              <div className="mb-1.5 text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                Mã giới thiệu của bạn
              </div>
              <div className="mb-3.5 flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0e1015]">
                <input
                  type="text"
                  readOnly
                  value={referralCode}
                  className="h-10 min-w-0 flex-1 bg-transparent px-3.5 font-mono text-[13px] font-bold text-slate-900 focus:outline-none dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(referralCode, "code")}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 border-l border-slate-200 bg-slate-50 px-3.5 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {copiedKey === "code" ? (
                    <Check className="size-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  Copy
                </button>
              </div>

              <div className="mb-1.5 text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                Link giới thiệu
              </div>
              <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0e1015]">
                <input
                  type="text"
                  readOnly
                  value={referralLink}
                  className="h-10 min-w-0 flex-1 bg-transparent px-3.5 font-mono text-[12.5px] text-slate-700 focus:outline-none dark:text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(referralLink, "link")}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 border-l border-slate-200 bg-blue-600 px-3.5 text-[12.5px] font-semibold text-white transition hover:bg-blue-700 dark:border-white/10"
                >
                  {copiedKey === "link" ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  Copy
                </button>
              </div>

              <p className="mt-2.5 text-[12px] text-slate-500 dark:text-slate-400">
                Chia sẻ link này lên mạng xã hội để tăng thu nhập.
              </p>
            </div>
          </div>
        </div>

        {/* 6 STAT CARDS (1:1 Laravel) */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {statCards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]"
              >
                <div
                  style={{ background: card.accent, height: 3 }}
                  className="absolute inset-x-0 top-0"
                />
                <div
                  className={cn(
                    "mb-3 flex size-9 items-center justify-center rounded-xl",
                    card.iconBg
                  )}
                >
                  <Icon className="size-4.5" />
                </div>
                <div
                  className={cn(
                    "truncate font-mono leading-tight font-extrabold text-slate-900 dark:text-white",
                    card.compact ? "text-[16px]" : "text-[20px]"
                  )}
                  title={card.value}
                >
                  {card.value}
                </div>
                <div className="mt-1 text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </div>
              </div>
            )
          })}
        </div>

        {/* TAB NAV (4 tabs: Thống kê, Người giới thiệu, Lịch sử hoa hồng, Rút tiền) */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
          {(
            [
              { key: "overview", label: "Thống kê", icon: BarChart3 },
              { key: "referrals", label: "Người giới thiệu", icon: Users },
              { key: "commissions", label: "Lịch sử hoa hồng", icon: DollarSign },
              { key: "withdraw", label: "Rút tiền", icon: Wallet },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-semibold transition",
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#14161b]">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {/* TAB 1: THỐNG KÊ (2 Monthly Charts) */}
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                  <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                    <Users className="size-4.5 text-blue-600 dark:text-blue-400" />
                    <h2 className="text-[14.5px] font-bold text-slate-900 dark:text-white">
                      Người giới thiệu theo tháng
                    </h2>
                  </div>
                  <div className="p-5">
                    <MonthlyChartCanvas
                      labels={referralsChart.map((x) => x.month)}
                      values={referralsChart.map((x) => x.count)}
                      label="Người giới thiệu"
                      color="#2563eb"
                      fillColor="rgba(37, 99, 235, 0.14)"
                    />
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                  <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                    <DollarSign className="size-4.5 text-emerald-600 dark:text-emerald-400" />
                    <h2 className="text-[14.5px] font-bold text-slate-900 dark:text-white">
                      Hoa hồng theo tháng
                    </h2>
                  </div>
                  <div className="p-5">
                    <MonthlyChartCanvas
                      labels={commissionsChart.map((x) => x.month)}
                      values={commissionsChart.map((x) => x.amount)}
                      label="Hoa hồng"
                      color="#10b981"
                      fillColor="rgba(16, 185, 129, 0.14)"
                      isCurrency
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: NGƯỜI GIỚI THIỆU */}
            {activeTab === "referrals" && (
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                  <h2 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
                    <Users className="size-4.5 text-blue-600 dark:text-blue-400" />
                    Người dùng đã giới thiệu
                  </h2>
                  <span className="inline-flex rounded-full bg-blue-500/12 px-3 py-0.5 text-[12px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                    {referrals.length} người
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-[13px]">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[12px] font-semibold text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400">
                      <tr>
                        <th className="w-16 px-4 py-3 text-center">#</th>
                        <th className="px-4 py-3">Người dùng</th>
                        <th className="px-4 py-3 text-right">Hoa hồng nhận</th>
                        <th className="px-4 py-3 text-center">Số lần</th>
                        <th className="px-4 py-3 text-right">Tham gia</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {referrals.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-14 text-center">
                            <div className="flex flex-col items-center text-slate-400">
                              <UserX className="mb-2 size-10 opacity-50" />
                              <p className="text-[13.5px] font-medium">
                                Chưa có người dùng nào được giới thiệu
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        referrals.map((r) => (
                          <tr
                            key={r.id}
                            className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                          >
                            <td className="px-4 py-3 text-center">
                              <span className="inline-flex rounded-md bg-blue-500/12 px-2 py-0.5 font-mono text-[11.5px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                                #{r.id}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {r.username}
                              </div>
                              {r.email && (
                                <div className="text-[12px] text-slate-500 dark:text-slate-400">
                                  {r.email}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {formatPrice(r.total_commission)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-flex rounded-md bg-sky-500/12 px-2 py-0.5 font-mono text-[12px] font-bold text-sky-600 dark:bg-sky-500/20 dark:text-sky-300">
                                {r.commission_count}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-[12px] text-slate-500 dark:text-slate-400">
                              {formatDateOnly(r.created_at)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: LỊCH SỬ HOA HỒNG */}
            {activeTab === "commissions" && (
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                  <h2 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
                    <DollarSign className="size-4.5 text-amber-500" />
                    Lịch sử hoa hồng
                  </h2>
                </div>

                {/* Search Bar */}
                <form
                  onSubmit={handleCommissionFilterSubmit}
                  className="grid grid-cols-1 gap-2.5 border-b border-slate-100 bg-slate-50/50 p-4 sm:grid-cols-12 dark:border-white/[0.06] dark:bg-white/[0.01]"
                >
                  <div className="sm:col-span-3 md:col-span-2">
                    <SearchableSelect
                      size="sm"
                      value={perPageInput}
                      onChange={(val) => {
                        setPerPageInput(val)
                        setQueryState((prev) => ({
                          ...prev,
                          perPage: Number(val) || 20,
                          page: 1,
                        }))
                      }}
                      options={[
                        { value: "10", label: "10 / trang" },
                        { value: "20", label: "20 / trang" },
                        { value: "25", label: "25 / trang" },
                        { value: "50", label: "50 / trang" },
                        { value: "100", label: "100 / trang" },
                      ]}
                    />
                  </div>
                  <div className="sm:col-span-5 md:col-span-6">
                    <input
                      type="text"
                      value={memberInput}
                      onChange={(e) => setMemberInput(e.target.value)}
                      placeholder="Tìm theo tên / username..."
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[13px] font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Search className="size-3.5" />
                      Tìm
                    </button>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleResetCommissionFilter}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/10"
                    >
                      <XCircle className="size-3.5" />
                      Xoá lọc
                    </button>
                  </div>
                </form>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[660px] text-left text-[13px]">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[12px] font-semibold text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400">
                      <tr>
                        <th className="w-16 px-4 py-3 text-center">#</th>
                        <th className="px-4 py-3">Người dùng</th>
                        <th className="px-4 py-3 text-right">Hoa hồng</th>
                        <th className="px-4 py-3">Ghi chú</th>
                        <th className="px-4 py-3 text-right">Thời gian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {commissions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-14 text-center">
                            <div className="flex flex-col items-center text-slate-400">
                              <DollarSign className="mb-2 size-10 opacity-50" />
                              <p className="text-[13.5px] font-medium">Chưa có lịch sử hoa hồng</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        commissions.map((c) => (
                          <tr
                            key={c.id}
                            className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                          >
                            <td className="px-4 py-3 text-center">
                              <span className="inline-flex rounded-md bg-blue-500/12 px-2 py-0.5 font-mono text-[11.5px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                                #{c.id}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {c.referred_username}
                              </div>
                              {c.referred_name && (
                                <div className="text-[12px] text-slate-500 dark:text-slate-400">
                                  {c.referred_name}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {formatPrice(c.amount)}
                            </td>
                            <td className="px-4 py-3 text-[12.5px] text-slate-600 dark:text-slate-300">
                              {c.note || "-"}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-[12px] text-slate-500 dark:text-slate-400">
                              {formatDateTimeShort(c.created_at)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {commissionsPagination.last_page > 1 && (
                  <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                    <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
                      Trang {commissionsPagination.current_page} / {commissionsPagination.last_page}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={commissionsPagination.current_page <= 1}
                        onClick={() =>
                          setQueryState((prev) => ({
                            ...prev,
                            page: Math.max(1, prev.page - 1),
                          }))
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700 disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                      >
                        <ChevronLeft className="size-3.5" />
                        Trước
                      </button>
                      <button
                        type="button"
                        disabled={commissionsPagination.current_page >= commissionsPagination.last_page}
                        onClick={() =>
                          setQueryState((prev) => ({
                            ...prev,
                            page: Math.min(commissionsPagination.last_page, prev.page + 1),
                          }))
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700 disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                      >
                        Sau
                        <ChevronRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: RÚT TIỀN (Left 4 cols Form | Right 8 cols History) */}
            {activeTab === "withdraw" && (
              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                {/* Withdraw Form (4 cols) */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs lg:col-span-4 dark:border-white/[0.08] dark:bg-[#14161b]">
                  <div className="border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                    <h2 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
                      <DollarSign className="size-4.5 text-blue-600 dark:text-blue-400" />
                      Yêu cầu rút tiền
                    </h2>
                  </div>

                  <div className="space-y-4 p-5">
                    {/* Balance Box */}
                    <div className="flex items-center justify-between rounded-xl border border-blue-200/80 bg-gradient-to-br from-blue-50 to-indigo-50/70 p-4 dark:border-blue-500/25 dark:from-blue-500/15 dark:to-indigo-500/10">
                      <div>
                        <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                          Số dư hiện tại
                        </div>
                        <div className="mt-0.5 font-mono text-[20px] font-extrabold text-blue-600 dark:text-blue-400">
                          {formatPrice(stats.affiliateBalance)}
                        </div>
                      </div>
                      <Wallet className="size-8 text-blue-500/50" />
                    </div>

                    <form onSubmit={handleWithdrawSubmit} className="space-y-3.5">
                      <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                          <CreditCard className="size-3.5 text-slate-400" />
                          Loại rút tiền
                        </label>
                        <SearchableSelect
                          size="sm"
                          value={withdrawType}
                          onChange={(val) => setWithdrawType(val === "2" ? "2" : "1")}
                          options={[
                            { value: "1", label: "Cộng vào số dư tài khoản" },
                            { value: "2", label: "Rút về ngân hàng" },
                          ]}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                          <DollarSign className="size-3.5 text-slate-400" />
                          Số tiền rút
                        </label>
                        <input
                          type="number"
                          required
                          min={config.min_withdraw_amount}
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          placeholder="Nhập số tiền..."
                          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 font-mono text-[13px] font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                        />
                        <div className="flex items-center gap-1 text-[11.5px] text-slate-500 dark:text-slate-400">
                          <Info className="size-3.5 shrink-0" />
                          <span>
                            Tối thiểu: {config.min_withdraw_amount.toLocaleString("vi-VN")} VNĐ
                          </span>
                        </div>
                      </div>

                      {/* Bank Section */}
                      {withdrawType === "2" && (
                        <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
                          {config.withdraw_methods.length > 0 ? (
                            <>
                              <div className="space-y-1">
                                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                                  <CreditCard className="size-3.5 text-slate-400" />
                                  Ngân hàng <span className="text-rose-500">*</span>
                                </label>
                                <SearchableSelect
                                  size="sm"
                                  value={bankName}
                                  onChange={setBankName}
                                  searchPlaceholder="Tìm ngân hàng..."
                                  options={[
                                    { value: "", label: "-- Chọn ngân hàng --" },
                                    ...config.withdraw_methods.map((m) => ({
                                      value: m,
                                      label: m,
                                    })),
                                  ]}
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                                  <Hash className="size-3.5 text-slate-400" />
                                  Số tài khoản <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={accountNumber}
                                  onChange={(e) => setAccountNumber(e.target.value)}
                                  placeholder="Số tài khoản..."
                                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                                  <UserIcon className="size-3.5 text-slate-400" />
                                  Chủ tài khoản <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={accountName}
                                  onChange={(e) => setAccountName(e.target.value)}
                                  placeholder="Tên chủ tài khoản..."
                                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                                  <FileText className="size-3.5 text-slate-400" />
                                  Ghi chú
                                </label>
                                <textarea
                                  rows={2}
                                  value={withdrawNote}
                                  onChange={(e) => setWithdrawNote(e.target.value)}
                                  placeholder="Ghi chú (tuỳ chọn)..."
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                                />
                              </div>
                            </>
                          ) : (
                            <div className="flex items-center gap-2 rounded-lg bg-amber-500/12 p-3 text-[12.5px] font-medium text-amber-700 dark:text-amber-300">
                              <AlertTriangle className="size-4 shrink-0" />
                              Chức năng rút về ngân hàng chưa cấu hình.
                            </div>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 text-[13.5px] font-bold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        <Download className="size-4" />
                        {submitting ? "Đang gửi yêu cầu..." : "Rút tiền ngay"}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Withdrawal History (8 cols) */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs lg:col-span-8 dark:border-white/[0.08] dark:bg-[#14161b]">
                  <div className="border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                    <h2 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
                      <History className="size-4.5 text-slate-500" />
                      Lịch sử rút tiền
                    </h2>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-[13px]">
                      <thead className="border-b border-slate-100 bg-slate-50/70 text-[12px] font-semibold text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400">
                        <tr>
                          <th className="w-14 px-3 py-3 text-center">#</th>
                          <th className="px-3 py-3">Mã GD</th>
                          <th className="px-3 py-3 text-center">Loại</th>
                          <th className="px-3 py-3 text-right">Số tiền</th>
                          <th className="px-3 py-3">Chi tiết NH</th>
                          <th className="px-3 py-3 text-center">Trạng thái</th>
                          <th className="px-3 py-3 text-right">Thời gian</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                        {withdrawals.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-14 text-center">
                              <div className="flex flex-col items-center text-slate-400">
                                <FileText className="mb-2 size-10 opacity-50" />
                                <p className="text-[13.5px] font-medium">Chưa có lịch sử rút tiền</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          withdrawals.map((w) => (
                            <tr
                              key={w.id}
                              className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                            >
                              <td className="px-3 py-3 text-center">
                                <span className="inline-flex rounded-md bg-blue-500/12 px-2 py-0.5 font-mono text-[11.5px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                                  #{w.id}
                                </span>
                              </td>
                              <td className="px-3 py-3 font-mono text-[12px] font-semibold text-slate-800 dark:text-slate-200">
                                {w.transaction_id}
                              </td>
                              <td className="px-3 py-3 text-center">
                                <span
                                  className={cn(
                                    "inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-semibold",
                                    w.type === "balance"
                                      ? "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300"
                                      : "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300"
                                  )}
                                >
                                  {w.type === "balance" ? "Số dư" : "Ngân hàng"}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                {formatPrice(w.amount)}
                              </td>
                              <td className="px-3 py-3 text-[12px]">
                                {w.type === "bank" ? (
                                  <div>
                                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                                      {w.bank_name}
                                    </div>
                                    <div className="text-slate-500 dark:text-slate-400">
                                      {w.account_number} · {w.account_name}
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-slate-400">-</span>
                                )}
                              </td>
                              <td className="px-3 py-3 text-center">
                                <span
                                  className={cn(
                                    "inline-flex rounded-md px-2.5 py-0.5 text-[11.5px] font-semibold",
                                    getWithdrawalStatusCls(w.status)
                                  )}
                                >
                                  {w.status_text}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-right font-mono text-[12px] text-slate-500 dark:text-slate-400">
                                {formatDateTimeShort(w.created_at)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {withdrawalsPagination.last_page > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                      <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
                        Trang {withdrawalsPagination.current_page} / {withdrawalsPagination.last_page}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={withdrawalsPagination.current_page <= 1}
                          onClick={() =>
                            setQueryState((prev) => ({
                              ...prev,
                              withdrawPage: Math.max(1, prev.withdrawPage - 1),
                            }))
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700 disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                        >
                          <ChevronLeft className="size-3.5" />
                          Trước
                        </button>
                        <button
                          type="button"
                          disabled={withdrawalsPagination.current_page >= withdrawalsPagination.last_page}
                          onClick={() =>
                            setQueryState((prev) => ({
                              ...prev,
                              withdrawPage: Math.min(
                                withdrawalsPagination.last_page,
                                prev.withdrawPage + 1
                              ),
                            }))
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700 disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                        >
                          Sau
                          <ChevronRight className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  )
}
