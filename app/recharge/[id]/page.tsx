"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Modal, Spin } from "antd"
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  FileText,
  Info,
  Loader2,
  QrCode,
  RefreshCw,
  SearchCheck,
  Smartphone,
  Wallet,
  XCircle,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { formatDateTime, formatVnd } from "@/lib/types"
import { cn } from "@/lib/utils"

interface DepositInvoice {
  id: number
  method: "bank" | "binance"
  trans_code: string
  invoice_code: string
  invoice_content: string
  amount: number
  usd_amount?: number | null
  usd_rate?: number | null
  bonus_amount: number
  bonus_percent: number
  display_bonus_percent?: string
  total_received: number
  status: "pending" | "completed" | "canceled"
  is_expired: boolean
  bank_name: string
  bank_code?: string
  bank_icon?: string | null
  account_number?: string
  account_name?: string
  qr_code_url?: string | null
  vietqr_url?: string | null
  expires_at?: string | null
  created_at?: string | null
}

export default function RechargeInvoiceDetailPage() {
  const params = useParams<{ id: string }>()
  const invoiceId = Number(params?.id || 0)
  const messageApi = useNotify()

  const [loading, setLoading] = React.useState(true)
  const [invoice, setInvoice] = React.useState<DepositInvoice | null>(null)
  const [notFound, setNotFound] = React.useState(false)
  const [canceling, setCanceling] = React.useState(false)
  const [cancelModalOpen, setCancelModalOpen] = React.useState(false)
  const [checking, setChecking] = React.useState(false)
  const [txModalOpen, setTxModalOpen] = React.useState(false)
  const [txOrderId, setTxOrderId] = React.useState("")
  const [checkingTx, setCheckingTx] = React.useState(false)
  const [countdown, setCountdown] = React.useState<{ minutes: string; seconds: string }>({
    minutes: "00",
    seconds: "00",
  })

  const fetchInvoice = React.useCallback(
    async (silent = false) => {
      if (!invoiceId) {
        setNotFound(true)
        setLoading(false)
        return
      }
      if (!silent) setLoading(true)
      try {
        const res = await laravelApiFetch(`/recharge/${invoiceId}`, { cache: "no-store" })
        if (!res.ok) {
          if (!silent) setNotFound(true)
          return
        }
        const data = (await res.json()) as { invoice?: DepositInvoice }
        if (data.invoice) {
          setInvoice(data.invoice)
          setNotFound(false)
        } else if (!silent) {
          setNotFound(true)
        }
      } catch {
        if (!silent) messageApi.error("Không thể tải chi tiết hóa đơn.")
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [invoiceId, messageApi]
  )

  React.useEffect(() => {
    fetchInvoice(false)
  }, [fetchInvoice])

  // Countdown timer giống client/deposit/show.blade.php
  React.useEffect(() => {
    if (!invoice || invoice.status !== "pending" || invoice.is_expired || !invoice.expires_at) {
      return
    }
    const target = new Date(invoice.expires_at).getTime()
    const tick = () => {
      const diff = target - Date.now()
      if (diff <= 0) {
        setCountdown({ minutes: "00", seconds: "00" })
        setInvoice((prev) => (prev ? { ...prev, is_expired: true } : prev))
        return false
      }
      const mins = Math.floor(diff / 60000)
      const secs = Math.floor((diff % 60000) / 1000)
      setCountdown({
        minutes: String(mins).padStart(2, "0"),
        seconds: String(secs).padStart(2, "0"),
      })
      return true
    }

    if (!tick()) return
    const timer = window.setInterval(() => {
      if (!tick()) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [invoice?.id, invoice?.status, invoice?.is_expired, invoice?.expires_at])

  // Polling status mỗi 5 giây giống Laravel
  React.useEffect(() => {
    if (!invoice || invoice.status !== "pending" || invoice.is_expired) return
    const poller = window.setInterval(() => {
      fetchInvoice(true)
    }, 5000)
    return () => window.clearInterval(poller)
  }, [invoice?.id, invoice?.status, invoice?.is_expired, fetchInvoice])

  function copyText(text: string, label: string) {
    if (!text) return
    navigator.clipboard.writeText(text).then(
      () => messageApi.success(`Đã sao chép ${label}`),
      () => messageApi.warning("Không thể sao chép.")
    )
  }

  function handleCancel() {
    if (!invoice) return
    setCancelModalOpen(true)
  }

  async function confirmCancelInvoice() {
    if (!invoice || canceling) return
    setCanceling(true)
    try {
      const res = await laravelApiFetch("/recharge", {
        method: "POST",
        body: JSON.stringify({ action: "cancel", depositId: invoice.id }),
      })
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok) {
        messageApi.error(data.error || "Không thể huỷ hoá đơn.")
        return
      }
      setCancelModalOpen(false)
      messageApi.success(data.message || "Đã huỷ hoá đơn thành công!")
      fetchInvoice(true)
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setCanceling(false)
    }
  }

  async function handleCheckStatus() {
    if (!invoice) return
    setChecking(true)
    try {
      const res = await laravelApiFetch("/recharge", {
        method: "POST",
        body: JSON.stringify({ action: "check_deposit", depositId: invoice.id }),
      })
      const data = (await res.json()) as { credited?: boolean; message?: string }
      if (data.credited) {
        messageApi.success(data.message || "Hoá đơn đã được thanh toán thành công!")
        fetchInvoice(true)
      } else {
        messageApi.info(data.message || "Chưa nhận được giao dịch mới.")
      }
    } finally {
      setChecking(false)
    }
  }

  async function handleCheckBinanceTx(e: React.FormEvent) {
    e.preventDefault()
    if (!invoice || checkingTx) return
    const trimmed = txOrderId.trim()
    if (!trimmed) {
      messageApi.warning("Vui lòng nhập Order ID / Mã giao dịch Binance.")
      return
    }
    setCheckingTx(true)
    try {
      const res = await laravelApiFetch("/recharge", {
        method: "POST",
        body: JSON.stringify({
          action: "check_deposit",
          depositId: invoice.id,
          transactionId: trimmed,
        }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        credited?: boolean
        message?: string
        error?: string
      }
      if (data.credited) {
        messageApi.success(data.message || "Đã xác nhận giao dịch và cộng tiền thành công!")
        setTxModalOpen(false)
        setTxOrderId("")
        fetchInvoice(true)
      } else {
        messageApi.error(data.error || data.message || "Không tìm thấy giao dịch khớp trên Binance.")
      }
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setCheckingTx(false)
    }
  }

  const isPendingActive = invoice && invoice.status === "pending" && !invoice.is_expired
  const isBinance = invoice?.method === "binance"
  const bankIconUrl = invoice?.bank_icon ? getUploadThumbnailUrl(invoice.bank_icon, 32, false) : null
  const binanceQrUrl = invoice?.qr_code_url
    ? getUploadThumbnailUrl(invoice.qr_code_url, 320, false)
    : null

  return (
    <AppLayout>
      {loading ? (
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spin size="large" />
        </div>
      ) : notFound || !invoice ? (
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-2xs dark:border-white/10 dark:bg-[#15171c]">
          <AlertCircle className="mx-auto mb-3 size-10 text-rose-500" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Không tìm thấy hoá đơn
          </h2>
          <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
            Hoá đơn không tồn tại hoặc không thuộc tài khoản của bạn.
          </p>
          <Link
            href="/recharge"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-[13.5px] font-bold text-white hover:bg-blue-700"
          >
            <ArrowLeft className="size-4" />
            Quay lại trang nạp tiền
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* ══════════ LEFT COLUMN (7 cols — 1:1 Laravel client/deposit/show) ══════════ */}
          <div className="space-y-4 lg:col-span-7">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="flex items-center gap-2 text-[20px] font-bold text-slate-900 dark:text-white">
                  <FileText className="size-5 text-blue-600 dark:text-blue-400" />
                  Hoá đơn #{invoice.invoice_code}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {invoice.status === "pending" && !invoice.is_expired && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 text-[13px] font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                      <Clock className="size-3.5" />
                      Đang chờ thanh toán
                    </span>
                  )}
                  {invoice.status === "pending" && invoice.is_expired && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-[13px] font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                      <Clock className="size-3.5" />
                      Đã hết hạn
                    </span>
                  )}
                  {invoice.status === "completed" && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-[13px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <CheckCircle2 className="size-3.5" />
                      Đã thanh toán
                    </span>
                  )}
                  {invoice.status === "canceled" && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1 text-[13px] font-bold text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                      <XCircle className="size-3.5" />
                      Đã huỷ
                    </span>
                  )}
                  {invoice.created_at && (
                    <span className="text-[12px] text-slate-400">
                      Tạo lúc {formatDateTime(invoice.created_at)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/recharge"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-200 dark:hover:bg-white/5"
                >
                  <ArrowLeft className="size-3.5" />
                  Quay lại
                </Link>
                {isPendingActive && (
                  <button
                    type="button"
                    disabled={canceling}
                    onClick={handleCancel}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-[13px] font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
                  >
                    {canceling ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Ban className="size-3.5" />
                    )}
                    Huỷ hoá đơn
                  </button>
                )}
              </div>
            </div>

            {/* Card 1: Thông tin ngân hàng / Binance Pay */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3 dark:border-white/[0.07]">
                {isBinance ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/binance-logo.svg"
                      alt="Binance"
                      className="size-5 shrink-0 rounded-full object-contain"
                    />
                    <span className="text-[14px] font-bold text-slate-900 dark:text-white">
                      Thông tin Binance Pay
                    </span>
                  </>
                ) : (
                  <>
                    <Building2 className="size-4.5 text-blue-600 dark:text-blue-400" />
                    <span className="text-[14px] font-bold text-slate-900 dark:text-white">
                      Thông tin ngân hàng
                    </span>
                  </>
                )}
              </div>

              <div className="divide-y divide-slate-100 px-5 py-1 text-[13.5px] dark:divide-white/[0.06]">
                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="text-slate-500 dark:text-slate-400">Cổng nạp</span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 font-bold",
                      isBinance
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-slate-900 dark:text-white"
                    )}
                  >
                    {!isBinance && bankIconUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={bankIconUrl}
                        alt={invoice.bank_name}
                        className="size-6 rounded object-contain"
                      />
                    )}
                    {isBinance ? `Binance Pay (C2C) — ${invoice.bank_name}` : invoice.bank_name}
                  </span>
                </div>

                {!isBinance ? (
                  <>
                    <div className="flex items-center justify-between gap-3 py-3">
                      <span className="text-slate-500 dark:text-slate-400">Chủ tài khoản</span>
                      <button
                        type="button"
                        onClick={() => copyText(invoice.account_name || "", "tên chủ tài khoản")}
                        className="inline-flex items-center gap-2 font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                      >
                        {invoice.account_name || "—"}
                        <Copy className="size-3.5 text-blue-500" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-3">
                      <span className="text-slate-500 dark:text-slate-400">Số tài khoản</span>
                      <button
                        type="button"
                        onClick={() => copyText(invoice.account_number || "", "số tài khoản")}
                        className="inline-flex items-center gap-2 font-mono font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                      >
                        {invoice.account_number || "—"}
                        <Copy className="size-3.5 text-blue-500" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3 py-3">
                      <span className="text-slate-500 dark:text-slate-400">ID Binance nhận</span>
                      <button
                        type="button"
                        onClick={() => copyText(invoice.account_number || "", "Binance ID")}
                        className="inline-flex items-center gap-2 font-mono font-bold text-slate-900 hover:text-amber-600 dark:text-white dark:hover:text-amber-400"
                      >
                        {invoice.account_number || "—"}
                        <Copy className="size-3.5 text-blue-500" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-3">
                      <span className="text-slate-500 dark:text-slate-400">Tên tài khoản</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {invoice.account_name || "C2C Account"}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    {isBinance ? "Nội dung (Memo)" : "Nội dung chuyển khoản"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        invoice.invoice_content || invoice.invoice_code,
                        "nội dung chuyển khoản"
                      )
                    }
                    className={cn(
                      "inline-flex items-center gap-2 rounded-md px-2.5 py-0.5 font-mono font-bold",
                      isBinance
                        ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    )}
                  >
                    {invoice.invoice_content || invoice.invoice_code}
                    <Copy className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Card 2: Thông tin thanh toán */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3 dark:border-white/[0.07]">
                <Wallet className="size-4.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[14px] font-bold text-slate-900 dark:text-white">
                  Thông tin thanh toán
                </span>
              </div>

              <div className="divide-y divide-slate-100 px-5 py-1 text-[13.5px] dark:divide-white/[0.06]">
                {isBinance && invoice.usd_amount != null && (
                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-slate-600 dark:text-slate-400">Số tiền USDT cần chuyển</span>
                    <strong className="font-mono text-[17px] text-amber-600 dark:text-amber-400">
                      ${invoice.usd_amount} USDT
                    </strong>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="text-slate-600 dark:text-slate-400">Số tiền cần thanh toán</span>
                  <strong className="font-mono text-[18px] text-blue-600 dark:text-blue-400">
                    {formatVnd(invoice.amount)}
                  </strong>
                </div>

                {invoice.bonus_amount > 0 && (
                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-slate-600 dark:text-slate-400">Khuyến mãi</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatVnd(invoice.bonus_amount)}
                      {invoice.display_bonus_percent && (
                        <small className="ml-1 font-normal text-slate-500 dark:text-slate-400">
                          ({invoice.display_bonus_percent})
                        </small>
                      )}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 py-3.5">
                  <span className="font-bold text-slate-800 dark:text-slate-100">Thực nhận</span>
                  <div className="text-right">
                    <div className="font-mono text-[22px] font-extrabold text-emerald-600 dark:text-emerald-400">
                      {formatVnd(invoice.total_received)}
                    </div>
                    {invoice.status === "pending" && (
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                        (sau khi xác nhận)
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 py-2.5 text-[12px] text-slate-500 dark:text-slate-400">
                  <Info className="size-3.5" />
                  <span>
                    Tổng tiền dự kiến cộng:{" "}
                    <strong className="text-slate-700 dark:text-slate-200">
                      {invoice.total_received.toLocaleString("vi-VN")} VNĐ
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Status Alert Banner */}
            {isPendingActive ? (
              isBinance ? (
                <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
                  <div className="mb-3 text-[13.5px] font-bold text-slate-900 dark:text-white">
                    Hướng dẫn nhanh:
                  </div>
                  <div className="space-y-2.5 text-[13px] text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[11.5px] font-extrabold text-slate-950">
                        1
                      </span>
                      <span>Mở app Binance → Pay → Chuyển tiền</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[11.5px] font-extrabold text-slate-950">
                        2
                      </span>
                      <span>Quét QR hoặc nhập Pay ID</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[11.5px] font-extrabold text-slate-950">
                        3
                      </span>
                      <span>Nhập chính xác nội dung thanh toán</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
                  <Clock className="size-4.5 shrink-0" />
                  <span>
                    Vui lòng chuyển khoản <strong>đúng nội dung</strong> và{" "}
                    <strong>đúng số tiền</strong> để hệ thống tự xác nhận.
                  </span>
                </div>
              )
            ) : invoice.status === "completed" ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                <CheckCircle2 className="size-4.5 shrink-0" />
                Hoá đơn đã được thanh toán thành công!
              </div>
            ) : invoice.is_expired ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13.5px] font-bold text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200">
                <AlertCircle className="size-4.5 shrink-0" />
                Hoá đơn đã hết hạn!
              </div>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-[13.5px] font-bold text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                <XCircle className="size-4.5 shrink-0" />
                Hoá đơn đã bị huỷ!
              </div>
            )}
          </div>

          {/* ══════════ RIGHT COLUMN (5 cols — QR Card + Countdown + Sao chép nhanh) ══════════ */}
          <div className="space-y-4 lg:col-span-5">
            {isPendingActive && (
              <>
                {!isBinance ? (
                  /* Bank VietQR Card (đơn giản giống Laravel show.blade.php) */
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-[#141c2f] text-white shadow-sm dark:border-white/[0.08]">
                    <div className="border-b border-white/10 bg-white/[0.04] px-5 py-3.5 text-center">
                      <h2 className="flex items-center justify-center gap-2 text-[14.5px] font-bold text-white">
                        <QrCode className="size-4 text-blue-400" />
                        Quét QR để thanh toán
                      </h2>
                      <p className="mt-0.5 text-[12px] text-slate-400">
                        Mở App ngân hàng / ví điện tử → Quét mã
                      </p>
                    </div>

                    <div className="p-6 text-center">
                      {invoice.vietqr_url ? (
                        <div className="qr-scan-box relative inline-block overflow-hidden rounded-xl border-2 border-white/15 bg-white p-3.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={invoice.vietqr_url}
                            alt="VietQR thanh toán"
                            className="block size-[220px] object-contain"
                          />
                          {/* Thanh quét lên xuống */}
                          <div className="qr-scan-line pointer-events-none absolute left-0 right-0 h-[2.5px] bg-[#5d87ff] shadow-[0_0_10px_#5d87ff]" />
                          {/* 4 góc khung quét */}
                          <span className="pointer-events-none absolute left-0 top-0 size-5 border-l-4 border-t-4 border-[#5d87ff]" />
                          <span className="pointer-events-none absolute right-0 top-0 size-5 border-r-4 border-t-4 border-[#5d87ff]" />
                          <span className="pointer-events-none absolute bottom-0 left-0 size-5 border-b-4 border-l-4 border-[#5d87ff]" />
                          <span className="pointer-events-none absolute bottom-0 right-0 size-5 border-b-4 border-r-4 border-[#5d87ff]" />
                        </div>
                      ) : (
                        <div className="rounded-xl bg-amber-500/15 px-4 py-3 text-[13px] text-amber-200">
                          Ngân hàng này không hỗ trợ QR Code. Vui lòng chuyển khoản thủ công theo
                          thông tin bên trái.
                        </div>
                      )}

                      {/* Countdown boxes giống Laravel */}
                      {invoice.expires_at && (
                        <div className="mt-5 flex items-center justify-center gap-3">
                          <div className="min-w-[74px] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
                            <div className="font-mono text-[22px] font-bold leading-none text-white">
                              {countdown.minutes}
                            </div>
                            <div className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                              Phút
                            </div>
                          </div>
                          <div className="min-w-[74px] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
                            <div className="font-mono text-[22px] font-bold leading-none text-white">
                              {countdown.seconds}
                            </div>
                            <div className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                              Giây
                            </div>
                          </div>
                        </div>
                      )}

                      <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-slate-400">
                        <Smartphone className="size-3.5" />
                        Hỗ trợ hầu hết app ngân hàng và ví điện tử
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Binance Pay QR Card */
                  <div className="overflow-hidden rounded-2xl border border-amber-500/30 bg-[#1c1a15] text-white shadow-sm">
                    <div className="border-b border-amber-500/15 bg-white/[0.03] px-5 py-3.5 text-center">
                      <h2 className="flex items-center justify-center gap-2 text-[14.5px] font-bold text-amber-400">
                        <QrCode className="size-4" />
                        Mã QR Binance Pay
                      </h2>
                      <p className="mt-0.5 text-[12px] text-slate-400">
                        Mở App Binance → Quét mã để chuyển tiền
                      </p>
                    </div>

                    <div className="p-6 text-center">
                      {binanceQrUrl ? (
                        <div className="qr-scan-box relative inline-block overflow-hidden rounded-xl border-2 border-white/15 bg-white p-3.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={binanceQrUrl}
                            alt="QR Code Binance Pay"
                            className="block size-[220px] object-contain"
                          />
                          <div className="qr-scan-line pointer-events-none absolute left-0 right-0 h-[2.5px] bg-amber-400 shadow-[0_0_10px_#fbbf24]" />
                          <span className="pointer-events-none absolute left-0 top-0 size-5 border-l-4 border-t-4 border-amber-400" />
                          <span className="pointer-events-none absolute right-0 top-0 size-5 border-r-4 border-t-4 border-amber-400" />
                          <span className="pointer-events-none absolute bottom-0 left-0 size-5 border-b-4 border-l-4 border-amber-400" />
                          <span className="pointer-events-none absolute bottom-0 right-0 size-5 border-b-4 border-r-4 border-amber-400" />
                        </div>
                      ) : (
                        <div className="rounded-xl bg-amber-500/15 px-4 py-3 text-[13px] font-medium text-amber-200">
                          Chưa có mã QR. Vui lòng chuyển tiền theo ID Binance bên dưới.
                        </div>
                      )}

                      {invoice.expires_at && (
                        <div className="mt-5 flex items-center justify-center gap-3">
                          <div className="min-w-[74px] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
                            <div className="font-mono text-[22px] font-bold leading-none text-amber-400">
                              {countdown.minutes}
                            </div>
                            <div className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                              Phút
                            </div>
                          </div>
                          <div className="min-w-[74px] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
                            <div className="font-mono text-[22px] font-bold leading-none text-amber-400">
                              {countdown.seconds}
                            </div>
                            <div className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                              Giây
                            </div>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={checking}
                        onClick={handleCheckStatus}
                        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-[13.5px] font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                      >
                        <RefreshCw className={cn("size-4", checking && "animate-spin")} />
                        Đồng bộ nạp tiền Binance
                      </button>

                      <button
                        type="button"
                        onClick={() => setTxModalOpen(true)}
                        className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/40 bg-white/[0.06] px-4 text-[13px] font-semibold text-white transition hover:border-indigo-400/70 hover:bg-white/[0.12]"
                      >
                        <SearchCheck className="size-4 text-indigo-300" />
                        Đã chuyển tiền? Nhập mã giao dịch
                      </button>

                      <p className="mt-3 text-left text-[12px] text-slate-400">
                        Sau khi chuyển thành công trên Binance, hãy ấn nút Đồng bộ để hệ thống tự
                        động quét và cộng tiền cho bạn!
                      </p>
                    </div>
                  </div>
                )}

                {/* Copy Shortcuts Card (chỉ hiển thị cho chuyển khoản ngân hàng) */}
                {!isBinance && (
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
                  <div
                    className={cn(
                      "flex items-center gap-2 border-b px-4 py-2.5 text-[13px] font-bold",
                      isBinance
                        ? "border-amber-200/60 bg-amber-500/10 text-amber-600 dark:border-amber-500/20 dark:text-amber-400"
                        : "border-slate-100 text-slate-800 dark:border-white/[0.07] dark:text-slate-100"
                    )}
                  >
                    <Copy className="size-3.5 text-blue-500" />
                    Sao chép nhanh
                  </div>

                  <div className="divide-y divide-slate-100 px-4 py-1 text-[13px] dark:divide-white/[0.06]">
                    <div className="flex items-center justify-between gap-2 py-2.5">
                      <span className="min-w-[92px] text-slate-500 dark:text-slate-400">
                        {isBinance ? "Binance ID" : "STK"}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-mono font-bold text-slate-900 dark:text-white">
                        {invoice.account_number || "—"}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            invoice.account_number || "",
                            isBinance ? "Binance ID" : "số tài khoản"
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                      >
                        <Copy className="size-3" /> Copy
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 py-2.5">
                      <span className="min-w-[92px] text-slate-500 dark:text-slate-400">
                        Nội dung
                      </span>
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate font-mono font-bold",
                          isBinance
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-900 dark:text-white"
                        )}
                      >
                        {invoice.invoice_content || invoice.invoice_code}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            invoice.invoice_content || invoice.invoice_code,
                            "nội dung chuyển khoản"
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                      >
                        <Copy className="size-3" /> Copy
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 py-2.5">
                      <span className="min-w-[92px] text-slate-500 dark:text-slate-400">
                        Số tiền
                      </span>
                      <span className="min-w-0 flex-1 truncate font-mono font-bold text-slate-900 dark:text-white">
                        {isBinance && invoice.usd_amount != null
                          ? `$${invoice.usd_amount} USDT (${invoice.amount.toLocaleString("vi-VN")} VNĐ)`
                          : `${invoice.amount.toLocaleString("vi-VN")} VNĐ`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            isBinance && invoice.usd_amount != null
                              ? String(invoice.usd_amount)
                              : String(invoice.amount),
                            "số tiền"
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                      >
                        <Copy className="size-3" /> Copy
                      </button>
                    </div>
                  </div>
                </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal Kiểm tra giao dịch Binance theo Order ID (1:1 ảnh mẫu) */}
      <Modal
        open={txModalOpen}
        onCancel={() => {
          if (!checkingTx) setTxModalOpen(false)
        }}
        centered
        mask={{ closable: !checkingTx }}
        width={500}
        title={
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-indigo-200/80 bg-indigo-50 text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              <SearchCheck className="size-4" />
            </span>
            <span className="text-[15.5px] font-bold text-slate-900 dark:text-white">
              Kiểm tra giao dịch Binance
            </span>
          </div>
        }
        footer={null}
      >
        <form onSubmit={handleCheckBinanceTx} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-bold text-slate-800 dark:text-slate-200">
              Order ID / Mã giao dịch Binance
            </label>
            <input
              type="text"
              value={txOrderId}
              onChange={(e) => setTxOrderId(e.target.value)}
              placeholder="M_P_1234567890123"
              autoFocus
              className="h-10 w-full rounded-xl border border-indigo-400/60 bg-white px-3.5 font-mono text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:bg-[#0e1015] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          {/* Visual Guide Box (1:1 ảnh mẫu) */}
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/80 dark:border-white/10 dark:bg-white/[0.03]">
            {/* Binance Order ID Guide Image */}
            <div className="flex justify-center bg-slate-100/80 px-4 py-3 dark:bg-black/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://tcl-sg.baoit.dev/binance-orderid.png"
                alt="Hướng dẫn lấy Order ID Binance"
                className="max-h-[260px] w-auto rounded-lg object-contain"
              />
            </div>

            {/* 3 Numbered Steps */}
            <div className="space-y-2 border-t border-slate-200/70 p-3.5 text-[12.5px] text-slate-600 dark:border-white/[0.08] dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-[11px] font-bold text-white">
                  1
                </span>
                <span>Mở app Binance → Pay → Lịch sử, chọn giao dịch đã chuyển</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-[11px] font-bold text-white">
                  2
                </span>
                <span>Sao chép &quot;Order ID&quot; trong chi tiết thanh toán thành công</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-[11px] font-bold text-white">
                  3
                </span>
                <span>Dán vào ô phía trên rồi bấm “Kiểm tra &amp; cộng tiền”</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={checkingTx}
              onClick={() => setTxModalOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={checkingTx || !txOrderId.trim()}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 text-[13px] font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {checkingTx && <Loader2 className="size-4 animate-spin" />}
              {checkingTx ? "Đang kiểm tra..." : "Kiểm tra & cộng tiền"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Xác nhận huỷ hoá đơn */}
      <Modal
        open={cancelModalOpen}
        onCancel={() => {
          if (!canceling) setCancelModalOpen(false)
        }}
        centered
        mask={{ closable: !canceling }}
        width={440}
        title={
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-rose-200/80 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
              <XCircle className="size-4" />
            </span>
            <span className="text-[15.5px] font-bold text-slate-900 dark:text-white">
              Xác nhận huỷ hoá đơn
            </span>
          </div>
        }
        footer={
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={canceling}
              onClick={() => setCancelModalOpen(false)}
              className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
            >
              Giữ lại
            </button>
            <button
              type="button"
              disabled={canceling}
              onClick={() => void confirmCancelInvoice()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {canceling ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Ban className="size-3.5" />
              )}
              {canceling ? "Đang huỷ..." : "Xác nhận huỷ"}
            </button>
          </div>
        }
      >
        {invoice && (
          <div className="space-y-3 pt-2 text-[13.5px] text-slate-600 dark:text-slate-300">
            <p>
              Bạn có chắc chắn muốn huỷ hoá đơn nạp tiền này không? Sau khi huỷ, hoá đơn sẽ không
              còn hiệu lực thanh toán.
            </p>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/70 text-[13px] dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-slate-500 dark:text-slate-400">Mã hoá đơn</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {invoice.trans_code}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-slate-500 dark:text-slate-400">Số tiền</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  {isBinance && invoice.usd_amount != null
                    ? `${Number(invoice.usd_amount).toFixed(2)} USDT`
                    : formatVnd(invoice.amount)}
                </span>
              </div>
            </div>
            <p className="text-[12px] text-amber-600 dark:text-amber-400">
              Lưu ý: Nếu bạn đã chuyển khoản thành công, vui lòng không huỷ hoá đơn mà hãy chờ hệ
              thống tự động cộng tiền hoặc liên hệ hỗ trợ.
            </p>
          </div>
        )}
      </Modal>
    </AppLayout>
  )
}
