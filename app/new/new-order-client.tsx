"use client"

import * as React from "react"
import Link from "next/link"
import { Modal, Spin } from "antd"
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Ban,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  CreditCard,
  Copy,
  DollarSign,
  FileText,
  FileWarning,
  Headphones,
  Info,
  Link2,
  Hash,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  ShoppingCart,
  Star,
  User as UserIcon,
  Volume2,
  Wallet,
  XCircle,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { AdminAttributeBadges } from "@/components/ui/admin-attribute-badges"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { laravelApiFetch, peekLaravelApiCache } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { formatVnd, type SessionUser } from "@/lib/types"
import { cn } from "@/lib/utils"

interface PlatformItem {
  id: number
  name: string
  slug: string
  icon?: string | null
}

interface CategoryItem {
  id: number
  platform_id: number
  name: string
  slug: string
}

interface ServiceItem {
  id: number
  custom_id?: string | number | null
  service_id: number
  server_code: string
  name: string
  icon?: string | null
  attributes?: string | null
  description?: string | null
  price_per_unit: number
  price_per_1000?: number
  min_qty: number
  max_qty: number
  speed_badge?: string | null
  is_warranty?: number
  is_refund?: number
  is_dripfeed?: number
  enable_get_uid?: boolean
  enable_reaction?: boolean
  service_type?: string | null
  avg_seconds?: number | null
  status: string
}

interface RecentCompletedOrder {
  quantity: number
  duration_seconds: number
  completed_at: string
}

interface ServiceOrderMetrics {
  start_time_min_seconds: number | null
  start_time_max_seconds: number | null
  speed_min_per_day: number | null
  speed_max_per_day: number | null
}

const REACTION_OPTIONS = [
  { key: "like", label: "Like", image: "/pack/reaction/like.png" },
  { key: "love", label: "Yêu thích", image: "/pack/reaction/love.png" },
  { key: "care", label: "Thương thương", image: "/pack/reaction/care.png" },
  { key: "haha", label: "Haha", image: "/pack/reaction/haha.png" },
  { key: "wow", label: "Wow", image: "/pack/reaction/wow.png" },
  { key: "sad", label: "Buồn", image: "/pack/reaction/sad.png" },
  { key: "angry", label: "Phẫn nộ", image: "/pack/reaction/angry.png" },
] as const

function getServicePricePer1kVnd(srv: ServiceItem): number {
  return typeof srv.price_per_1000 === "number" && srv.price_per_1000 > 0
    ? srv.price_per_1000
    : Math.round(Number(srv.price_per_unit || 0) * 1000)
}

function getServiceDisplayId(srv: ServiceItem): string {
  return `#${srv.custom_id || srv.id}`
}

function ServiceBadgesInline({ srv, className }: { srv: ServiceItem; className?: string }) {
  return <AdminAttributeBadges attributes={srv.attributes} className={className} />
}

function ItemIcon({ src, alt }: { src?: string | null; alt: string }) {
  if (!src) return null
  const url = getUploadThumbnailUrl(src, 32, false)
  if (!url) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      className="size-6 shrink-0 rounded-md object-contain"
    />
  )
}

function formatSecondsHMS(seconds?: number | null): string {
  const total = Math.max(0, Math.floor(Number(seconds || 0)))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":")
}

function formatRecentDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const remainingSeconds = total % 60
  const parts: string[] = []

  if (hours > 0) parts.push(`${hours} hr`)
  if (minutes > 0) parts.push(`${minutes} min`)
  if (remainingSeconds > 0 || parts.length === 0) parts.push(`${remainingSeconds} sec`)
  return parts.join(" ")
}

function formatTimeAgo(value: string): string | null {
  const completedAt = new Date(value).getTime()
  if (!Number.isFinite(completedAt)) return null

  const seconds = Math.max(0, Math.floor((Date.now() - completedAt) / 1000))
  if (seconds < 60) return `${seconds} sec ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? "" : "s"} ago`
}

function formatStartTimeRange(minSeconds: number | null, maxSeconds: number | null): string {
  if (minSeconds === null || maxSeconds === null) return "Chưa đủ dữ liệu"
  const minMinutes = Math.floor(minSeconds / 60)
  const maxMinutes = Math.ceil(maxSeconds / 60)
  return minMinutes === maxMinutes
    ? `≈ ${minMinutes} minutes`
    : `≈ ${minMinutes} → ${maxMinutes} minutes`
}

function formatSpeedRange(minPerDay: number | null, maxPerDay: number | null): string {
  if (minPerDay === null || maxPerDay === null) return "Chưa đủ dữ liệu"
  return minPerDay === maxPerDay
    ? `≈ ${minPerDay}/Day`
    : `≈ ${minPerDay} → ${maxPerDay}/Day`
}

function isCommentServiceType(type?: string | null): boolean {
  return (
    type === "Custom Comments" ||
    type === "Custom Comments Package" ||
    type === "Comment Replies"
  )
}

function ShadcnSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent transition-colors focus:ring-2 focus:ring-blue-500/30 focus:outline-none",
          checked ? "bg-blue-600" : "bg-slate-200 dark:bg-white/15"
        )}
      >
        <span
          className={cn(
            "pointer-events-none block size-4 rounded-full bg-white shadow-xs transition-transform",
            checked ? "translate-x-4" : "translate-x-0"
          )}
        />
      </button>
      <span className="text-[13px] font-medium text-slate-700 dark:text-slate-200">{label}</span>
    </label>
  )
}

