"use client"

import * as React from "react"
import Link from "next/link"
import { Button, Modal } from "antd"
import {
  AlertTriangle,
  Bell,
  CreditCard,
  Crown,
  ShoppingCart,
  Wallet,
} from "lucide-react"
import { AppLayout } from "./app-layout"
import { StatisticsSection } from "./statistics-section"
import type { Chart6MonthPoint, RecentOrderStat } from "@/lib/dashboard-data"
import {
  formatVnd,
  type SessionUser,
  type SessionUserSummary,
} from "@/lib/types"
import { sanitizeHtml } from "@/lib/sanitize-html"

interface NavPlatform {
  id: number
  slug: string
  name: string
  icon: string | null
  services: { id: number; name: string; slug: string }[]
}

interface NotificationRow {
  id: number
  title: string
  content: string
  type: string
  pin?: number
  created_at: string
}

export interface DashboardPayload {
  dbConnected: boolean
  user: SessionUser | null
  settings: {
    site_name: string
    notice_banner: string | null
    support_telegram: string | null
    status_notice?: string | null
    notice_modal?: string | null
    script_video?: string | null
    avatar_user?: string | null
  }
  stats: {
    totalOrders: number
    processingOrders: number
    completedOrders: number
    pendingOrders: number
    canceledOrders: number
    refundedOrders: number
    totalAmount: number
  }
  statistics?: {
    availableBalance: number
    totalDepositThisMonth: number
    totalOrders: number
    totalProductsPurchased: number
    chart6Months?: Chart6MonthPoint[]
    recentOrders?: RecentOrderStat[]
  }
  navPlatforms: NavPlatform[]
  notifications: NotificationRow[]
}

const LEVEL_LABELS: Record<string, string> = {
  user: "Thành viên",
  member: "Thành viên",
  ctv: "Cộng tác viên",
  collaborator: "Cộng tác viên",
  agency: "Đại lý",
  dai_ly: "Đại lý",
  distributor: "Nhà phân phối",
  nha_phan_phoi: "Nhà phân phối",
}

