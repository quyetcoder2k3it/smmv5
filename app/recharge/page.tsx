"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Spin, Tooltip } from "antd"
import {
  Building2,
  CheckCircle2,
  Coins,
  Eye,
  Gift,
  Info,
  Loader2,
  PlusCircle,
  Wallet,
  XCircle,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { AppTable } from "@/components/ui/app-table"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { formatDateTime, formatVnd, type SessionUser } from "@/lib/types"
import { cn } from "@/lib/utils"

interface BankItem {
  id: number
  bank_name: string
  bank_code: string
  account_number: string
  account_name: string
  min_deposit: number
  max_deposit: number
  icon?: string | null
}

interface PromotionItem {
  id: number
  title: string
  min_amount: number
  bonus_percent: number
  display_bonus_percent?: string
}

interface BinanceSourceItem {
  id: number
  name: string
  binance_id: string
  account_name: string
  qr_code_url?: string | null
}

interface RechargeRow {
  id: number
  method?: "bank" | "binance" | "fpayaz"
  trans_code: string
  invoice_code?: string
  invoice_content?: string
  amount: number
  usd_amount?: number | null
  usd_rate?: number | null
  bonus_amount: number
  bonus_percent?: number
  total_received: number
  status: string
  bank_name: string
  bank_code?: string
  account_number?: string
  account_name?: string
  qr_code_url?: string | null
  expires_at?: string | null
  created_at: string
}

const QUICK_AMOUNTS = [10000, 20000, 50000, 100000, 300000, 500000, 1000000, 5000000]
const BINANCE_QUICK_AMOUNTS = [10, 20, 50, 100, 200, 500, 1000, 5000]

function depositStatusBadge(status: string) {
  const s = (status || "").toLowerCase()
  if (s === "completed") {
    return {
      label: "Thành công",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    }
  }
  if (s === "canceled" || s === "cancelled" || s === "failed") {
    return {
      label: "Đã hủy",
      cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    }
  }
  return {
    label: "Chờ thanh toán",
    cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  }
}

export default function RechargePage() {
  const router = useRouter()
  const messageApi = useNotify()
  const { formatPrice } = useCurrency()
  const { pick } = useI18n()

  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)

  const [user, setUser] = React.useState<SessionUser | null>(null)
  const [minRecharge, setMinRecharge] = React.useState(10000)
  const [maxRecharge, setMaxRecharge] = React.useState(50000000)
  const [banks, setBanks] = React.useState<BankItem[]>([])
  const [binanceSources, setBinanceSources] = React.useState<BinanceSourceItem[]>([])
  const [fpayazEnabled, setFpayazEnabled] = React.useState(false)
  const [usdExchangeRate, setUsdExchangeRate] = React.useState(25000)
  const [promotions, setPromotions] = React.useState<PromotionItem[]>([])
  const [recharges, setRecharges] = React.useState<RechargeRow[]>([])

  const [activeTab, setActiveTab] = React.useState<"bank" | "binance" | "fpayaz">("bank")
  const [selectedBankId, setSelectedBankId] = React.useState<number | null>(null)
  const [amount, setAmount] = React.useState<string>("")

  // Binance Pay form
  const [selectedBinanceId, setSelectedBinanceId] = React.useState<number | null>(null)
  const [binanceAmount, setBinanceAmount] = React.useState<string>("")

  // FPAYAZ USDT Auto form
  const [fpayazAmount, setFpayazAmount] = React.useState<string>("")

  const loadData = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/recharge")
      const data = (await res.json()) as {
        user?: SessionUser | null
        minRecharge?: number
        maxRecharge?: number
        banks?: BankItem[]
        binanceSources?: BinanceSourceItem[]
        fpayazEnabled?: boolean
        usdExchangeRate?: number
        promotions?: PromotionItem[]
        recharges?: RechargeRow[]
      }
      if (data.user) setUser(data.user)
      if (data.minRecharge) setMinRecharge(data.minRecharge)
      if (data.maxRecharge) setMaxRecharge(data.maxRecharge)
      if (data.usdExchangeRate) setUsdExchangeRate(data.usdExchangeRate)
      setFpayazEnabled(Boolean(data.fpayazEnabled))
      const bList = data.banks || []
      const binanceList = data.binanceSources || []
      setBanks(bList)
      setBinanceSources(binanceList)
      setPromotions(data.promotions || [])
      setRecharges(data.recharges || [])
      setSelectedBankId((prev) => prev ?? (bList[0]?.id ?? null))
      setSelectedBinanceId((prev) => prev ?? (binanceList[0]?.id ?? null))
    } catch {
      messageApi.error("Không thể tải dữ liệu nạp tiền.")
    } finally {
      setLoading(false)
    }
  }, [messageApi])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  async function handleCreateBankInvoice(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedBankId) {
      messageApi.warning("Vui lòng chọn ngân hàng.")
      return
    }
    const numAmount = Number(amount || 0)
    if (numAmount < minRecharge || numAmount > maxRecharge) {
      messageApi.warning(
        `Số tiền nạp phải từ ${formatVnd(minRecharge)} đến ${formatVnd(maxRecharge)}.`
      )
      return
    }

    setSubmitting(true)
    try {
      const res = await laravelApiFetch("/recharge", {
        method: "POST",
        body: JSON.stringify({
          method: "bank",
          bankAccountId: selectedBankId,
          amount: numAmount,
        }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        message?: string
        error?: string
        invoice?: RechargeRow
      }
      if (!res.ok) {
        messageApi.error(data.error || "Tạo hóa đơn thất bại.")
        return
      }
      messageApi.success(data.message || "Đã tạo hóa đơn nạp tiền!")
      setAmount("")
      if (data.invoice?.id) {
        router.push(`/recharge/${data.invoice.id}`)
        return
      }
      loadData()
    } catch {
      messageApi.error("Không thể kết nối máy chủ Laravel.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCreateBinanceInvoice(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedBinanceId) {
      messageApi.warning("Vui lòng chọn tài khoản Binance Pay.")
      return
    }
    const numUsd = Number(binanceAmount || 0)
    if (numUsd < 0.01) {
      messageApi.warning("Số tiền tối thiểu là 0.01 USDT.")
      return
    }
    const vndEstimated = Math.round(numUsd * usdExchangeRate)
    if (vndEstimated < minRecharge || vndEstimated > maxRecharge) {
      messageApi.warning(
        `Số tiền quy đổi phải từ ${formatVnd(minRecharge)} đến ${formatVnd(maxRecharge)}.`
      )
      return
    }

    setSubmitting(true)
    try {
      const res = await laravelApiFetch("/recharge", {
        method: "POST",
        body: JSON.stringify({
          method: "binance",
          binanceId: selectedBinanceId,
          usdAmount: numUsd,
        }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        message?: string
        error?: string
        invoice?: RechargeRow
      }
      if (!res.ok) {
        messageApi.error(data.error || "Tạo hóa đơn Binance Pay thất bại.")
        return
      }
      messageApi.success(data.message || "Đã tạo hóa đơn Binance Pay!")
      setBinanceAmount("")
      if (data.invoice?.id) {
        router.push(`/recharge/${data.invoice.id}`)
        return
      }
      loadData()
    } catch {
      messageApi.error("Không thể kết nối máy chủ Laravel.")
    } finally {
      setSubmitting(false)
    }
  }

  function submitFpayazCheckoutForm(checkout: {
    action: string
    fields: Record<string, string>
  }) {
    const form = document.createElement("form")
    form.method = "POST"
    form.action = checkout.action || "https://fpayaz.com/checkout"
    form.style.display = "none"

    for (const [name, value] of Object.entries(checkout.fields)) {
      const input = document.createElement("input")
      input.type = "hidden"
      input.name = name
      input.value = String(value ?? "")
      form.appendChild(input)
    }

    const submitInput = document.createElement("input")
    submitInput.type = "hidden"
    submitInput.name = "PAYMENT_METHOD"
    submitInput.value = "Pay Now"
    form.appendChild(submitInput)

    document.body.appendChild(form)
    form.submit()
  }

  async function handleCreateFpayazInvoice(e: React.FormEvent) {
    e.preventDefault()
    if (!fpayazEnabled) {
      messageApi.warning("Cổng thanh toán Auto USDT chưa được cấu hình trong Admin.")
      return
    }
    const numUsd = Number(fpayazAmount || 0)
    if (numUsd < 0.01) {
      messageApi.warning("Số tiền tối thiểu là 0.01 USDT.")
      return
    }
    const vndEstimated = Math.round(numUsd * usdExchangeRate)
    if (vndEstimated < minRecharge || vndEstimated > maxRecharge) {
      messageApi.warning(
        `Số tiền quy đổi phải từ ${formatVnd(minRecharge)} đến ${formatVnd(maxRecharge)}.`
      )
      return
    }

    setSubmitting(true)
    try {
      const res = await laravelApiFetch("/recharge", {
        method: "POST",
        body: JSON.stringify({
          method: "fpayaz",
          usdAmount: numUsd,
          redirectUrl: `${window.location.origin}/recharge`,
        }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        message?: string
        error?: string
        fpayaz_checkout?: {
          action: string
          fields: Record<string, string>
        }
      }
      if (!res.ok || !data.fpayaz_checkout) {
        messageApi.error(data.error || "Khởi tạo thanh toán Auto USDT thất bại.")
        setSubmitting(false)
        return
      }
      messageApi.success(data.message || "Đang chuyển hướng sang cổng thanh toán Auto USDT...")
      submitFpayazCheckoutForm(data.fpayaz_checkout)
    } catch {
      messageApi.error("Không thể kết nối máy chủ Laravel.")
      setSubmitting(false)
    }
  }

  const bankRecharges = React.useMemo(
    () => recharges.filter((r) => r.method !== "binance" && r.method !== "fpayaz"),
    [recharges]
  )
  const binanceRecharges = React.useMemo(
    () => recharges.filter((r) => r.method === "binance"),
    [recharges]
  )
  const fpayazRecharges = React.useMemo(
    () => recharges.filter((r) => r.method === "fpayaz"),
    [recharges]
  )
  const binanceVndEstimate = React.useMemo(() => {
    const usd = Number(binanceAmount || 0)
    if (!Number.isFinite(usd) || usd <= 0) return 0
    return Math.round(usd * usdExchangeRate)
  }, [binanceAmount, usdExchangeRate])
  const fpayazVndEstimate = React.useMemo(() => {
    const usd = Number(fpayazAmount || 0)
    if (!Number.isFinite(usd) || usd <= 0) return 0
    return Math.round(usd * usdExchangeRate)
  }, [fpayazAmount, usdExchangeRate])

  async function handleCancelInvoice(invoiceId: number) {
    const res = await laravelApiFetch("/recharge", {
      method: "POST",
      body: JSON.stringify({ action: "cancel", depositId: invoiceId }),
    })
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string }
    if (!res.ok) {
      messageApi.error(data.error || "Không thể hủy hóa đơn.")
      return
    }
    messageApi.success(data.message || "Đã hủy hóa đơn.")
    loadData()
  }

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Nạp tiền tài khoản
            </h1>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Chọn ngân hàng, tạo hóa đơn VietQR và nhận tiền tự động 24/7
            </p>
          </div>
          {user && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-[13px] shadow-2xs dark:border-white/10 dark:bg-[#15171c]">
              <Wallet className="size-4 text-blue-600 dark:text-blue-400" />
              <span className="text-slate-500 dark:text-slate-400">Số dư hiện tại:</span>
              <strong className="font-mono text-[14px] text-emerald-600 dark:text-emerald-400">
                {formatVnd(user.balance)}
              </strong>
            </div>
          )}
        </div>

        {/* Main 2-column layout (8/4 giống Laravel client/deposit) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT (8 cols): Tabs Chuyển khoản / Thẻ cào */}
          <div className="space-y-5 lg:col-span-8">
            {/* Pill Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("bank")}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold transition",
                  activeTab === "bank"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-300"
                )}
              >
                <Building2 className="size-4" />
                Chuyển khoản
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("binance")}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold transition",
                  activeTab === "binance"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-300"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/binance-logo.svg"
                  alt="Binance"
                  className="size-4.5 shrink-0 rounded-full object-contain"
                />
                Binance Pay
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("fpayaz")}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold transition",
                  activeTab === "fpayaz"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-300"
                )}
              >
                <Coins className="size-4" />
                Auto USDT
              </button>
            </div>

            {activeTab === "bank" ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
                <form onSubmit={handleCreateBankInvoice} className="space-y-5">
                  {/* Bank Grid */}
                  <div>
                    <div className="mb-2.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                      Chọn ngân hàng chuyển khoản
                    </div>
                    {loading ? (
                      <div className="flex min-h-[100px] items-center justify-center py-6">
                        <Spin />
                      </div>
                    ) : banks.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-[13px] text-slate-400 dark:border-white/10">
                        Chưa có ngân hàng nào được cấu hình trong Admin.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {banks.map((b) => {
                          const isSelected = selectedBankId === b.id
                          const iconUrl = getUploadThumbnailUrl(b.icon, 40, false)
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => setSelectedBankId(b.id)}
                              className={cn(
                                "relative flex items-center gap-3 rounded-xl border p-3.5 text-left transition",
                                isSelected
                                  ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/15 dark:border-blue-500 dark:bg-blue-500/10"
                                  : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20"
                              )}
                            >
                              {iconUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={iconUrl}
                                  alt={b.bank_name}
                                  className="size-10 shrink-0 rounded-lg object-contain"
                                />
                              ) : (
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400">
                                  <Building2 className="size-5" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[13.5px] font-bold text-slate-900 dark:text-white">
                                  {b.bank_name}
                                </div>
                                <div className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                                  {b.account_name}
                                </div>
                                <div className="truncate font-mono text-[12px] font-bold text-blue-600 dark:text-blue-400">
                                  {b.account_number}
                                </div>
                              </div>
                              {isSelected && (
                                <CheckCircle2 className="size-4.5 shrink-0 text-blue-600 dark:text-blue-400" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Amount input + Quick amounts (1:1 Laravel depositMenu) */}
                  {selectedBankId && (
                    <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-white/[0.07]">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Số tiền (Tối thiểu: {formatVnd(minRecharge)} - Tối đa:{" "}
                        {formatVnd(maxRecharge)})
                      </label>
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <div className="flex flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 dark:border-white/10 dark:bg-[#14161b]">
                          <span className="inline-flex items-center border-r border-slate-200 bg-slate-50 px-3.5 text-[13px] font-bold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                            VND
                          </span>
                          <input
                            type="number"
                            min={minRecharge}
                            max={maxRecharge}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Nhập số tiền cần nạp..."
                            className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-[14px] font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none dark:text-white"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-[13.5px] font-bold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
                        >
                          {submitting ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <PlusCircle className="size-4" />
                          )}
                          Tạo hoá đơn
                        </button>
                      </div>

                      {/* Quick Amounts */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {QUICK_AMOUNTS.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setAmount(String(amt))}
                            className={cn(
                              "rounded-lg border px-3 py-1.5 font-mono text-[12.5px] font-semibold transition",
                              Number(amount) === amt
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                            )}
                          >
                            {amt.toLocaleString("vi-VN")}đ
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              </div>
            ) : activeTab === "binance" ? (
              /* Binance Pay Tab (1:1 Laravel binance-pane) */
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
                <form onSubmit={handleCreateBinanceInvoice} className="space-y-5">
                  <div>
                    <div className="mb-2.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                      Chọn tài khoản Binance Pay
                    </div>
                    {loading ? (
                      <div className="flex min-h-[100px] items-center justify-center py-6">
                        <Spin />
                      </div>
                    ) : binanceSources.length === 0 ? (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-[13px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                        Chưa có tài khoản Binance Pay nào được cấu hình trong Admin.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {binanceSources.map((src) => {
                          const isSelected = selectedBinanceId === src.id
                          return (
                            <button
                              key={src.id}
                              type="button"
                              onClick={() => setSelectedBinanceId(src.id)}
                              className={cn(
                                "relative flex items-center gap-3 rounded-xl border p-3.5 text-left transition",
                                isSelected
                                  ? "border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/15 dark:border-amber-500 dark:bg-amber-500/10"
                                  : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20"
                              )}
                            >
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 p-1.5">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src="/images/binance-logo.svg"
                                  alt="Binance"
                                  className="size-7 object-contain"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[13.5px] font-bold text-slate-900 dark:text-white">
                                  {src.name}
                                </div>
                                <div className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                                  Binance Pay Auto
                                </div>
                                <div className="truncate font-mono text-[11.5px] font-bold text-amber-600 dark:text-amber-400">
                                  C2C / Chuyển nội bộ
                                </div>
                              </div>
                              {isSelected && (
                                <CheckCircle2 className="size-4.5 shrink-0 text-amber-500 dark:text-amber-400" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {selectedBinanceId && (
                    <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-white/[0.07]">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Số tiền dự kiến nạp (USD/USDT)
                      </label>
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <div className="flex flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/15 dark:border-white/10 dark:bg-[#14161b]">
                          <span className="inline-flex items-center border-r border-slate-200 bg-slate-50 px-3.5 text-[13px] font-bold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                            USDT ($)
                          </span>
                          <input
                            type="number"
                            step="any"
                            min={0.01}
                            value={binanceAmount}
                            onChange={(e) => setBinanceAmount(e.target.value)}
                            placeholder="Nhập số USD..."
                            className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-[14px] font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none dark:text-white"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-[13.5px] font-bold text-white shadow-xs transition hover:bg-amber-600 disabled:opacity-60"
                        >
                          {submitting ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <PlusCircle className="size-4" />
                          )}
                          Tạo hoá đơn
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                        <Info className="size-3.5 shrink-0 text-amber-500" />
                        <span>
                          Tỷ giá quy đổi:{" "}
                          <strong className="text-emerald-600 dark:text-emerald-400">
                            1 USDT = {usdExchangeRate.toLocaleString("vi-VN")} VNĐ
                          </strong>
                          . Số tiền thực nhận dự tính:{" "}
                          <strong className="text-blue-600 dark:text-blue-400">
                            {formatVnd(binanceVndEstimate)}
                          </strong>
                          .
                        </span>
                      </div>

                      {/* Quick USDT Amounts */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {BINANCE_QUICK_AMOUNTS.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setBinanceAmount(String(amt))}
                            className={cn(
                              "rounded-lg border px-3 py-1.5 font-mono text-[12.5px] font-semibold transition",
                              Number(binanceAmount) === amt
                                ? "border-amber-500 bg-amber-500 text-white"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 hover:text-amber-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                            )}
                          >
                            ${amt.toLocaleString("en-US")}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              </div>
            ) : (
              /* FPAYAZ USDT Auto Tab */
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
                <form onSubmit={handleCreateFpayazInvoice} className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                        <Coins className="size-5" />
                      </div>
                      <div>
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white">
                          Auto USDT
                        </div>
                        <div className="text-[12px] text-slate-600 dark:text-slate-300">
                          Thanh toán tự động bằng USDT — Cộng tiền tức thì 24/7
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-emerald-600/15 px-3 py-1 font-mono text-[12px] font-bold text-emerald-700 dark:text-emerald-300">
                      1 USDT = {usdExchangeRate.toLocaleString("vi-VN")} VND
                    </span>
                  </div>

                  {!fpayazEnabled ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-[13px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                      Cổng thanh toán Auto USDT chưa được cấu hình trong Admin.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Số tiền nạp (USD / USDT)
                      </label>
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <div className="flex flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 dark:border-white/10 dark:bg-[#14161b]">
                          <span className="inline-flex items-center border-r border-slate-200 bg-slate-50 px-3.5 text-[13px] font-bold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                            USDT ($)
                          </span>
                          <input
                            type="number"
                            step="any"
                            min={0.01}
                            value={fpayazAmount}
                            onChange={(e) => setFpayazAmount(e.target.value)}
                            placeholder="Nhập số USD (VD: 10.00)..."
                            className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-[14px] font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none dark:text-white"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-[13.5px] font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {submitting ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <PlusCircle className="size-4" />
                          )}
                          Thanh toán ngay
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                        <Info className="size-3.5 shrink-0 text-emerald-500" />
                        <span>
                          Số tiền thực nhận dự tính:{" "}
                          <strong className="text-emerald-600 dark:text-emerald-400">
                            {formatVnd(fpayazVndEstimate)}
                          </strong>{" "}
                          (chưa tính khuyến mãi mốc nạp).
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {BINANCE_QUICK_AMOUNTS.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setFpayazAmount(String(amt))}
                            className={cn(
                              "rounded-lg border px-3 py-1.5 font-mono text-[12.5px] font-semibold transition",
                              Number(fpayazAmount) === amt
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                            )}
                          >
                            ${amt.toLocaleString("en-US")}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* Lịch sử nạp tiền (AppTable giống /orders) */}
            {activeTab === "bank" ? (
              <AppTable<RechargeRow>
                rowKey="id"
                loading={loading}
                dataSource={bankRecharges}
                searchPlaceholder="Tìm mã hóa đơn, ngân hàng..."
                emptyText="Chưa có lịch sử nạp tiền ngân hàng"
                columns={[
                  {
                    title: "Mã hóa đơn",
                    dataIndex: "trans_code",
                    render: (code: string, r) => (
                      <div>
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                          #{code}
                        </span>
                        <div className="text-[11px] text-slate-400">
                          {formatDateTime(r.created_at)}
                        </div>
                      </div>
                    ),
                  },
                  {
                    title: "Ngân hàng",
                    dataIndex: "bank_name",
                    render: (name: string) => (
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {name}
                      </span>
                    ),
                  },
                  {
                    title: "Số tiền",
                    dataIndex: "amount",
                    align: "right",
                    render: (v: number) => (
                      <span className="font-mono font-semibold">{formatVnd(v)}</span>
                    ),
                  },
                  {
                    title: "Thực nhận",
                    dataIndex: "total_received",
                    align: "right",
                    render: (v: number, r) => (
                      <div>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatVnd(v)}
                        </span>
                        {r.bonus_amount > 0 && (
                          <div className="text-[11px] text-amber-500">
                            +{formatVnd(r.bonus_amount)} KM
                          </div>
                        )}
                      </div>
                    ),
                  },
                  {
                    title: "Trạng thái",
                    dataIndex: "status",
                    render: (st: string) => {
                      const b = depositStatusBadge(st)
                      return (
                        <span
                          className={cn(
                            "inline-flex rounded-md border px-2 py-0.5 text-[11.5px] font-semibold",
                            b.cls
                          )}
                        >
                          {b.label}
                        </span>
                      )
                    },
                  },
                  {
                    title: "Thao tác",
                    key: "actions",
                    align: "center",
                    width: 100,
                    render: (_, r) => (
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip title="Xem chi tiết hoá đơn">
                          <Link
                            href={`/recharge/${r.id}`}
                            className="inline-flex size-7 items-center justify-center rounded-md text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/15"
                          >
                            <Eye className="size-4" />
                          </Link>
                        </Tooltip>
                        {r.status === "pending" && (
                          <Tooltip title="Hủy hóa đơn">
                            <button
                              type="button"
                              onClick={() => handleCancelInvoice(r.id)}
                              className="inline-flex size-7 items-center justify-center rounded-md text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                            >
                              <XCircle className="size-4" />
                            </button>
                          </Tooltip>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
            ) : (
              <AppTable<RechargeRow>
                rowKey="id"
                loading={loading}
                dataSource={activeTab === "fpayaz" ? fpayazRecharges : binanceRecharges}
                searchPlaceholder={
                  activeTab === "fpayaz"
                    ? "Tìm mã hóa đơn Auto USDT..."
                    : "Tìm mã hóa đơn Binance Pay..."
                }
                emptyText={
                  activeTab === "fpayaz"
                    ? "Chưa có lịch sử nạp tiền Auto USDT"
                    : "Chưa có lịch sử nạp tiền Binance Pay"
                }
                columns={[
                  {
                    title: "Mã hóa đơn",
                    dataIndex: "trans_code",
                    render: (code: string, r) => (
                      <div>
                        <span
                          className={cn(
                            "font-mono font-bold",
                            activeTab === "fpayaz"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-amber-600 dark:text-amber-400"
                          )}
                        >
                          #{code}
                        </span>
                        <div className="text-[11px] text-slate-400">
                          {formatDateTime(r.created_at)}
                        </div>
                      </div>
                    ),
                  },
                  {
                    title: "Cổng Binance",
                    dataIndex: "bank_name",
                    render: (name: string) => (
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {name}
                      </span>
                    ),
                  },
                  {
                    title: "Số tiền",
                    dataIndex: "amount",
                    align: "right",
                    render: (v: number, r) => (
                      <div>
                        {r.usd_amount != null && (
                          <div className="font-mono text-[12px] font-bold text-amber-600 dark:text-amber-400">
                            ${r.usd_amount} USDT
                          </div>
                        )}
                        <span className="font-mono text-[12.5px] font-semibold">
                          {formatVnd(v)}
                        </span>
                      </div>
                    ),
                  },
                  {
                    title: "Thực nhận",
                    dataIndex: "total_received",
                    align: "right",
                    render: (v: number, r) => (
                      <div>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatVnd(v)}
                        </span>
                        {r.bonus_amount > 0 && (
                          <div className="text-[11px] text-amber-500">
                            +{formatVnd(r.bonus_amount)} KM
                          </div>
                        )}
                      </div>
                    ),
                  },
                  {
                    title: "Trạng thái",
                    dataIndex: "status",
                    render: (st: string) => {
                      const b = depositStatusBadge(st)
                      return (
                        <span
                          className={cn(
                            "inline-flex rounded-md border px-2 py-0.5 text-[11.5px] font-semibold",
                            b.cls
                          )}
                        >
                          {b.label}
                        </span>
                      )
                    },
                  },
                  {
                    title: "Thao tác",
                    key: "actions",
                    align: "center",
                    width: 100,
                    render: (_, r) => (
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip title="Xem chi tiết hoá đơn">
                          <Link
                            href={`/recharge/${r.id}`}
                            className="inline-flex size-7 items-center justify-center rounded-md text-amber-600 transition hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/15"
                          >
                            <Eye className="size-4" />
                          </Link>
                        </Tooltip>
                        {r.status === "pending" && (
                          <Tooltip title="Hủy hóa đơn">
                            <button
                              type="button"
                              onClick={() => handleCancelInvoice(r.id)}
                              className="inline-flex size-7 items-center justify-center rounded-md text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                            >
                              <XCircle className="size-4" />
                            </button>
                          </Tooltip>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
            )}
          </div>

          {/* RIGHT SIDEBAR (4 cols): Khuyến mãi + Hướng dẫn (1:1 Laravel client/deposit) */}
          <div className="space-y-4 lg:col-span-4">
            {/* Khuyến mãi nạp tiền */}
            {promotions.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
                <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 text-[14px] font-bold text-white">
                  <Gift className="size-4.5" />
                  Khuyến mãi nạp tiền
                </div>
                <div className="divide-y divide-slate-100 p-4 dark:divide-white/[0.06]">
                  {promotions.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        {pick("Deposit from", "Nạp từ")}{" "}
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          $
                          {(m.min_amount / (usdExchangeRate || 25000)).toLocaleString("en-US", {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </span>
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[12px] font-bold text-amber-600 dark:text-amber-400">
                        {m.display_bonus_percent || `+${m.bonus_percent}%`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hướng dẫn nạp tiền (4 bước giống Laravel) */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-[14px] font-bold text-white">
                <Info className="size-4.5" />
                Hướng dẫn nạp tiền
              </div>
              <div className="space-y-3 p-4 text-[13px]">
                {[
                  { n: 1, t: "Chọn cổng nạp", d: "Chọn ngân hàng hoặc Binance Pay phù hợp" },
                  { n: 2, t: "Nhập số tiền", d: "Nhập số tiền VNĐ hoặc USDT cần nạp" },
                  { n: 3, t: "Tạo hóa đơn & thanh toán", d: "Quét mã QR hoặc chuyển khoản đúng nội dung" },
                  {
                    n: 4,
                    t: "Nhận tiền tự động",
                    d: "Tiền tự động cộng vào tài khoản sau 30s – 1 phút",
                  },
                ].map((step) => (
                  <div key={step.n} className="flex items-start gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-[12px] font-bold text-blue-600 dark:text-blue-400">
                      {step.n}
                    </span>
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-100">{step.t}</div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400">{step.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