export function NewOrderClient({
  initialUser,
}: {
  initialUser: SessionUser | null
}) {
  const messageApi = useNotify()
  const { formatPrice, activeCurrency } = useCurrency()
  const { pick } = useI18n()

  const formatServicePer1k = React.useCallback(
    (srv: ServiceItem) => {
      const vnd = getServicePricePer1kVnd(srv)
      return formatPrice(vnd)
    },
    [formatPrice]
  )

  const initialCatalog = React.useMemo(
    () =>
      peekLaravelApiCache<{
        platforms?: PlatformItem[]
        services?: CategoryItem[]
        servers?: ServiceItem[]
      }>("/services"),
    []
  )
  const initialPlatforms = initialCatalog?.platforms || []
  const initialCategories = initialCatalog?.services || []
  const initialServices = initialCatalog?.servers || []
  const initialFirstPlatform = initialPlatforms[0]
  const initialFirstCategory = initialFirstPlatform
    ? initialCategories.find((c) => c.platform_id === initialFirstPlatform.id)
    : undefined
  const initialFirstService = initialFirstCategory
    ? initialServices.find((s) => s.service_id === initialFirstCategory.id)
    : undefined

  const [loading, setLoading] = React.useState(initialPlatforms.length === 0)
  const [submitting, setSubmitting] = React.useState(false)
  const [user, setUser] = React.useState<SessionUser | null>(initialUser)
  const [monthDeposit, setMonthDeposit] = React.useState(0)
  const [noticeBanner, setNoticeBanner] = React.useState<string | null>(null)

  const [platforms, setPlatforms] = React.useState<PlatformItem[]>(initialPlatforms)
  const [categories, setCategories] = React.useState<CategoryItem[]>(initialCategories)
  const [services, setServices] = React.useState<ServiceItem[]>(initialServices)

  const [selectedPlatformId, setSelectedPlatformId] = React.useState<number | undefined>(
    initialFirstPlatform?.id
  )
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<number | undefined>(
    initialFirstCategory?.id
  )
  const [selectedServiceId, setSelectedServiceId] = React.useState<number | undefined>(
    initialFirstService?.id
  )
  const [recentCompletedResult, setRecentCompletedResult] = React.useState<{
    serviceId: number
    orders: RecentCompletedOrder[]
    metrics: ServiceOrderMetrics | null
    error?: boolean
  } | null>(null)
  const hasInitializedSelectionRef = React.useRef(Boolean(initialFirstPlatform))

  const [orderMode, setOrderMode] = React.useState<"one" | "many">("one")
  const [link, setLink] = React.useState("")
  const [linksText, setLinksText] = React.useState("")
  const [quantity, setQuantity] = React.useState<number>(1000)
  const [commentsText, setCommentsText] = React.useState("")
  const [commentUsername, setCommentUsername] = React.useState("")
  const [reaction, setReaction] = React.useState<string>("like")
  const [gettingUid, setGettingUid] = React.useState(false)

  const [scheduleEnabled, setScheduleEnabled] = React.useState(false)
  const [scheduleTime, setScheduleTime] = React.useState("")
  const [repeatEnabled, setRepeatEnabled] = React.useState(false)
  const [repeatCount, setRepeatCount] = React.useState<number>(1)
  const [repeatInterval, setRepeatInterval] = React.useState<number>(0)

  const [noticeModalOpen, setNoticeModalOpen] = React.useState(false)
  const [confirmModalOpen, setConfirmModalOpen] = React.useState(false)
  const [noticeCollapsed, setNoticeCollapsed] = React.useState(false)

  React.useEffect(() => {
    if (!noticeBanner || typeof window === "undefined") return
    try {
      const saved = localStorage.getItem("new_order_notice_read")
      if (saved === noticeBanner) {
        setNoticeCollapsed(true)
      }
    } catch {
      // ignore storage error
    }
  }, [noticeBanner])

  function handleMarkNoticeRead() {
    setNoticeCollapsed(true)
    if (noticeBanner && typeof window !== "undefined") {
      try {
        localStorage.setItem("new_order_notice_read", noticeBanner)
      } catch {
        // ignore storage error
      }
    }
  }

  function handleShowNoticeAgain() {
    setNoticeCollapsed(false)
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("new_order_notice_read")
      } catch {
        // ignore storage error
      }
    }
  }

  const loadData = React.useCallback(async () => {
    const cachedCatalog = peekLaravelApiCache<{
      platforms?: PlatformItem[]
      services?: CategoryItem[]
      servers?: ServiceItem[]
    }>("/services", true)
    if (!cachedCatalog?.platforms?.length) {
      setLoading(true)
    }
    try {
      const [svcRes, statRes] = await Promise.all([
        cachedCatalog
          ? Promise.resolve(cachedCatalog)
          : laravelApiFetch("/services").then((r) => r.json()).catch(() => ({})),
        laravelApiFetch("/statistics").then((r) => r.json()).catch(() => ({})),
      ])

      const pList: PlatformItem[] = svcRes.platforms || []
      const cList: CategoryItem[] = svcRes.services || []
      const sList: ServiceItem[] = svcRes.servers || []

      setPlatforms(pList)
      setCategories(cList)
      setServices(sList)

      if (statRes.user) setUser(statRes.user)
      if (statRes.statistics?.totalDepositThisMonth != null) {
        setMonthDeposit(Number(statRes.statistics.totalDepositThisMonth || 0))
      }
      if (statRes.settings?.notice_banner) {
        setNoticeBanner(statRes.settings.notice_banner)
      }

      if (pList.length > 0 && !hasInitializedSelectionRef.current) {
        hasInitializedSelectionRef.current = true
        const firstP = pList[0]
        setSelectedPlatformId(firstP.id)
        const firstC = cList.find((c) => c.platform_id === firstP.id)
        if (firstC) {
          setSelectedCategoryId(firstC.id)
          const firstS = sList.find((s) => s.service_id === firstC.id)
          if (firstS) {
            setSelectedServiceId(firstS.id)
            setQuantity(Math.max(firstS.min_qty || 100, 100))
          }
        }
      }
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  const filteredCategories = React.useMemo(
    () => categories.filter((c) => c.platform_id === selectedPlatformId),
    [categories, selectedPlatformId]
  )

  const filteredServices = React.useMemo(
    () => services.filter((s) => s.service_id === selectedCategoryId),
    [services, selectedCategoryId]
  )

  const activeService = React.useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  )

  React.useEffect(() => {
    if (!activeService?.id) return

    const serviceId = activeService.id
    const controller = new AbortController()
    laravelApiFetch(`/server-progress/${serviceId}?_t=${Date.now()}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load recent completed orders.")
        return (await response.json()) as {
          recent_completed?: RecentCompletedOrder[]
          service_metrics?: ServiceOrderMetrics
        }
      })
      .then((data) => {
        setRecentCompletedResult({
          serviceId,
          orders: Array.isArray(data.recent_completed) ? data.recent_completed : [],
          metrics: data.service_metrics ?? null,
        })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setRecentCompletedResult({ serviceId, orders: [], metrics: null, error: true })
        }
      })

    return () => controller.abort()
  }, [activeService?.id])

  const recentCompleted =
    recentCompletedResult?.serviceId === activeService?.id ? recentCompletedResult : null
  const recentCompletedLoading = Boolean(activeService && !recentCompleted)
  const serviceMetrics = recentCompleted?.metrics ?? null
  const lastCompletedAgo = recentCompleted?.orders[0]
    ? formatTimeAgo(recentCompleted.orders[0].completed_at)
    : null

  const serviceInfoItems = React.useMemo(() => {
    if (!activeService) return []

    const loadingValue = recentCompletedLoading
      ? "Đang tải..."
      : recentCompleted?.error
        ? "Không thể tải dữ liệu"
        : "Chưa đủ dữ liệu"

    return [
      {
        label: "SERVICE ID",
        value: String(activeService.custom_id || activeService.id),
        icon: <Hash className="size-4" />,
        iconClass: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
        copyable: true,
      },
      {
        label: "PRICE / 1000",
        value: formatServicePer1k(activeService),
        icon: <DollarSign className="size-4" />,
        iconClass: "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
      },
      {
        label: "REFILL",
        value: activeService.is_warranty ? "Refill" : "No Refill",
        icon: <RotateCcw className="size-4" />,
        iconClass: "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
      },
      {
        label: "CANCEL BUTTON",
        value: activeService.is_refund ? "Yes" : "No",
        icon: <XCircle className="size-4" />,
        iconClass: "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400",
      },
      {
        label: "MIN",
        value: Number(activeService.min_qty || 0).toLocaleString("en-US"),
        icon: <ArrowDown className="size-4" />,
        iconClass: "bg-cyan-100 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400",
      },
      {
        label: "MAX",
        value: Number(activeService.max_qty || 0).toLocaleString("en-US"),
        icon: <ArrowUp className="size-4" />,
        iconClass: "bg-pink-100 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400",
      },
      {
        label: "START TIME",
        value: serviceMetrics
          ? formatStartTimeRange(
              serviceMetrics.start_time_min_seconds,
              serviceMetrics.start_time_max_seconds
            )
          : loadingValue,
        icon: <Clock className="size-4" />,
        iconClass: "bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
      },
      {
        label: "SPEED",
        value: serviceMetrics
          ? formatSpeedRange(
              serviceMetrics.speed_min_per_day,
              serviceMetrics.speed_max_per_day
            )
          : loadingValue,
        icon: <Activity className="size-4" />,
        iconClass: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
      },
    ]
  }, [activeService, formatServicePer1k, recentCompleted?.error, recentCompletedLoading, serviceMetrics])

  const isCommentMode = isCommentServiceType(activeService?.service_type)
  const needsCommentUsername =
    activeService?.service_type === "Comment Likes" ||
    activeService?.service_type === "Comment Replies"

  const commentLines = React.useMemo(
    () =>
      commentsText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    [commentsText]
  )

  const linkLines = React.useMemo(
    () =>
      linksText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    [linksText]
  )

  const effectiveQuantity = isCommentMode ? commentLines.length : Math.max(0, quantity || 0)
  const linkCount = orderMode === "many" ? Math.max(1, linkLines.length) : 1
  const unitPrice = Number(activeService?.price_per_unit || 0)
  const singleOrderTotal = Math.ceil(unitPrice * effectiveQuantity)
  const grandTotal = singleOrderTotal * linkCount

  function handlePlatformChange(pid: number) {
    setSelectedPlatformId(pid)
    const cats = categories.filter((c) => c.platform_id === pid)
    const firstC = cats[0]
    setSelectedCategoryId(firstC?.id)
    const firstS = firstC ? services.find((s) => s.service_id === firstC.id) : undefined
    setSelectedServiceId(firstS?.id)
    if (firstS) setQuantity(Math.max(firstS.min_qty || 100, 100))
  }

  async function copyServiceId() {
    if (!activeService) return
    try {
      await navigator.clipboard.writeText(String(activeService.custom_id || activeService.id))
      messageApi.success("Đã sao chép Service ID.")
    } catch {
      messageApi.error("Không thể truy cập clipboard.")
    }
  }

  function handleCategoryChange(cid: number) {
    setSelectedCategoryId(cid)
    const firstS = services.find((s) => s.service_id === cid)
    setSelectedServiceId(firstS?.id)
    if (firstS) setQuantity(Math.max(firstS.min_qty || 100, 100))
  }

  function handleQuickSelectService(sid: number) {
    const srv = services.find((s) => s.id === sid)
    if (!srv) return
    const cat = categories.find((c) => c.id === srv.service_id)
    if (cat) {
      setSelectedPlatformId(cat.platform_id)
      setSelectedCategoryId(cat.id)
    }
    setSelectedServiceId(srv.id)
    setQuantity(Math.max(srv.min_qty || 100, 100))
  }

  async function handlePasteClipboard() {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        setLink(text.trim())
        messageApi.success("Đã dán liên kết từ clipboard!")
      }
    } catch {
      messageApi.warning("Trình duyệt không cho phép đọc clipboard tự động.")
    }
  }

  async function handleGetUid() {
    const raw = link.trim()
    if (!raw) {
      messageApi.warning("Vui lòng nhập đường dẫn trước khi Get UID.")
      return
    }
    setGettingUid(true)
    try {
      const res = await laravelApiFetch("/tool/get-uid", {
        method: "POST",
        body: JSON.stringify({ link: raw }),
      })
      const data = (await res.json()) as { ok?: boolean; uid?: string; error?: string }
      if (!res.ok || !data.uid) {
        messageApi.error(data.error || "Không thể lấy UID từ liên kết này.")
        return
      }
      setLink(data.uid)
      messageApi.success(`Đã lấy UID: ${data.uid}`)
    } catch {
      messageApi.error("Không thể kết nối máy chủ để lấy UID.")
    } finally {
      setGettingUid(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) {
      messageApi.warning("Vui lòng đăng nhập để đặt hàng.")
      return
    }
    if (!activeService) {
      messageApi.warning("Vui lòng chọn dịch vụ.")
      return
    }

    const targets = orderMode === "many" ? linkLines : [link.trim()].filter(Boolean)
    if (targets.length === 0) {
      messageApi.warning("Vui lòng nhập liên kết / UID cần tăng.")
      return
    }

    if (isCommentMode && commentLines.length === 0) {
      messageApi.warning("Vui lòng nhập ít nhất 1 dòng bình luận.")
      return
    }

    if (effectiveQuantity < activeService.min_qty || effectiveQuantity > activeService.max_qty) {
      messageApi.warning(
        `Số lượng phải nằm trong khoảng ${activeService.min_qty.toLocaleString("vi-VN")} - ${activeService.max_qty.toLocaleString("vi-VN")}.`
      )
      return
    }

    setConfirmModalOpen(true)
  }

  async function confirmCreateOrder() {
    if (!user || !activeService || submitting) return
    const targets = orderMode === "many" ? linkLines : [link.trim()].filter(Boolean)
    if (targets.length === 0) return

    setSubmitting(true)
    try {
      let okCount = 0
      let lastBalance = user.balance
      for (const targetLink of targets) {
        const res = await laravelApiFetch("/orders", {
          method: "POST",
          body: JSON.stringify({
            serverId: activeService.id,
            targetLink,
            quantity: effectiveQuantity,
            comments: isCommentMode ? commentLines.join("\n") : undefined,
            username: needsCommentUsername ? commentUsername.trim() : undefined,
            reaction: activeService.enable_reaction ? reaction : undefined,
            scheduled_time: scheduleEnabled && scheduleTime ? scheduleTime : undefined,
            is_repeat: repeatEnabled,
            repeat_count: repeatEnabled ? repeatCount : undefined,
            repeat_interval: repeatEnabled ? repeatInterval : undefined,
          }),
        })
        const data = (await res.json()) as {
          ok?: boolean
          error?: string
          balance?: number
        }
        if (!res.ok) {
          messageApi.error(data.error || "Đặt hàng thất bại.")
          break
        }
        okCount++
        if (typeof data.balance === "number") lastBalance = data.balance
      }

      if (okCount > 0) {
        messageApi.success(`Đặt thành công ${okCount} đơn hàng!`)
        setUser((prev) => (prev ? { ...prev, balance: lastBalance } : prev))
        setLink("")
        setLinksText("")
        setCommentsText("")
        setConfirmModalOpen(false)
      }
    } catch {
      messageApi.error("Không thể kết nối tới máy chủ.")
    } finally {
      setSubmitting(false)
    }
  }

  const levelDisplay = user?.level_display_name || "Thành viên"

  const inputBaseClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none dark:border-white/10 dark:bg-[#111318] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"

  const textareaBaseClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13.5px] text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none dark:border-white/10 dark:bg-[#111318] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"

  return (
    <AppLayout initialUser={user}>
      <div className="space-y-4">
        {/* Top Announcement Banner (collapsible giống mẫu) */}
        {noticeBanner &&
          (noticeCollapsed ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-2xs transition dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="flex items-center gap-2.5 text-[13.5px] font-semibold text-slate-800 dark:text-slate-100">
                <Volume2 className="size-4.5 shrink-0 text-teal-600 dark:text-teal-400" />
                <span>Thông báo</span>
              </div>
              <button
                type="button"
                onClick={handleShowNoticeAgain}
                className="text-[13px] font-semibold text-teal-600 transition hover:text-teal-700 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
              >
                Xem lại
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-blue-200/80 bg-[#f0f7ff] p-4 shadow-2xs sm:p-5 dark:border-blue-500/25 dark:bg-blue-500/[0.08]">
              <div
                className="prose prose-sm max-w-none text-[13.5px] leading-relaxed text-slate-800 dark:prose-invert dark:text-slate-100"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(noticeBanner) }}
              />
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleMarkNoticeRead}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-teal-600 px-4 text-[13px] font-semibold text-white shadow-2xs transition hover:bg-teal-700"
                >
                  Tôi đã đọc
                </button>
              </div>
            </div>
          ))}

        {/* Main 2-Column Grid (8/4 shadcn/ui) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN (8 cols): Form Đặt Hàng */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.07]">
                <h1 className="flex items-center gap-2 text-[15.5px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  <ShoppingCart className="size-4.5 text-blue-600 dark:text-blue-400" />
                  Đặt Hàng
                </h1>
                <button
                  type="button"
                  onClick={() => setNoticeModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-[12px] font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                >
                  <Info className="size-3.5 text-amber-500" />
                  Lưu ý khi đặt đơn
                </button>
              </div>

              {/* Card Body */}
              <form onSubmit={handleSubmit} className="space-y-4 p-5">
                {/* 1. TÌM NHANH DỊCH VỤ */}
                <div>
                  <label className="mb-1.5 block text-[11.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    TÌM NHANH DỊCH VỤ
                  </label>
                  <SearchableSelect
                    loading={loading}
                    value={selectedServiceId}
                    onChange={handleQuickSelectService}
                    placeholder="Gõ tên hoặc ID dịch vụ để tìm kiếm nhanh..."
                    searchPlaceholder="Nhập ID (#...) hoặc tên dịch vụ..."
                    options={services.map((s) => {
                      const cat = categories.find((c) => c.id === s.service_id)
                      const plat = cat ? platforms.find((p) => p.id === cat.platform_id) : undefined
                      const iconSrc = s.icon || plat?.icon
                      return {
                        value: s.id,
                        label: `${getServiceDisplayId(s)} ${s.name}`,
                        searchText: `${getServiceDisplayId(s)} ${s.server_code} ${s.id} ${s.name}`,
                        renderTrigger: (
                          <div className="flex items-center gap-2.5">
                            <ItemIcon src={iconSrc} alt={s.name} />
                            <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-0.5 font-mono text-[12px] font-bold text-blue-600 sm:rounded-md dark:text-blue-400">
                              {getServiceDisplayId(s)}
                            </span>
                            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-2.5">
                              <div className="flex items-start justify-between gap-2 sm:min-w-0 sm:flex-1 sm:items-center">
                                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-2">
                                  <span className="block truncate text-[13.5px] font-bold text-slate-900 dark:text-white">
                                    {s.name}
                                  </span>
                                  <ServiceBadgesInline srv={s} className="mt-1.5 sm:mt-0 sm:shrink-0" />
                                </div>
                                <span className="shrink-0 font-mono text-[12.5px] font-bold whitespace-nowrap text-blue-600 sm:hidden dark:text-blue-400">
                                  {formatServicePer1k(s)}
                                </span>
                              </div>
                              <span className="hidden shrink-0 font-mono text-[13px] font-bold whitespace-nowrap text-blue-600 sm:inline dark:text-blue-400">
                                {formatServicePer1k(s)}
                              </span>
                            </div>
                          </div>
                        ),
                        renderOption: (
                          <div className="flex items-center gap-2.5">
                            <ItemIcon src={iconSrc} alt={s.name} />
                            <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-blue-600 sm:rounded-md dark:text-blue-400">
                              {getServiceDisplayId(s)}
                            </span>
                            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-2.5">
                              <div className="flex items-start justify-between gap-2.5 sm:min-w-0 sm:flex-1 sm:items-center">
                                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-2">
                                  <span className="block whitespace-normal break-words text-[13.5px] font-semibold leading-snug text-slate-900 sm:truncate dark:text-white">
                                    {s.name}
                                  </span>
                                  <ServiceBadgesInline srv={s} className="mt-1.5 sm:mt-0 sm:shrink-0" />
                                </div>
                                <span className="shrink-0 font-mono text-[12.5px] font-bold whitespace-nowrap text-blue-600 sm:hidden dark:text-blue-400">
                                  {formatServicePer1k(s)}
                                </span>
                              </div>
                              <span className="hidden shrink-0 font-mono text-[12px] font-bold whitespace-nowrap text-blue-600 sm:inline dark:text-blue-400">
                                {formatServicePer1k(s)}
                              </span>
                            </div>
                          </div>
                        ),
                      }
                    })}
                  />
                </div>

                {/* 2. NỀN TẢNG & CHUYÊN MỤC (2 cột) */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                      NỀN TẢNG
                    </label>
                    <SearchableSelect
                      loading={loading}
                      value={selectedPlatformId}
                      onChange={handlePlatformChange}
                      placeholder="-- Chọn nền tảng --"
                      searchPlaceholder="Tìm nền tảng..."
                      options={platforms.map((p) => ({
                        value: p.id,
                        label: p.name,
                        renderTrigger: (
                          <div className="flex items-center gap-2.5">
                            <ItemIcon src={p.icon} alt={p.name} />
                            <span className="truncate text-[13.5px] font-bold text-slate-900 dark:text-white">
                              {p.name}
                            </span>
                          </div>
                        ),
                        renderOption: (
                          <div className="flex items-center gap-2.5">
                            <ItemIcon src={p.icon} alt={p.name} />
                            <span className="truncate font-medium">{p.name}</span>
                          </div>
                        ),
                      }))}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                      CHUYÊN MỤC
                    </label>
                    <SearchableSelect
                      loading={loading}
                      value={selectedCategoryId}
                      onChange={handleCategoryChange}
                      placeholder="-- Chọn chuyên mục --"
                      searchPlaceholder="Tìm chuyên mục..."
                      options={filteredCategories.map((c) => {
                        const plat = platforms.find((p) => p.id === c.platform_id)
                        return {
                          value: c.id,
                          label: c.name,
                          renderTrigger: (
                            <div className="flex items-center gap-2.5">
                              <ItemIcon src={plat?.icon} alt={c.name} />
                              <span className="truncate text-[13.5px] font-bold text-slate-900 dark:text-white">
                                {c.name}
                              </span>
                            </div>
                          ),
                          renderOption: (
                            <div className="flex items-center gap-2.5">
                              <ItemIcon src={plat?.icon} alt={c.name} />
                              <span className="whitespace-normal break-words font-medium leading-snug">
                                {c.name}
                              </span>
                            </div>
                          ),
                        }
                      })}
                    />
                  </div>
                </div>

                {/* 3. CHỌN DỊCH VỤ */}
                <div>
                  <label className="mb-1.5 block text-[11.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    CHỌN DỊCH VỤ
                  </label>
                  <SearchableSelect
                    loading={loading}
                    value={selectedServiceId}
                    onChange={(val) => {
                      setSelectedServiceId(val)
                      const srv = services.find((s) => s.id === val)
                      if (srv) setQuantity(Math.max(srv.min_qty || 100, 100))
                    }}
                    placeholder="-- Chọn dịch vụ --"
                    searchPlaceholder="Tìm dịch vụ..."
                    options={filteredServices.map((s) => {
                      const cat = categories.find((c) => c.id === s.service_id)
                      const plat = cat ? platforms.find((p) => p.id === cat.platform_id) : undefined
                      const iconSrc = s.icon || plat?.icon
                      return {
                        value: s.id,
                        label: `${getServiceDisplayId(s)} ${s.name}`,
                        searchText: `${getServiceDisplayId(s)} ${s.server_code} ${s.id} ${s.name}`,
                        renderTrigger: (
                          <div className="flex items-center gap-2.5">
                            <ItemIcon src={iconSrc} alt={s.name} />
                            <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-0.5 font-mono text-[12px] font-bold text-blue-600 sm:rounded-md dark:text-blue-400">
                              {getServiceDisplayId(s)}
                            </span>
                            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-2.5">
                              <div className="flex items-start justify-between gap-2 sm:min-w-0 sm:flex-1 sm:items-center">
                                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-2">
                                  <span className="block truncate text-[13.5px] font-bold text-slate-900 dark:text-white">
                                    {s.name}
                                  </span>
                                  <ServiceBadgesInline srv={s} className="mt-1.5 sm:mt-0 sm:shrink-0" />
                                </div>
                                <span className="shrink-0 font-mono text-[12.5px] font-bold whitespace-nowrap text-blue-600 sm:hidden dark:text-blue-400">
                                  {formatServicePer1k(s)}
                                </span>
                              </div>
                              <span className="hidden shrink-0 font-mono text-[13px] font-bold whitespace-nowrap text-blue-600 sm:inline dark:text-blue-400">
                                {formatServicePer1k(s)}
                              </span>
                            </div>
                          </div>
                        ),
                        renderOption: (
                          <div className="flex items-center gap-2.5">
                            <ItemIcon src={iconSrc} alt={s.name} />
                            <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-blue-600 sm:rounded-md dark:text-blue-400">
                              {getServiceDisplayId(s)}
                            </span>
                            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-2.5">
                              <div className="flex items-start justify-between gap-2.5 sm:min-w-0 sm:flex-1 sm:items-center">
                                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-2">
                                  <span className="block whitespace-normal break-words text-[13.5px] font-semibold leading-snug text-slate-900 sm:truncate dark:text-white">
                                    {s.name}
                                  </span>
                                  <ServiceBadgesInline srv={s} className="mt-1.5 sm:mt-0 sm:shrink-0" />
                                </div>
                                <span className="shrink-0 font-mono text-[12.5px] font-bold whitespace-nowrap text-blue-600 sm:hidden dark:text-blue-400">
                                  {formatServicePer1k(s)}
                                </span>
                              </div>
                              <span className="hidden shrink-0 font-mono text-[12px] font-bold whitespace-nowrap text-blue-600 sm:inline dark:text-blue-400">
                                {formatServicePer1k(s)}
                              </span>
                            </div>
                          </div>
                        ),
                      }
                    })}
                  />
                </div>

                {/* 4. Trạng thái & Mô tả dịch vụ (4 card chuẩn ảnh mẫu) */}
                {activeService && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {/* Card 1: TRẠNG THÁI */}
                      <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-white/[0.08] dark:bg-[#14161b]">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="size-4.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            TRẠNG THÁI
                          </div>
                          <div className="truncate text-[13.5px] font-bold text-emerald-600 dark:text-emerald-400">
                            Hoạt động
                          </div>
                        </div>
                      </div>

                      {/* Card 2: THỜI GIAN TB */}
                      <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-white/[0.08] dark:bg-[#14161b]">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400">
                          <Clock className="size-4.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            THỜI GIAN TB
                          </div>
                          <div className="truncate font-mono text-[13.5px] font-bold text-slate-900 dark:text-white">
                            {formatSecondsHMS(activeService.avg_seconds)}
                          </div>
                        </div>
                      </div>

                      {/* Card 3: HỦY ĐƠN */}
                      <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-white/[0.08] dark:bg-[#14161b]">
                        <div
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-lg",
                            activeService.is_refund
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          )}
                        >
                          {activeService.is_refund ? (
                            <CheckCircle2 className="size-4.5" />
                          ) : (
                            <XCircle className="size-4.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            HỦY ĐƠN
                          </div>
                          <div
                            className={cn(
                              "truncate text-[13.5px] font-bold",
                              activeService.is_refund
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            )}
                          >
                            {activeService.is_refund ? "Có" : "Không"}
                          </div>
                        </div>
                      </div>

                      {/* Card 4: BẢO HÀNH */}
                      <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-white/[0.08] dark:bg-[#14161b]">
                        <div
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-lg",
                            activeService.is_warranty
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          )}
                        >
                          {activeService.is_warranty ? (
                            <ShieldCheck className="size-4.5" />
                          ) : (
                            <ShieldX className="size-4.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            BẢO HÀNH
                          </div>
                          <div
                            className={cn(
                              "truncate text-[13.5px] font-bold",
                              activeService.is_warranty
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            )}
                          >
                            {activeService.is_warranty ? "Có" : "Không"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {activeService.description && (
                      <div className="rounded-lg border border-blue-200/70 bg-blue-50/50 p-3.5 text-[13px] leading-relaxed text-slate-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-slate-200">
                        <div
                          className="prose prose-sm max-w-none dark:prose-invert"
                          dangerouslySetInnerHTML={{
                            __html: sanitizeHtml(activeService.description),
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {activeService && (
                  <div className="space-y-1.5">
                    <div className="text-[11.5px] font-semibold text-slate-600 dark:text-slate-300">
                      Recent Completed Time
                    </div>
                    {recentCompletedLoading ? (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Loading recent completed orders...
                      </div>
                    ) : recentCompleted?.error ? (
                      <div className="text-[11px] text-rose-600 dark:text-rose-400">
                        Could not load recent completed orders.
                      </div>
                    ) : recentCompleted?.orders.length ? (
                      <>
                        <div className="flex flex-wrap gap-1.5">
                          {recentCompleted.orders.map((order, index) => (
                            <span
                              key={`${order.completed_at}-${order.quantity}-${index}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                            >
                              <Clock className="size-3 text-slate-500 dark:text-slate-400" />
                              {order.quantity.toLocaleString("en-US")} ={" "}
                              {formatRecentDuration(order.duration_seconds)}
                            </span>
                          ))}
                        </div>
                        {lastCompletedAgo && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Last completed {lastCompletedAgo}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        No recent completed orders.
                      </div>
                    )}
                  </div>
                )}

                {/* 5. Liên Kết / UID Cần Tăng + Segmented Một / Nhiều */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-[13px] font-medium text-slate-700 dark:text-slate-200">
                      <Link2 className="size-4 text-blue-600" />
                      Liên Kết / UID Cần Tăng <span className="text-rose-500">*</span>
                    </label>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[12px] dark:border-white/10 dark:bg-white/[0.04]">
                      <button
                        type="button"
                        onClick={() => setOrderMode("one")}
                        className={cn(
                          "rounded-md px-2.5 py-1 font-medium transition",
                          orderMode === "one"
                            ? "bg-white text-slate-900 shadow-2xs dark:bg-white/15 dark:text-white"
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                        )}
                      >
                        Một
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderMode("many")}
                        className={cn(
                          "rounded-md px-2.5 py-1 font-medium transition",
                          orderMode === "many"
                            ? "bg-white text-slate-900 shadow-2xs dark:bg-white/15 dark:text-white"
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                        )}
                      >
                        Nhiều
                      </button>
                    </div>
                  </div>

                  {orderMode === "one" ? (
                    <div className="flex h-10 w-full items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs transition-colors focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 dark:border-white/10 dark:bg-[#111318] dark:focus-within:border-blue-500 dark:focus-within:ring-blue-500/20">
                      <input
                        type="text"
                        value={link}
                        onChange={(e) => setLink(e.target.value)}
                        placeholder="Nhập liên kết hoặc UID cần tăng tương tác..."
                        className="h-full min-w-0 flex-1 bg-transparent px-3 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                      <div className="flex shrink-0 items-center gap-1 pr-1.5">
                        {activeService?.enable_get_uid && (
                          <button
                            type="button"
                            disabled={gettingUid}
                            onClick={handleGetUid}
                            className="inline-flex h-7.5 shrink-0 items-center gap-1 rounded-md bg-blue-50 px-2.5 text-[12px] font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-60 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                          >
                            {gettingUid ? <Spin size="small" /> : <Search className="size-3.5" />}
                            Get UID
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handlePasteClipboard}
                          className="inline-flex h-7.5 shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2.5 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-200/80 dark:bg-white/[0.08] dark:text-slate-200 dark:hover:bg-white/15"
                        >
                          <ClipboardPaste className="size-3.5" />
                          
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <textarea
                        rows={5}
                        value={linksText}
                        onChange={(e) => setLinksText(e.target.value)}
                        placeholder={
                          "Nhập mỗi liên kết trên một dòng\nhttps://example.com/post1\nhttps://example.com/post2"
                        }
                        className={textareaBaseClass}
                      />
                      <div className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                        Nhập mỗi liên kết trên một dòng. Tổng cộng:{" "}
                        <strong className="text-blue-600">{linkLines.length}</strong> liên kết
                      </div>
                    </div>
                  )}
                </div>

                {/* 5b. Chọn cảm xúc (khi dịch vụ bật Cảm xúc) */}
                {activeService?.enable_reaction && (
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-200">
                      Chọn loại cảm xúc <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {REACTION_OPTIONS.map((item) => {
                        const active = reaction === item.key
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => setReaction(item.key)}
                            className={cn(
                              "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[13px] font-semibold transition",
                              active
                                ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-500/15 dark:border-blue-500 dark:bg-blue-500/15 dark:text-blue-300"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-[#14161b] dark:text-slate-200 dark:hover:border-white/20"
                            )}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt={item.label}
                              className="size-6 shrink-0 object-contain"
                            />
                            <span>{item.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* 6. Dynamic fields theo service.type của Laravel */}
                {needsCommentUsername && (
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-200">
                      Username chủ bình luận <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={commentUsername}
                      onChange={(e) => setCommentUsername(e.target.value)}
                      placeholder="Nhập username của người sở hữu bình luận..."
                      className={inputBaseClass}
                    />
                  </div>
                )}

                {isCommentMode && (
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-200">
                      Nhập mỗi dòng là một bình luận <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={5}
                      value={commentsText}
                      onChange={(e) => setCommentsText(e.target.value)}
                      placeholder={"Nhập mỗi comment trên một dòng\nMỗi dòng = 1 comment"}
                      className={textareaBaseClass}
                    />
                    <div className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                      Số lượng comment (tự động):{" "}
                      <strong className="text-blue-600">{commentLines.length}</strong> — Mỗi dòng =
                      1 comment
                    </div>
                  </div>
                )}

                {/* 7. Số Lượng */}
                {!isCommentMode && (
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-200">
                      Số Lượng <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={activeService?.min_qty || 1}
                      max={activeService?.max_qty || 10000000}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value || 0))}
                      className={inputBaseClass}
                    />
                    <div className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                      Tối thiểu:{" "}
                      <strong>{(activeService?.min_qty || 0).toLocaleString("vi-VN")}</strong> - Tối
                      đa: <strong>{(activeService?.max_qty || 0).toLocaleString("vi-VN")}</strong>
                    </div>
                  </div>
                )}

                {/* 8. Order Summary Box */}
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-slate-800 dark:text-slate-100">
                      Tổng tiền cần thanh toán:
                    </span>
                    <span className="text-[22px] font-extrabold tracking-tight text-blue-600 dark:text-blue-400">
                      {formatVnd(grandTotal)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-slate-500 dark:text-slate-400">
                    <span>
                      Số dư hiện tại:{" "}
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {formatVnd(user?.balance || 0)}
                      </strong>
                    </span>
                    {orderMode === "many" && linkCount > 1 && (
                      <span>
                        {linkCount} đơn × {formatVnd(singleOrderTotal)}
                      </span>
                    )}
                  </div>
                </div>

                {/* 9. Đặt lịch chạy & Đặt hàng lặp lại (shadcn switches) */}
                <div className="space-y-3 pt-1">
                  <div>
                    <ShadcnSwitch
                      checked={scheduleEnabled}
                      onChange={setScheduleEnabled}
                      label="Đặt lịch chạy (Múi giờ: Asia/Ho_Chi_Minh)"
                    />
                  </div>
                  {scheduleEnabled && (
                    <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                      <label className="mb-1 flex items-center gap-1.5 text-[12.5px] font-medium text-slate-600 dark:text-slate-300">
                        <Calendar className="size-3.5 text-blue-600" />
                        Chọn ngày và giờ chạy
                      </label>
                      <input
                        type="datetime-local"
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className={inputBaseClass}
                      />
                    </div>
                  )}

                  <div>
                    <ShadcnSwitch
                      checked={repeatEnabled}
                      onChange={setRepeatEnabled}
                      label="Đặt hàng lặp lại"
                    />
                  </div>
                  {repeatEnabled && (
                    <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 sm:grid-cols-2 dark:border-white/10 dark:bg-white/[0.03]">
                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300">
                          Số lượng lặp
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          value={repeatCount}
                          onChange={(e) => setRepeatCount(Number(e.target.value || 1))}
                          className={inputBaseClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300">
                          Giãn cách (phút)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={repeatInterval}
                          onChange={(e) => setRepeatInterval(Number(e.target.value || 0))}
                          className={inputBaseClass}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 10. Submit Button (shadcn primary button) */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-[14px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShoppingCart className="size-4" />
                  )}
                  {submitting ? "Đang tạo đơn..." : "Đặt Hàng"}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN (4 cols): Thông Tin Tài Khoản + Tiện ích nhanh */}
          <div className="space-y-4 lg:col-span-4">
            {/* Card 1: Thông Tin Tài Khoản */}
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.07]">
                <h2 className="flex items-center gap-2 text-[15px] font-bold text-slate-900 dark:text-slate-100">
                  <UserIcon className="size-4.5 text-blue-600 dark:text-blue-400" />
                  Thông Tin Tài Khoản
                </h2>
              </div>

              <div className="p-5">
                {!user && loading ? (
                  <div className="flex min-h-[140px] items-center justify-center">
                    <Spin />
                  </div>
                ) : (
                  <>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      user?.avatar_url ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user?.name || user?.username || "User"
                      )}&background=2563eb&color=ffffff&bold=true`
                    }
                    alt={user?.name || "User"}
                    className="size-12 rounded-full object-cover ring-2 ring-blue-500/20"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[14.5px] font-bold text-slate-900 dark:text-slate-100">
                      {user?.name || "Khách"}
                    </div>
                    <div className="truncate text-[12.5px] text-slate-500 dark:text-slate-400">
                      @{user?.username || "chua_dang_nhap"}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-2xs dark:bg-blue-500/15 dark:text-blue-400">
                      <Wallet className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">Số dư</div>
                      <div className="truncate text-[12.5px] font-bold text-slate-900 dark:text-slate-100">
                        {formatVnd(user?.balance || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-emerald-600 shadow-2xs dark:bg-emerald-500/15 dark:text-emerald-400">
                      <CreditCard className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        Tổng nạp
                      </div>
                      <div className="truncate text-[12.5px] font-bold text-slate-900 dark:text-slate-100">
                        {formatVnd(user?.total_deposited || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-amber-500 shadow-2xs dark:bg-amber-500/15 dark:text-amber-400">
                      <ShieldCheck className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        Cấp bậc
                      </div>
                      <div className="truncate text-[12.5px] font-bold text-amber-600 dark:text-amber-400">
                        {levelDisplay}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-sky-600 shadow-2xs dark:bg-sky-500/15 dark:text-sky-400">
                      <Calendar className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        Tháng này
                      </div>
                      <div className="truncate text-[12.5px] font-bold text-slate-900 dark:text-slate-100">
                        {formatVnd(monthDeposit)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/recharge"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[13px] font-semibold text-white transition hover:bg-blue-700"
                  >
                    <CreditCard className="size-3.5" />
                    Nạp tiền
                  </Link>
                  <Link
                    href="/profile"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                  >
                    <UserIcon className="size-3.5" />
                    Tài khoản
                  </Link>
                </div>
                  </>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.07]">
                <h3 className="text-[13.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-slate-100">
                  Thông Tin Dịch Vụ
                </h3>
              </div>
              {activeService ? (
                <div className="grid grid-cols-2 gap-2 p-3">
                  {serviceInfoItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 dark:border-white/10 dark:bg-[#15171c]"
                    >
                      <div
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-md",
                          item.iconClass
                        )}
                      >
                        {item.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                          {item.label}
                        </div>
                        <div className="truncate text-[12px] font-bold text-slate-900 dark:text-slate-100">
                          {item.value}
                        </div>
                      </div>
                      {item.copyable && (
                        <button
                          type="button"
                          onClick={copyServiceId}
                          aria-label="Sao chép Service ID"
                          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-blue-400"
                        >
                          <Copy className="size-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-[12px] text-slate-500 dark:text-slate-400">
                  Chọn dịch vụ để xem thông tin.
                </div>
              )}
            </div>

            {/* Card 2: LƯU Ý MUA HÀNG */}
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]">
              <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.07]">
                <AlertTriangle className="size-4 text-amber-500" />
                <h3 className="text-[13.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-slate-100">
                  Lưu ý mua hàng
                </h3>
              </div>

              <div className="divide-y divide-slate-100 text-[13px] leading-relaxed text-slate-600 dark:divide-white/[0.06] dark:text-slate-300">
                {/* 1. Quy định quan trọng */}
                <div className="space-y-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert className="size-5 shrink-0 text-amber-500" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      {pick(
                        "Important Rules — Please read carefully before using our services",
                        "Quy định quan trọng — Vui lòng đọc kỹ trước khi sử dụng dịch vụ"
                      )}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5 pl-1">
                    <Ban className="mt-0.5 size-4 shrink-0 text-rose-500" />
                    <p>
                      {pick(
                        "Strictly prohibited from placing orders for content that violates the law, involves sensitive political issues, adult/explicit material, violence, incitement, discrimination, or any content prohibited by applicable laws and platform policies.",
                        "Nghiêm cấm tuyệt đối mọi hành vi buff hoặc tạo đơn hàng có nội dung vi phạm pháp luật, liên quan đến chính trị nhạy cảm, đồi trụy, bạo lực, kích động, phân biệt đối xử hoặc bất kỳ nội dung nào bị cấm theo quy định của pháp luật Việt Nam và chính sách hệ thống."
                      )}
                    </p>
                  </div>

                  <p className="pl-1 text-slate-500 dark:text-slate-400">
                    {pick(
                      "Intentionally using the system to boost engagement for such content will result in strict enforcement actions, including but not limited to:",
                      "Việc cố ý sử dụng hệ thống để tăng tương tác cho các nội dung trên sẽ dẫn đến các biện pháp xử lý nghiêm khắc, bao gồm nhưng không giới hạn:"
                    )}
                  </p>

                  <ul className="space-y-2 pl-1">
                    <li className="flex items-start gap-2.5">
                      <XCircle className="mt-0.5 size-4 shrink-0 text-rose-500" />
                      <span>
                        {pick(
                          "Forfeiture of full account balance without prior notice.",
                          "Trừ toàn bộ số dư tài khoản mà không cần báo trước."
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Lock className="mt-0.5 size-4 shrink-0 text-rose-500" />
                      <span>
                        {pick(
                          "Permanent account ban and prohibition from creating new accounts.",
                          "Khóa tài khoản vĩnh viễn và cấm mọi hành vi tạo tài khoản mới."
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FileWarning className="mt-0.5 size-4 shrink-0 text-rose-500" />
                      <span>
                        {pick(
                          "Full legal liability if the content is severe or causes harm.",
                          "Chịu trách nhiệm trước pháp luật nếu nội dung mang tính chất nghiêm trọng hoặc gây hậu quả."
                        )}
                      </span>
                    </li>
                  </ul>
                </div>

                {/* 2. Về việc đặt đơn ở nhiều nơi cùng lúc */}
                <div className="space-y-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <RefreshCw className="size-5 shrink-0 text-amber-500" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      {pick(
                        "About Ordering From Multiple Panels Simultaneously",
                        "Về việc đặt đơn ở nhiều nơi cùng lúc"
                      )}
                    </span>
                  </div>

                  <p className="pl-1 text-slate-500 dark:text-slate-400">
                    {pick(
                      "If an order is currently being processed and you place another order for the same link on another panel, or stack overlapping orders for the same content, it may cause:",
                      "Nếu đơn hàng đang được hệ thống xử lý mà bạn vẫn tiếp tục đặt cùng một link ở các hệ thống khác, hoặc đặt nhiều đơn chồng lên nhau cho cùng một nội dung, rất dễ xảy ra tình trạng:"
                    )}
                  </p>

                  <ul className="space-y-2 pl-1">
                    <li className="flex items-start gap-2.5">
                      <Activity className="mt-0.5 size-4 shrink-0 text-amber-500" />
                      <span>
                        {pick(
                          "Uneven delivery counts across providers.",
                          "Số lượng tăng không đều giữa các bên."
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Activity className="mt-0.5 size-4 shrink-0 text-amber-500" />
                      <span>
                        {pick(
                          "Shortfall compared to expected quantity.",
                          "Bị hụt, thiếu số lượng so với dự tính."
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Activity className="mt-0.5 size-4 shrink-0 text-amber-500" />
                      <span>
                        {pick(
                          "Difficult to reconcile due to constantly changing metrics.",
                          "Khó đối soát vì dữ liệu bị thay đổi liên tục."
                        )}
                      </span>
                    </li>
                  </ul>

                  <div className="flex items-start gap-2 pt-0.5">
                    <ArrowRight className="mt-1 size-4 shrink-0 text-blue-500" />
                    <p className="text-slate-700 dark:text-slate-200">
                      {pick("In such cases, the system is ", "Trong những trường hợp này, hệ thống ")}
                      <strong className="text-slate-900 dark:text-white">
                        {pick("not responsible", "không chịu trách nhiệm")}
                      </strong>
                      {pick(
                        " for resolving, refunding, or refilling the difference. Please avoid placing duplicate orders for the best results.",
                        " giải quyết, hoàn tiền hoặc bù số lượng. Vui lòng tránh đặt đơn trùng lặp để đảm bảo hiệu quả tốt nhất."
                      )}
                    </p>
                  </div>
                </div>

                {/* 3. Đặt sai thông tin */}
                <div className="flex items-start gap-2.5 p-5">
                  <Info className="mt-0.5 size-5 shrink-0 text-blue-500" />
                  <p className="text-slate-700 dark:text-slate-200">
                    {pick(
                      "Orders placed with incorrect details (wrong link, wrong ID, invalid settings) or modified while running are ",
                      "Đơn đặt sai thông tin như sai link, sai ID, sai thông số cấu hình hoặc tự ý chỉnh sửa trong khi hệ thống đang chạy sẽ "
                    )}
                    <strong className="text-slate-900 dark:text-white">
                      {pick("non-refundable", "không được hoàn tiền")}
                    </strong>
                    {pick(
                      " as the error originates from the user.",
                      " vì lỗi xuất phát từ phía người dùng."
                    )}
                  </p>
                </div>

                {/* 4. Hỗ trợ khi có lỗi phát sinh */}
                <div className="space-y-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <Settings className="size-5 shrink-0 text-emerald-500" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      {pick("Support When Issues Occur", "Hỗ trợ khi có lỗi phát sinh")}
                    </span>
                  </div>

                  <p className="pl-1 text-slate-500 dark:text-slate-400">
                    {pick(
                      "If a system issue occurs, we will investigate and assist you. Please make sure to provide:",
                      "Nếu có lỗi phát sinh từ hệ thống, chúng tôi sẽ kiểm tra và hỗ trợ xử lý. Vui lòng đảm bảo cung cấp đầy đủ:"
                    )}
                  </p>

                  <ul className="space-y-2 pl-1">
                    <li className="flex items-center gap-2.5">
                      <Link2 className="size-4 shrink-0 text-slate-400" />
                      <span>{pick("Order link", "Link đơn hàng")}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <FileText className="size-4 shrink-0 text-slate-400" />
                      <span>
                        {pick(
                          "Proof of issue (screenshot or video if available)",
                          "Bằng chứng lỗi (ảnh chụp màn hình, video nếu có)"
                        )}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Clock className="size-4 shrink-0 text-slate-400" />
                      <span>{pick("Order start time", "Thời gian bắt đầu chạy")}</span>
                    </li>
                  </ul>
                </div>

                {/* 5. Kênh hỗ trợ chính thức */}
                <div className="space-y-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <MessageCircle className="size-5 shrink-0 text-blue-500" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      {pick("Official Support Channels", "Kênh hỗ trợ chính thức")}
                    </span>
                  </div>

                  <ul className="space-y-2 pl-1">
                    <li className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 size-4 shrink-0 text-slate-400" />
                      <span>
                        {pick("Click the ", "Nhấn nút ")}
                        <strong className="text-slate-900 dark:text-white">
                          {pick("Support", "Hỗ trợ")}
                        </strong>
                        {pick(
                          " button in the bottom-right corner to send a quick request.",
                          " ở góc phải màn hình để gửi yêu cầu nhanh."
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <PhoneCall className="mt-0.5 size-4 shrink-0 text-slate-400" />
                      <span>
                        {pick("Visit ", "Truy cập mục ")}
                        <Link
                          href="/tickets"
                          className="font-bold text-slate-900 underline-offset-2 hover:text-blue-600 hover:underline dark:text-white dark:hover:text-blue-400"
                        >
                          {pick("Contact Support", "Liên hệ hỗ trợ")}
                        </Link>
                        {pick(
                          " to get assistance from our admin team.",
                          " để nhận sự trợ giúp từ đội ngũ admin."
                        )}
                      </span>
                    </li>
                  </ul>

                  <p className="pt-2 text-center text-[12px] text-slate-400 dark:text-slate-500">
                    {pick(
                      "We strive to deliver the best experience for our customers. Following these guidelines helps keep the platform stable, safe, and effective for everyone.",
                      "Chúng tôi luôn nỗ lực đem lại trải nghiệm tốt nhất cho khách hàng. Việc tuân thủ đúng quy định sẽ giúp hệ thống hoạt động ổn định, an toàn và hiệu quả cho tất cả người dùng."
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Xác nhận đặt hàng */}
      <Modal
        open={confirmModalOpen}
        onCancel={() => {
          if (!submitting) setConfirmModalOpen(false)
        }}
        centered
        mask={{ closable: !submitting }}
        width={480}
        title={
          <span className="flex items-center gap-2 text-[15.5px] font-bold">
            <ShoppingCart className="size-4.5 text-blue-600" />
            Xác nhận đặt hàng
          </span>
        }
        footer={
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConfirmModalOpen(false)}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void confirmCreateOrder()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="size-4" />
              {submitting ? "Đang xử lý..." : "Xác nhận đặt hàng"}
            </button>
          </div>
        }
      >
        {activeService && (
          <div className="space-y-3 pt-2 text-[13px]">
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/70 dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="flex items-start justify-between gap-3 px-3.5 py-2.5">
                <span className="shrink-0 text-slate-500 dark:text-slate-400">Dịch vụ</span>
                <span className="text-right font-semibold text-slate-900 dark:text-white">
                  <span className="mr-1.5 inline-flex rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">
                    {getServiceDisplayId(activeService)}
                  </span>
                  {activeService.name}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3 px-3.5 py-2.5">
                <span className="shrink-0 text-slate-500 dark:text-slate-400">
                  {orderMode === "many" ? "Số đường dẫn" : "Link / UID"}
                </span>
                <span className="max-w-[270px] truncate text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {orderMode === "many"
                    ? `${linkLines.length} đường dẫn`
                    : link.trim()}
                </span>
              </div>

              {activeService.enable_reaction && (
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Cảm xúc</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {REACTION_OPTIONS.find((r) => r.key === reaction)?.label || reaction}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="text-slate-500 dark:text-slate-400">Số lượng</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {effectiveQuantity.toLocaleString("vi-VN")}
                  {orderMode === "many" && linkLines.length > 1
                    ? ` × ${linkLines.length} đơn`
                    : ""}
                </span>
              </div>

              {repeatEnabled && repeatCount > 1 && (
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Lặp lại đơn</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {repeatCount} lần (cách {repeatInterval} phút)
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                <span className="font-bold text-slate-900 dark:text-white">Tổng thanh toán</span>
                <span className="font-mono text-[16px] font-extrabold text-blue-600 dark:text-blue-400">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            {user && (
              <div className="flex items-center justify-between rounded-lg bg-blue-50/70 px-3.5 py-2 text-[12.5px] dark:bg-blue-500/10">
                <span className="text-slate-600 dark:text-slate-300">Số dư hiện tại</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatPrice(user.balance)}
                </span>
              </div>
            )}

            <p className="text-[12px] text-slate-500 dark:text-slate-400">
              Vui lòng kiểm tra kỹ đường dẫn và số lượng trước khi bấm xác nhận. Đơn hàng sẽ được
              gửi lên hệ thống ngay lập tức.
            </p>
          </div>
        )}
      </Modal>

      {/* Modal Lưu ý mua hàng (1:1 ảnh mẫu) */}
      <Modal
        open={noticeModalOpen}
        onCancel={() => setNoticeModalOpen(false)}
        centered
        width={780}
        title={
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-orange-200/80 bg-orange-50 text-orange-500 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-400">
              <AlertTriangle className="size-4" />
            </span>
            <span className="text-[16px] font-bold text-slate-900 dark:text-white">
              Lưu ý mua hàng
            </span>
          </div>
        }
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setNoticeModalOpen(false)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 text-[13.5px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/10"
            >
              <XCircle className="size-4 text-slate-500 dark:text-slate-400" />
              Đóng
            </button>
            <button
              type="button"
              onClick={() => setNoticeModalOpen(false)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-5 text-[13.5px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <Check className="size-4" />
              Đã hiểu, tiếp tục đặt đơn
            </button>
          </div>
        }
      >
        <div className="max-h-[68vh] space-y-5 overflow-y-auto pt-2 pr-1 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
          {/* 1. Quy định quan trọng */}
          <div className="space-y-2.5">
            <h4 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
              <ShieldAlert className="size-4 shrink-0 text-rose-500" />
              {pick(
                "Important Rules — Please read carefully before using our services",
                "Quy định quan trọng — Vui lòng đọc kỹ trước khi sử dụng dịch vụ"
              )}
            </h4>
            <p>
              {pick(
                "Strictly prohibited from placing orders for content that violates the law, involves sensitive political issues, adult/explicit material, violence, incitement, discrimination, or any content prohibited by applicable laws and platform policies.",
                "Nghiêm cấm tuyệt đối mọi hành vi buff hoặc tạo đơn hàng có nội dung vi phạm pháp luật, liên quan đến chính trị nhạy cảm, đồi trụy, bạo lực, kích động, phân biệt đối xử hoặc bất kỳ nội dung nào bị cấm theo quy định của pháp luật Việt Nam và chính sách hệ thống."
              )}
            </p>
            <p>
              {pick(
                "Intentionally using the system for the above content may result in:",
                "Việc cố ý sử dụng hệ thống cho các nội dung trên có thể dẫn đến:"
              )}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400">
                  <AlertTriangle className="size-3.5" />
                </span>
                <span>
                  {pick(
                    "Forfeiture of full account balance without prior notice.",
                    "Trừ toàn bộ số dư tài khoản mà không cần báo trước."
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400">
                  <AlertTriangle className="size-3.5" />
                </span>
                <span>
                  {pick(
                    "Permanent account ban and prohibition from creating new accounts.",
                    "Khóa tài khoản vĩnh viễn và cấm mọi hành vi tạo tài khoản mới."
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400">
                  <AlertTriangle className="size-3.5" />
                </span>
                <span>
                  {pick(
                    "Full legal liability if the content is severe or causes harm.",
                    "Chịu trách nhiệm trước pháp luật nếu nội dung mang tính chất nghiêm trọng hoặc gây hậu quả."
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Về việc đặt đơn ở nhiều nơi cùng lúc */}
          <div className="space-y-2.5">
            <h4 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
              <AlertCircle className="size-4 shrink-0 text-amber-500" />
              {pick(
                "About Ordering From Multiple Panels Simultaneously",
                "Về việc đặt đơn ở nhiều nơi cùng lúc"
              )}
            </h4>
            <p>
              {pick(
                "If an order is currently being processed and you place another order for the same link on another panel, or stack overlapping orders for the same content, it may cause:",
                "Nếu đơn hàng đang được hệ thống xử lý mà bạn vẫn tiếp tục đặt cùng một link ở các hệ thống khác, hoặc đặt nhiều đơn chồng lên nhau cho cùng một nội dung, rất dễ xảy ra tình trạng:"
              )}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400">
                  <Info className="size-3.5" />
                </span>
                <span>
                  {pick(
                    "Uneven delivery counts across providers.",
                    "Số lượng tăng không đều giữa các bên."
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400">
                  <Info className="size-3.5" />
                </span>
                <span>
                  {pick(
                    "Shortfall compared to expected quantity.",
                    "Bị hụt, thiếu số lượng so với dự tính."
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400">
                  <Info className="size-3.5" />
                </span>
                <span>
                  {pick(
                    "Difficult to reconcile due to constantly changing metrics.",
                    "Khó đối soát vì dữ liệu bị thay đổi liên tục."
                  )}
                </span>
              </div>
            </div>
            <p>
              {pick("In such cases, the system is ", "Trong những trường hợp này, hệ thống ")}
              <strong className="text-slate-900 dark:text-white">
                {pick("not responsible", "không chịu trách nhiệm")}
              </strong>
              {pick(
                " for resolving, refunding, or refilling the difference. Please avoid placing duplicate orders for the best results.",
                " giải quyết, hoàn tiền hoặc bù số lượng. Vui lòng tránh đặt đơn trùng lặp để đảm bảo hiệu quả tốt nhất."
              )}
            </p>
          </div>

          {/* 3. Đơn đặt sai thông tin */}
          <div className="space-y-2">
            <h4 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
              <Info className="size-4 shrink-0 text-blue-500" />
              {pick("Incorrectly Configured Orders", "Đơn đặt sai thông tin")}
            </h4>
            <p>
              {pick(
                "Orders placed with a wrong link, wrong ID, invalid settings, or modified while running are ",
                "Đơn đặt sai link, sai ID, sai thông số cấu hình hoặc tự ý chỉnh sửa trong khi hệ thống đang chạy sẽ "
              )}
              <strong className="text-slate-900 dark:text-white">
                {pick("non-refundable", "không được hoàn tiền")}
              </strong>
              {pick(
                " due to user input errors. Please double-check carefully before confirming your order.",
                " vì lỗi xuất phát từ phía người dùng. Vui lòng kiểm tra kỹ trước khi xác nhận đặt đơn."
              )}
            </p>
          </div>

          {/* 4. Hỗ trợ khi có lỗi phát sinh */}
          <div className="space-y-2.5">
            <h4 className="flex items-center gap-2 text-[14.5px] font-bold text-slate-900 dark:text-white">
              <Headphones className="size-4 shrink-0 text-emerald-500" />
              {pick("Support When Issues Occur", "Hỗ trợ khi có lỗi phát sinh")}
            </h4>
            <p>
              {pick(
                "If a system issue occurs, we will investigate and assist you. Please provide:",
                "Nếu có lỗi phát sinh từ hệ thống, chúng tôi sẽ kiểm tra và hỗ trợ xử lý. Vui lòng cung cấp đầy đủ:"
              )}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500 dark:bg-blue-500/15 dark:text-blue-400">
                  <Info className="size-3.5" />
                </span>
                <span>{pick("Order link.", "Link đơn hàng.")}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500 dark:bg-blue-500/15 dark:text-blue-400">
                  <Info className="size-3.5" />
                </span>
                <span>
                  {pick(
                    "Proof of issue (screenshot or video if available).",
                    "Bằng chứng lỗi (ảnh chụp màn hình, video nếu có)."
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500 dark:bg-blue-500/15 dark:text-blue-400">
                  <Info className="size-3.5" />
                </span>
                <span>{pick("Order start time.", "Thời gian bắt đầu chạy.")}</span>
              </div>
            </div>

            <div className="pt-1 font-bold text-slate-900 dark:text-white">
              {pick("Official Support Channels:", "Kênh hỗ trợ chính thức:")}
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <MessageCircle className="size-3.5" />
                </span>
                <span>
                  {pick("Click the ", "Nhấn nút ")}
                  <strong className="text-slate-900 dark:text-white">
                    {pick("Support", "Hỗ trợ")}
                  </strong>
                  {pick(
                    " button in the bottom-right corner to send a quick request.",
                    " ở góc phải màn hình để gửi yêu cầu nhanh."
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <PhoneCall className="size-3.5" />
                </span>
                <span>
                  {pick("Visit ", "Truy cập mục ")}
                  <Link
                    href="/tickets"
                    onClick={() => setNoticeModalOpen(false)}
                    className="font-bold text-slate-900 underline-offset-2 hover:text-blue-600 hover:underline dark:text-white dark:hover:text-blue-400"
                  >
                    {pick("Contact Support", "Liên hệ hỗ trợ")}
                  </Link>
                  {pick(
                    " to get assistance from our admin team.",
                    " để nhận sự trợ giúp từ đội ngũ admin."
                  )}
                </span>
              </div>
            </div>

            <p className="pt-1 text-[12px] text-slate-400 dark:text-slate-500">
              {pick(
                "Following these guidelines helps keep the platform stable, safe, and effective for all users.",
                "Việc tuân thủ đúng quy định sẽ giúp hệ thống hoạt động ổn định, an toàn và hiệu quả cho tất cả người dùng."
              )}
            </p>
          </div>
        </div>
      </Modal>
    </AppLayout>
  )
}
