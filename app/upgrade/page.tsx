"use client"

import * as React from "react"
import Link from "next/link"
import { Spin } from "antd"
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  DollarSign,
  Eye,
  Layers,
  Lock,
  Search,
  ShoppingCart,
  Wallet,
  X,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { getApiBaseUrl, laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { sanitizeHtml } from "@/lib/sanitize-html"
import type { SessionUser } from "@/lib/types"
import { cn } from "@/lib/utils"

interface LevelCardItem {
  id: number
  name: string
  display_name: string
  order: number
  min_deposit: number
  description: string
  benefits?: string | null
  price_note: string
  discount_percent: number
  is_current: boolean
  is_locked: boolean
  can_upgrade: boolean
  remaining_amount: number
  frame_image: string
}

interface PlatformOption {
  id: number
  name: string
  icon?: string | null
}

interface LevelServiceItem {
  id: number
  custom_id?: string | number | null
  service_id: number
  name: string
  category_id: number
  category_name: string
  platform_id: number | null
  platform_name: string
  icon?: string | null
  current_price_vnd: number
  pricing_suffix: string
  average_time: string
  cancel: boolean
  refill: boolean
  min: number
  max: number
  desc: string
}

function parseLevelBenefits(raw?: string | null): string[] {
  const text = (raw || "").trim()
  if (!text) return []
  try {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) {
      return parsed.map((x) => String(x || "").trim()).filter(Boolean)
    }
  } catch {
    // plain text separated by newlines
  }
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
}