export function DashboardShell({
  initialUser,
  initialData,
}: {
  initialUser: SessionUserSummary | null
  initialData: DashboardPayload
}) {
  const data = initialData
  const [noticeModalOpen, setNoticeModalOpen] = React.useState(false)

  React.useEffect(() => {
    const enabled = data.settings?.status_notice === "on"
    const content = (data.settings?.notice_modal || "").trim()
    if (!enabled || !content) return

    const timer = window.setTimeout(() => {
      const hideUntil = Number(
        localStorage.getItem("smmtop_hide_notice_modal_until") || 0
      )
      if (Date.now() > hideUntil) {
        setNoticeModalOpen(true)
      }
    }, 0)
    return () => window.clearTimeout(timer)
  }, [data])

  function handleHideNoticeFor2Hours() {
    localStorage.setItem(
      "smmtop_hide_notice_modal_until",
      String(Date.now() + 2 * 60 * 60 * 1000)
    )
    setNoticeModalOpen(false)
  }

  const user = data?.user ?? initialUser
  const stats = data.stats
  const levelLabel =
    user?.level_display_name ||
    LEVEL_LABELS[(user?.level || "member").toLowerCase()] ||
    user?.level ||
    "Thành viên"

  return (
    <AppLayout initialUser={initialUser}>
      <div className="space-y-4">
        {/* 1. Hero Welcome Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
          {/* Top Auto Deposit Notice Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/70 bg-amber-50/90 px-4 py-2.5 text-[13px] text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
            <div className="flex min-w-0 items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
              <span className="truncate">
               
                  <>
                    Hệ thống nạp tiền tự động 24/7 qua{" "}
                    <strong>Ngân hàng &amp; Usdt</strong>.
                  </>
                
              </span>
            </div>
            <Link
              href="/recharge"
              className="shrink-0 text-[12.5px] font-bold text-amber-800 underline underline-offset-2 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-100"
            >
              Nạp ngay →
            </Link>
          </div>

          {/* Welcome Body */}
          <div className="grid grid-cols-1 items-center gap-4 p-5 sm:grid-cols-12 md:p-6">
            <div className="sm:col-span-8">
              <h1 className="text-[20px] font-bold text-slate-900 dark:text-slate-100">
                Xin chào,{" "}
                <span className="text-blue-600 dark:text-blue-400">
                  {user?.name || user?.username || "Khách"}
                </span>
                ! 👋
              </h1>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                Nâng cấp tài khoản của bạn lên{" "}
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  Đại Lý VIP
                </strong>{" "}
                để nhận giá chiết khấu ưu đãi nhất!
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/upgrade"
                  className="inline-flex items-center rounded-xl bg-emerald-700 px-4 py-2 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-emerald-800"
                >
                  Nâng cấp tài khoản!
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-200"
                  >
                    Đăng nhập ngay
                  </Link>
                )}
              </div>
            </div>
            <div className="hidden justify-end sm:col-span-4 sm:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/user-upgrade.png"
                alt="User Upgrade"
                loading="lazy"
                decoding="async"
                className="max-h-[135px] w-auto object-contain"
              />
            </div>
          </div>
        </div>

        {/* 2. Row of 4 Stat Cards */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {/* Card 1: Số dư khả dụng */}
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 dark:border-white/[0.08] dark:bg-[#15171c]">
            <div className="flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  Số dư khả dụng
                </div>
                <div className="mt-1 text-[18px] font-bold text-slate-900 dark:text-slate-100">
                  {formatVnd(data.statistics?.availableBalance ?? user?.balance ?? 0)}
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
                <Wallet className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Card 2: Tổng nạp tháng này */}
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 dark:border-white/[0.08] dark:bg-[#15171c]">
            <div className="flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  Tổng nạp tháng này
                </div>
                <div className="mt-1 text-[18px] font-bold text-slate-900 dark:text-slate-100">
                  {formatVnd(
                    data.statistics?.totalDepositThisMonth ?? user?.total_deposited ?? 0
                  )}
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white shadow-xs">
                <CreditCard className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Card 3: Tổng đơn hàng */}
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 dark:border-white/[0.08] dark:bg-[#15171c]">
            <div className="flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  Đơn hàng đã đặt
                </div>
                <div className="mt-1 text-[18px] font-bold text-slate-900 dark:text-slate-100">
                  {(data.statistics?.totalOrders ?? stats.totalOrders).toLocaleString(
                    "vi-VN"
                  )}{" "}
                  <span className="text-[12px] font-normal text-slate-400">đơn</span>
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs">
                <ShoppingCart className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Card 4: Cấp bậc tài khoản */}
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 dark:border-white/[0.08] dark:bg-[#15171c]">
            <div className="flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  Cấp bậc tài khoản
                </div>
                <div className="mt-1 truncate text-[17px] font-bold text-amber-500 dark:text-amber-400">
                  {levelLabel}
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs">
                <Crown className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Biểu đồ thống kê 6 tháng + Tạo đơn ngay + Đơn gần đây (1:1 Laravel client/statistics) */}
        <StatisticsSection
          chart6Months={data.statistics?.chart6Months || []}
          recentOrders={data.statistics?.recentOrders || []}
        />
      </div>

      {/* System Notice Pop-up Modal */}
      <Modal
        open={noticeModalOpen}
        onCancel={() => setNoticeModalOpen(false)}
        footer={null}
        width={560}
        centered
        destroyOnHidden
        title={<span className="sr-only">Thông báo hệ thống</span>}
      >
        <div className="pt-1">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5 dark:border-white/[0.08]">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <Bell className="size-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Thông báo hệ thống
              </h3>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                Tin tức &amp; cập nhật mới nhất từ {data?.settings?.site_name || "SMMV5"}
              </p>
            </div>
          </div>

          <div
            className="prose prose-sm max-h-[60vh] max-w-none overflow-y-auto py-4 text-[13.5px] leading-relaxed whitespace-pre-line text-slate-700 dark:prose-invert dark:text-slate-200"
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(data?.settings?.notice_modal),
            }}
          />

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3.5 dark:border-white/[0.08]">
            <Button
              size="middle"
              onClick={handleHideNoticeFor2Hours}
              className="!rounded-lg !font-medium"
            >
              Không hiện lại trong 2 giờ
            </Button>
            <Button
              type="primary"
              size="middle"
              onClick={() => setNoticeModalOpen(false)}
              className="!rounded-lg !px-5 !font-semibold"
            >
              Đã hiểu
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  )
}