export default function UpgradePage() {
  const messageApi = useNotify()
  const { formatPrice } = useCurrency()

  const [loading, setLoading] = React.useState(true)
  const [upgradingLevel, setUpgradingLevel] = React.useState<string | null>(null)
  const [user, setUser] = React.useState<SessionUser | null>(null)
  const [currentLevelDisplayName, setCurrentLevelDisplayName] = React.useState("Khách lẻ")
  const [levels, setLevels] = React.useState<LevelCardItem[]>([])
  const [platforms, setPlatforms] = React.useState<PlatformOption[]>([])
  const [services, setServices] = React.useState<LevelServiceItem[]>([])

  const [selectedPlatformId, setSelectedPlatformId] = React.useState<number>(0)
  const [keyword, setKeyword] = React.useState("")
  const [detailService, setDetailService] = React.useState<LevelServiceItem | null>(null)

  const laravelBase = getApiBaseUrl()

  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi

  const loadData = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/upgrade")
      const d = (await res.json()) as {
        user?: SessionUser | null
        currentLevelDisplayName?: string
        levels?: LevelCardItem[]
        platforms?: PlatformOption[]
        services?: LevelServiceItem[]
      }
      if (d.user) setUser(d.user)
      if (d.currentLevelDisplayName) setCurrentLevelDisplayName(d.currentLevelDisplayName)
      setLevels(d.levels || [])
      setPlatforms(d.platforms || [])
      setServices(d.services || [])
    } catch {
      messageApiRef.current.error("Không thể tải dữ liệu cấp bậc & bảng giá.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  async function handleUpgrade(levelName: string) {
    setUpgradingLevel(levelName)
    try {
      const res = await laravelApiFetch("/upgrade/check", {
        method: "POST",
        body: JSON.stringify({ level: levelName }),
      })
      const d = (await res.json()) as { ok?: boolean; upgraded?: boolean; message?: string }
      if (!res.ok) {
        messageApi.error(d.message || "Nâng cấp thất bại.")
        return
      }
      if (d.upgraded) {
        messageApi.success(d.message || "Nâng cấp cấp bậc thành công!")
        void loadData()
      } else {
        messageApi.info(d.message || "Cấp bậc của bạn đã được cập nhật.")
      }
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setUpgradingLevel(null)
    }
  }

  const filteredServices = React.useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return services.filter((s) => {
      if (selectedPlatformId > 0 && s.platform_id !== selectedPlatformId) return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        String(s.custom_id || s.id).toLowerCase().includes(q) ||
        s.category_name.toLowerCase().includes(q)
      )
    })
  }, [services, selectedPlatformId, keyword])

  const groupedServices = React.useMemo(() => {
    const map = new Map<string, LevelServiceItem[]>()
    for (const s of filteredServices) {
      const key = s.category_name || "Khác"
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(s)
    }
    return Array.from(map.entries())
  }, [filteredServices])

  const userAvatar =
    user?.avatar_url ||
    `https://ui-avatars.com/api/?background=2563eb&color=ffffff&bold=true&name=${encodeURIComponent(
      user?.name || user?.username || "User"
    )}`

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Cấp bậc & Bảng giá dịch vụ
            </h1>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Nâng cấp cấp bậc để nhận ưu đãi giá chiết khấu tốt nhất cho mọi dịch vụ
            </p>
          </div>
          {user && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-[13px] shadow-2xs dark:border-white/10 dark:bg-[#15171c]">
              <Wallet className="size-4 text-blue-600 dark:text-blue-400" />
              <span className="text-slate-500 dark:text-slate-400">Tổng đã nạp:</span>
              <strong className="font-mono text-[14px] text-emerald-600 dark:text-emerald-400">
                {formatPrice(user.total_deposited || 0)}
              </strong>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {/* 4 Level Cards (1:1 Laravel client/levels/index) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {levels.map((level) => {
                const frameUrl = `${laravelBase}/${level.frame_image.replace(/^\/+/, "")}`
                return (
                  <div
                    key={level.id}
                    className={cn(
                      "relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 text-center shadow-2xs transition dark:bg-[#15171c]",
                      level.is_current
                        ? "border-blue-500 ring-2 ring-blue-500/15 dark:border-blue-500"
                        : "border-slate-200/80 dark:border-white/[0.08]"
                    )}
                  >
                    {/* Top-right status badge */}
                    {level.is_current ? (
                      <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <CheckCircle2 className="size-3" />
                        Hiện tại
                      </span>
                    ) : level.can_upgrade ? (
                      <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <Crown className="size-3" />
                        Cấp kế tiếp
                      </span>
                    ) : null}

                    <div>
                      {/* Avatar + Level Frame (tỷ lệ chuẩn Laravel 148x148 / 100x100) */}
                      <div
                        style={{ width: 148, height: 148 }}
                        className="relative mx-auto mb-3 flex items-center justify-center"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={userAvatar}
                          alt={user?.name || "User"}
                          style={{ width: 98, height: 98 }}
                          className="rounded-full object-cover"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={frameUrl}
                          alt={level.display_name}
                          style={{ width: 148, height: 148 }}
                          onError={(e) => {
                            ; (e.currentTarget as HTMLImageElement).style.display = "none"
                          }}
                          className="pointer-events-none absolute top-0 left-0 object-contain"
                        />
                      </div>

                      <h2 className="flex items-center justify-center gap-1.5 text-[17px] font-bold text-slate-900 dark:text-white">
                        <Award className="size-4.5 text-amber-500" />
                        {level.display_name}
                      </h2>
                      <p className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                        {level.min_deposit > 0
                          ? `Cấp bậc ${level.display_name} - Nạp từ ${formatPrice(level.min_deposit)}`
                          : `Cấp bậc ${level.display_name} - Cấp bậc cơ bản`}
                      </p>

                      {/* 2 Benefit Boxes giống Laravel */}
                      <div className="mt-4 space-y-2.5 text-left">
                        <div
                          className={cn(
                            "flex items-center gap-3 rounded-xl p-2.5",
                            level.is_current
                              ? "bg-blue-50/80 dark:bg-blue-500/10"
                              : "bg-slate-50 dark:bg-white/[0.03]"
                          )}
                        >
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-amber-500 text-white">
                            <Wallet className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                              {`Giá ${level.display_name}`}
                            </div>
                            <div className="text-[12px] font-bold text-slate-900 dark:text-white">
                              {level.price_note}
                            </div>
                          </div>
                        </div>

                        <div
                          className={cn(
                            "flex items-center gap-3 rounded-xl p-2.5",
                            level.is_current
                              ? "bg-blue-50/80 dark:bg-blue-500/10"
                              : "bg-slate-50 dark:bg-white/[0.03]"
                          )}
                        >
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-blue-600 text-white">
                            <DollarSign className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                              Nạp tối thiểu
                            </div>
                            <div className="font-mono text-[12.5px] font-bold text-slate-900 dark:text-white">
                              {formatPrice(level.min_deposit)}
                            </div>
                          </div>
                        </div>

                        {/* Lợi ích cấu hình trong Admin */}
                        {(() => {
                          const benefitLines = parseLevelBenefits(level.benefits)
                          if (benefitLines.length === 0) return null
                          return (
                            <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">

                              <ul className="space-y-1.5 text-[12.5px] text-slate-700 dark:text-slate-200">
                                {benefitLines.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                                    <span className="leading-snug">{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )
                        })()}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-4">
                      {level.can_upgrade ? (
                        <button
                          type="button"
                          disabled={upgradingLevel === level.name}
                          onClick={() => handleUpgrade(level.name)}
                          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 text-[13px] font-bold text-white transition hover:bg-amber-600 disabled:opacity-60"
                        >
                          {upgradingLevel === level.name ? (
                            <Spin size="small" />
                          ) : (
                            <Crown className="size-4" />
                          )}
                          Nâng cấp ngay
                        </button>
                      ) : level.is_locked ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex h-10 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 text-[12.5px] font-semibold text-slate-500 dark:bg-white/[0.06] dark:text-slate-400"
                        >
                          <Lock className="size-3.5 shrink-0" />
                          <span>{`Cần nạp thêm ${formatPrice(level.remaining_amount)}`}</span>
                        </button>
                      ) : level.is_current ? (
                        <div className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-50 text-[13px] font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                          <CheckCircle2 className="size-4" />
                          Cấp bậc hiện tại
                        </div>
                      ) : (
                        <div className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-emerald-50 text-[12.5px] font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                          Đã mở khóa
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* BẢNG GIÁ DỊCH VỤ (1:1 Laravel client/levels/index) */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/[0.07]">
                <h2 className="flex items-center gap-2 text-[15.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-white">
                  BẢNG GIÁ
                  <Award className="size-4.5 text-amber-500" />
                </h2>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div style={{ width: 220, maxWidth: "100%" }}>
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="Tìm dịch vụ..."
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#14161b] dark:text-slate-100"
                      />
                    </div>
                  </div>
                  <div style={{ width: 190, maxWidth: "100%" }}>
                    <SearchableSelect
                      size="sm"
                      value={selectedPlatformId}
                      onChange={(v) => setSelectedPlatformId(v)}
                      options={[
                        { value: 0, label: "Tất cả nền tảng" },
                        ...platforms.map((p) => ({ value: p.id, label: p.name })),
                      ]}
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-[13px]">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] font-bold tracking-wider text-slate-500 uppercase dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-3">Gói dịch vụ</th>
                      <th className="px-4 py-3">{`Giá ${currentLevelDisplayName}`}</th>
                      <th className="px-4 py-3 text-center">Thời gian trung bình</th>
                      <th className="px-4 py-3 text-center">Hủy</th>
                      <th className="px-4 py-3 text-center">Bảo hành</th>
                      <th className="px-4 py-3 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {groupedServices.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          Không có dịch vụ nào
                        </td>
                      </tr>
                    ) : (
                      groupedServices.map(([categoryName, items]) => (
                        <React.Fragment key={categoryName}>
                          {/* Category Group Header Row */}
                          <tr className="bg-slate-50/90 dark:bg-white/[0.03]">
                            <td colSpan={6} className="px-5 py-2.5">
                              <div className="flex items-center gap-2 text-[12px] font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                                <Layers className="size-3.5 text-blue-500" />
                                {categoryName}
                              </div>
                            </td>
                          </tr>
                          {items.map((srv) => {
                            const iconUrl = getUploadThumbnailUrl(srv.icon, 24, false)
                            return (
                              <tr
                                key={srv.id}
                                className="transition hover:bg-slate-50/60 dark:hover:bg-white/[0.02]"
                              >
                                <td className="px-5 py-3">
                                  <div className="flex items-center gap-2.5">
                                    {iconUrl && (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={iconUrl}
                                        alt={srv.platform_name}
                                        className="size-5 shrink-0 rounded object-contain"
                                      />
                                    )}
                                    <span className="shrink-0 rounded bg-blue-500/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">
                                      #{srv.custom_id || srv.id}
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                                      {srv.name}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span className="inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[12px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    {formatPrice(srv.current_price_vnd)}
                                    {srv.pricing_suffix}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[12px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                                    <Clock className="size-3" />
                                    {srv.average_time}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span
                                    className={cn(
                                      "inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-bold",
                                      srv.cancel
                                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                        : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                                    )}
                                  >
                                    {srv.cancel ? "Có" : "Không"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span
                                    className={cn(
                                      "inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-bold",
                                      srv.refill
                                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                        : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                                    )}
                                  >
                                    {srv.refill ? "Có" : "Không"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => setDetailService(srv)}
                                    className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                                  >
                                    <Eye className="size-3.5 shrink-0" />
                                    <span className="whitespace-nowrap">Xem ngay</span>
                                  </button>
                                </td>
                              </tr>
                            )
                          })}
                        </React.Fragment>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Compact 480px Service Detail Modal */}
      {detailService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={() => setDetailService(null)}
        >
          <div
            style={{ maxWidth: 480 }}
            className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#15171c]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
                {`Chi tiết dịch vụ #${detailService.custom_id || detailService.id}`}
              </h3>
              <button
                type="button"
                onClick={() => setDetailService(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="size-4.5" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-[13px]">
              <div className="font-bold text-slate-900 dark:text-white">{detailService.name}</div>

              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                <div>
                  <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    {`Giá ${currentLevelDisplayName}`}
                  </div>
                  <div className="font-mono text-[14px] font-bold text-emerald-600 dark:text-emerald-400">
                    {formatPrice(detailService.current_price_vnd)}
                    {detailService.pricing_suffix}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Thời gian TB
                  </div>
                  <div className="font-mono text-[13.5px] font-bold text-slate-800 dark:text-slate-100">
                    {detailService.average_time}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-slate-500 dark:text-slate-400">Hỗ trợ hủy</div>
                  <div className="font-bold">{detailService.cancel ? "Có" : "Không"}</div>
                </div>
                <div>
                  <div className="text-[11.5px] text-slate-500 dark:text-slate-400">Bảo hành</div>
                  <div className="font-bold">{detailService.refill ? "Có" : "Không"}</div>
                </div>
              </div>

              {detailService.desc && (
                <div
                  className="prose prose-sm max-h-48 max-w-none overflow-y-auto rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 text-[12.5px] text-slate-700 dark:prose-invert dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-200"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(detailService.desc) }}
                />
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <Link
                  href="/new"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-bold text-white hover:bg-blue-700"
                >
                  <ShoppingCart className="size-3.5" />
                  Đặt hàng ngay
                </Link>
                <button
                  type="button"
                  onClick={() => setDetailService(null)}
                  className="inline-flex h-9 items-center rounded-xl border border-slate-300 bg-slate-600 px-4 text-[13px] font-bold text-white hover:bg-slate-700 dark:border-white/15 dark:bg-white/10"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
