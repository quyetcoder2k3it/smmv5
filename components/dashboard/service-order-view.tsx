"use client"

import { laravelApiFetch, peekLaravelApiCache } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import { Modal, Popover, Progress, Skeleton, Spin, Tag, Tooltip } from "antd"
import { AppLayout } from "@/components/dashboard/app-layout"
import { AdminAttributeBadges } from "@/components/ui/admin-attribute-badges"
import { AppTable } from "@/components/ui/app-table"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import DOMPurify from "isomorphic-dompurify"
import { formatDateTime, formatServerPriceBadge, formatVnd, type SessionUser } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  ArrowLeft,
  CheckCircle2,
  ShoppingCart,
  ListOrdered,
  Globe,
  ChevronDown,
  ChevronRight,
  Link2,
  ClipboardPaste,
  Search,
  BarChart3,
  Wallet,
  CreditCard,
  Activity,
  Package,
  Headphones,
  Lightbulb,
  Zap,
  ShieldCheck,
  Info,
  X,
  RefreshCw,
  Eye,
  Copy,
  RotateCcw,
  CircleDollarSign,
  Timer,
  Server as ServerIcon,
  ArrowDownCircle,
  ArrowUpCircle,
  AlertTriangle,
  Clock,
  Send,
  MessageCircle,
} from "lucide-react"

interface Platform {
  id: number
  name: string
  slug: string
  color: string
}
interface Service {
  id: number
  platform_id: number
  name: string
  slug: string
  note: string | null
}
interface ServerBadge {
  text: string
  icon?: string
  bg?: string
  color?: string
}

interface Server {
  id: number
  custom_id?: string | number | null
  service_id: number
  server_code: string
  name: string
  description: string | null
  attributes?: string | null
  enable_get_uid?: boolean
  price_per_unit: number
  min_qty: number
  max_qty: number
  speed_badge: string | null
  warranty_days: number
  settings_json?: string | null
  status: string
}

const SERVER_BADGE_ICONS: Record<string, string> = {
  flame: "🔥 ",
  bolt: "⚡ ",
  shield: "🛡️ ",
  star: "⭐ ",
  none: "",
}

function parseServerBadges(raw?: string | null): ServerBadge[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (parsed && Array.isArray(parsed.server_badges)) {
      return parsed.server_badges
    }
    return []
  } catch {
    return []
  }
}

function isServerGetUidEnabled(raw?: string | null): boolean {
  if (!raw) return false
  try {
    const parsed = JSON.parse(raw)
    return (
      parsed?.get_uid?.status === "active" ||
      parsed?.object_id?.["get-uid"] === true ||
      parsed?.object_id?.["get-uid"] === "active"
    )
  } catch {
    return false
  }
}

function isServerReactionEnabled(raw?: string | null): boolean {
  if (!raw) return false
  try {
    const parsed = JSON.parse(raw)
    return parsed?.reaction?.status === "active"
  } catch {
    return false
  }
}

const REACTION_OPTIONS = [
  { key: "like", label: "Thích", img: "/pack/reaction/like.png" },
  { key: "love", label: "Yêu Thích", img: "/pack/reaction/love.png" },
  { key: "care", label: "Thương thương", img: "/pack/reaction/care.png" },
  { key: "haha", label: "Haha", img: "/pack/reaction/haha.png" },
  { key: "wow", label: "Wow", img: "/pack/reaction/wow.png" },
  { key: "sad", label: "Buồn", img: "/pack/reaction/sad.png" },
  { key: "angry", label: "Tức giận", img: "/pack/reaction/angry.png" },
]

function isServerCommentMode(
  server?: (Server & { service_type?: string | null }) | null,
  _service?: Service | null
): boolean {
  if (!server) return false
  // Lấy chính xác theo service.type của Laravel (ClientOrderController)
  if (server.service_type) {
    return (
      server.service_type === "Custom Comments" ||
      server.service_type === "Custom Comments Package" ||
      server.service_type === "Comment Replies"
    )
  }
  if (server.settings_json) {
    try {
      const parsed = JSON.parse(server.settings_json)
      if (parsed?.comment?.status === "active") return true
      if (parsed?.comment?.status === "inactive" && parsed?.comment?._explicit) return false
    } catch {
      // ignore invalid JSON
    }
  }
  return false
}
interface Coupon {
  code: string
  discount_percent: number
}
interface SupportContact {
  support_telegram: string | null
  support_zalo: string | null
}

function telegramHref(value: string | null): string {
  if (!value) return "#"
  if (/^https?:\/\//i.test(value)) return value
  return `https://t.me/${value.replace(/^@/, "").trim()}`
}

function zaloHref(value: string | null): string {
  if (!value) return "#"
  if (/^https?:\/\//i.test(value)) return value
  return `https://zalo.me/${value.replace(/\s+/g, "")}`
}

function contactLabel(value: string | null, type: "telegram" | "zalo"): string {
  if (!value) return "Chưa cấu hình"
  return type === "telegram"
    ? value.replace(/^https?:\/\/(www\.)?t\.me\//i, "@").replace(/^@@/, "@")
    : value.replace(/^https?:\/\/(www\.)?zalo\.me\//i, "")
}
interface OrderItem {
  id: number
  order_code: string
  provider_order_id?: string | null
  service_id?: number
  server_id?: number
  service_name: string
  server_code: string
  server_name?: string
  target_link: string
  quantity: number
  start_count: number
  remains: number
  unit_price?: number
  total_price: number
  note_admin?: string | null
  comments?: string | null
  reaction?: string | null
  child_username?: string | null
  child_domain?: string | null
  is_refund?: number
  is_warranty?: number
  is_extend?: number
  status: string
  created_at: string
}

const ORDER_STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  pending: {
    label: "Chờ xử lý",
    cls: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  },
  processing: {
    label: "Đang chạy",
    cls: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  },
  in_progress: {
    label: "Đang chạy",
    cls: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  },
  "in progress": {
    label: "Đang chạy",
    cls: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  },
  running: {
    label: "Đang chạy",
    cls: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  },
  completed: {
    label: "Hoàn thành",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  partial: {
    label: "Hoàn thành 1 phần",
    cls: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  cancelled: {
    label: "Đã hủy",
    cls: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
  },
  canceled: {
    label: "Đã hủy",
    cls: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
  },
  refunded: {
    label: "Đã hoàn tiền",
    cls: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
  },
}

export function ServiceOrderView({
  platformSlug,
  serviceSlug,
}: {
  platformSlug?: string | null
  serviceSlug?: string | null
}) {
  const messageApi = useNotify()
  const modalApi = useConfirmModal()
  const [pageTab, setPageTab] = React.useState<"create" | "view">("create")
  const [viewingOrder, setViewingOrder] = React.useState<OrderItem | null>(null)
  const [user, setUser] = React.useState<SessionUser | null>(null)
  const [supportContact, setSupportContact] = React.useState<SupportContact>({
    support_telegram: null,
    support_zalo: null,
  })
  const initialCatalog = React.useMemo(
    () =>
      peekLaravelApiCache<{
        platforms?: Platform[]
        services?: Service[]
        servers?: Server[]
        coupons?: Coupon[]
      }>("/services"),
    []
  )
  const initialPlatforms = initialCatalog?.platforms || []
  const initialServices = initialCatalog?.services || []
  const initialServers = initialCatalog?.servers || []
  const initialMatchedPlatform =
    initialPlatforms.find((p) => p.slug === platformSlug) || initialPlatforms[0]
  const initialMatchedService = initialMatchedPlatform
    ? initialServices.find(
        (s) => s.platform_id === initialMatchedPlatform.id && s.slug === serviceSlug
      ) || initialServices.find((s) => s.platform_id === initialMatchedPlatform.id)
    : undefined
  const initialMatchedServer = initialMatchedService
    ? initialServers.find((sv) => sv.service_id === initialMatchedService.id)
    : undefined

  const [platforms, setPlatforms] = React.useState<Platform[]>(initialPlatforms)
  const [services, setServices] = React.useState<Service[]>(initialServices)
  const [servers, setServers] = React.useState<Server[]>(initialServers)
  const [coupons, setCoupons] = React.useState<Coupon[]>(initialCatalog?.coupons || [])
  const [selectedOrderRowKeys, setSelectedOrderRowKeys] = React.useState<React.Key[]>([])
  const [recentOrders, setRecentOrders] = React.useState<OrderItem[]>([])

  const [selectedPlatform, setSelectedPlatform] = React.useState<number>(
    initialMatchedPlatform?.id || 0
  )
  const [selectedService, setSelectedService] = React.useState<number>(
    initialMatchedService?.id || 0
  )
  const [selectedServer, setSelectedServer] = React.useState<number>(
    initialMatchedServer?.id || 0
  )

  const [objectId, setObjectId] = React.useState("")
  const [multiBuy, setMultiBuy] = React.useState(false)
  const [multiLinksText, setMultiLinksText] = React.useState("")
  const [gettingUid, setGettingUid] = React.useState(false)
  const [quantity, setQuantity] = React.useState(
    initialMatchedServer ? Math.max(initialMatchedServer.min_qty, 1000) : 1000
  )
  const [commentsText, setCommentsText] = React.useState("")
  const [selectedReaction, setSelectedReaction] = React.useState("like")
  const [couponCode, setCouponCode] = React.useState("")
  const [appliedCoupon, setAppliedCoupon] = React.useState<Coupon | null>(null)
  const [note, setNote] = React.useState("")

  const [cbSchedule, setCbSchedule] = React.useState(false)
  const [timeOrder, setTimeOrder] = React.useState("")
  const [cbLoop, setCbLoop] = React.useState(false)
  const [quantityLoop, setQuantityLoop] = React.useState(1)
  const [timeLoop, setTimeLoop] = React.useState(60)

  const [orderSearch, setOrderSearch] = React.useState("")
  const [loading, setLoading] = React.useState(!(initialCatalog?.platforms?.length))
  const [submitting, setSubmitting] = React.useState(false)
  const [showConfirmModal, setShowConfirmModal] = React.useState(false)
  const [showProgressModal, setShowProgressModal] = React.useState(false)
  const [progressLoading, setProgressLoading] = React.useState(false)
  const [progressData, setProgressData] = React.useState<{
    completedPercent: number
    uncompletedPercent: number
    total: number
    data: Array<{
      id: number
      timeText: string
      statusText: string
      dataText: string
      percent: number
    }>
  }>({
    completedPercent: 0,
    uncompletedPercent: 0,
    total: 0,
    data: [],
  })

  async function handleOpenProgressModal() {
    setShowProgressModal(true)
    if (!activeServer?.id) return
    setProgressLoading(true)
    try {
      const res = await laravelApiFetch(`/server-progress/${activeServer.id}?_t=${Date.now()}`, {
        cache: "no-store",
      })
      const d = await res.json()
      if (res.ok && d.status === "success") {
        setProgressData({
          completedPercent: d.completedPercent || 0,
          uncompletedPercent: d.uncompletedPercent || 0,
          total: d.total || 0,
          data: d.data || [],
        })
      }
    } catch {
      // ignore transient error
    } finally {
      setProgressLoading(false)
    }
  }

  const setToast = React.useCallback(
    (payload: { type: "ok" | "err"; text: string } | null) => {
      if (!payload) return
      if (payload.type === "ok") messageApi.success(payload.text)
      else messageApi.error(payload.text)
    },
    [messageApi]
  )

  const [refreshingOrders, setRefreshingOrders] = React.useState(false)

  const loadOrders = React.useCallback(
    async (notifyUser = false) => {
      setRefreshingOrders(true)
      try {
        const r = await laravelApiFetch(`/orders?_t=${Date.now()}`, { cache: "no-store" })
        const d = (await r.json()) as { orders?: OrderItem[]; error?: string }
        if (r.ok) {
          setRecentOrders(d.orders || [])
          if (notifyUser) messageApi.success("Đã làm mới danh sách đơn hàng!")
        } else if (notifyUser) {
          messageApi.error(d.error || "Không thể làm mới danh sách đơn hàng.")
        }
      } catch {
        if (notifyUser) messageApi.error("Lỗi kết nối máy chủ.")
      } finally {
        setRefreshingOrders(false)
      }
    },
    [messageApi]
  )

  const loadUser = React.useCallback(() => {
    laravelApiFetch("/auth/me")
      .then((r) => r.json())
      .then((d: { user?: SessionUser | null }) => setUser(d.user ?? null))
      .catch(() => { })
  }, [])

  React.useEffect(() => {
    loadUser()
    // Initial data load intentionally updates the refresh indicator inside loadOrders.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrders()

    laravelApiFetch("/settings/public")
      .then((r) => r.json())
      .then((data: { contact?: Partial<SupportContact> }) => {
        setSupportContact({
          support_telegram: data.contact?.support_telegram || null,
          support_zalo: data.contact?.support_zalo || null,
        })
      })
      .catch(() => { })

    const cachedCatalog = peekLaravelApiCache<{
      platforms?: Platform[]
      services?: Service[]
      servers?: Server[]
      coupons?: Coupon[]
    }>("/services", true)
    if (cachedCatalog?.platforms?.length) {
      setPlatforms(cachedCatalog.platforms || [])
      setServices(cachedCatalog.services || [])
      setServers(cachedCatalog.servers || [])
      setCoupons(cachedCatalog.coupons || [])
      setLoading(false)
      return
    }

    laravelApiFetch("/services")
      .then((r) => r.json())
      .then(
        (d: {
          platforms?: Platform[]
          services?: Service[]
          servers?: Server[]
          coupons?: Coupon[]
          error?: string
        }) => {
          if (d.error) {
            setToast({ type: "err", text: d.error })
            return
          }
          setPlatforms(d.platforms || [])
          setServices(d.services || [])
          setServers(d.servers || [])
          setCoupons(d.coupons || [])
        }
      )
      .catch(() => {
        setToast({
          type: "err",
          text: "Không thể tải danh sách dịch vụ. Vui lòng thử lại sau.",
        })
      })
      .finally(() => setLoading(false))
  }, [loadOrders, loadUser, setToast])

  React.useEffect(() => {
    if (platforms.length === 0) return
    const matchedP = platforms.find((p) => p.slug === platformSlug) || platforms[0]
    if (!matchedP) return
    setSelectedPlatform(matchedP.id)
    const matchedSvc =
      services.find((s) => s.platform_id === matchedP.id && s.slug === serviceSlug) ||
      services.find((s) => s.platform_id === matchedP.id)
    if (matchedSvc) {
      setSelectedService(matchedSvc.id)
      const firstSv = servers.find((sv) => sv.service_id === matchedSvc.id)
      if (firstSv) {
        setSelectedServer(firstSv.id)
        setQuantity(Math.max(firstSv.min_qty, 1000))
      }
    }
  }, [platformSlug, serviceSlug, platforms, services, servers])

  const activePlatform = platforms.find((p) => p.id === selectedPlatform)
  const filteredServers = servers.filter((sv) => sv.service_id === selectedService)
  const activeService = services.find((s) => s.id === selectedService)
  const activeServer = servers.find((sv) => sv.id === selectedServer)

  React.useEffect(() => {
    if (activePlatform && activeService) {
      document.title = `${activeService.name} - ${activePlatform.name}`
    }
  }, [activePlatform, activeService])

  const serverListRef = React.useRef<HTMLDivElement | null>(null)
  const [canScrollMoreServers, setCanScrollMoreServers] = React.useState(false)

  const checkServerListScroll = React.useCallback(() => {
    const el = serverListRef.current
    if (!el) {
      setCanScrollMoreServers(false)
      return
    }
    setCanScrollMoreServers(el.scrollHeight - el.scrollTop - el.clientHeight > 12)
  }, [])

  React.useEffect(() => {
    const id = requestAnimationFrame(checkServerListScroll)
    window.addEventListener("resize", checkServerListScroll)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener("resize", checkServerListScroll)
    }
  }, [filteredServers.length, selectedService, checkServerListScroll])

  const parsedMultiItems = React.useMemo(() => {
    if (!multiBuy) return []
    return multiLinksText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [linkPart, qtyPart] = line.split("|").map((s) => s.trim())
        const parsedQty = Number(qtyPart)
        return {
          link: linkPart,
          qty: parsedQty > 0 ? parsedQty : quantity,
        }
      })
  }, [multiBuy, multiLinksText, quantity])

  const isReactionEnabled = isServerReactionEnabled(activeServer?.settings_json)
  const isCommentMode = isServerCommentMode(activeServer, activeService)
  const commentLines = React.useMemo(
    () =>
      commentsText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    [commentsText]
  )

  const effectiveQuantity = isCommentMode
    ? commentLines.length
    : multiBuy
      ? parsedMultiItems.reduce((sum, item) => sum + item.qty, 0)
      : quantity

  const rawPayment = activeServer
    ? Number(activeServer.price_per_unit) * effectiveQuantity
    : 0
  const discountAmount = appliedCoupon
    ? Math.round((rawPayment * Number(appliedCoupon.discount_percent)) / 100)
    : 0
  const totalPayment = Math.max(0, rawPayment - discountAmount)

  const [syncingOrderId, setSyncingOrderId] = React.useState<number | null>(null)

  async function handleSyncOrder(order: OrderItem) {
    setSyncingOrderId(order.id)
    try {
      const res = await laravelApiFetch("/orders/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, action: "sync" }),
      })
      const d = (await res.json()) as { message?: string; error?: string }
      if (!res.ok) messageApi.error(d.error || "Cập nhật thất bại.")
      else {
        messageApi.success(d.message || "Đã cập nhật tiến độ!")
        loadOrders()
      }
    } catch {
      messageApi.error("Lỗi kết nối máy chủ.")
    } finally {
      setSyncingOrderId(null)
    }
  }

  function showLinkModal(link: string) {
    const isUrl = link.includes("http")
    if (modalApi) {
      if (isUrl) {
        modalApi.confirm({
          title: "Link đích",
          content: <span className="break-all font-mono text-xs">{link}</span>,
          okText: "Mở",
          cancelText: "Đóng",
          centered: true,
          onOk: () => window.open(link, "_blank"),
        })
      } else {
        modalApi.info({
          title: "Link đích",
          content: <span className="break-all font-mono text-xs">{link}</span>,
          okText: "Đóng",
          centered: true,
        })
      }
    } else if (isUrl) {
      window.open(link, "_blank")
    }
  }

  function handleOrderAction(order: OrderItem, action: "cancel" | "warranty" | "extend") {
    const title =
      action === "cancel"
        ? `Hoàn tiền / Hủy đơn #${order.id}?`
        : action === "extend"
          ? `Gia hạn đơn #${order.id}?`
          : `Bảo hành đơn #${order.id}?`
    const content =
      action === "cancel"
        ? "Đơn hàng sẽ được gửi yêu cầu hủy và hoàn tiền (nếu đủ điều kiện)."
        : action === "extend"
          ? "Hệ thống sẽ gửi yêu cầu gia hạn cho đơn hàng này."
          : "Hệ thống sẽ gửi yêu cầu bảo hành / bù số lượng tụt cho đơn hàng này."

    const run = async () => {
      try {
        const res = await laravelApiFetch("/orders/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order.id, action }),
        })
        const d = (await res.json()) as { message?: string; error?: string }
        if (!res.ok) {
          messageApi.error(d.error || "Thao tác thất bại.")
        } else {
          messageApi.success(d.message || "Đã thực hiện thao tác thành công!")
          loadOrders()
        }
      } catch {
        messageApi.error("Lỗi kết nối máy chủ.")
      }
    }

    if (modalApi) {
      modalApi.confirm({
        title,
        content,
        okText: action === "cancel" ? "Xác nhận hủy" : "Gửi bảo hành",
        okType: action === "cancel" ? "danger" : "primary",
        cancelText: "Đóng",
        centered: true,
        onOk: run,
      })
    } else {
      void run()
    }
  }

  async function handlePasteClipboard() {
    try {
      const text = await navigator.clipboard.readText()
      if (multiBuy) setMultiLinksText((prev) => (prev ? `${prev}\n${text}` : text))
      else setObjectId(text)
    } catch {
      setToast({ type: "err", text: "Trình duyệt chưa cấp quyền đọc clipboard." })
    }
  }

  async function handleGetUid() {
    if (!objectId.trim()) return
    setGettingUid(true)
    try {
      const res = await laravelApiFetch("/tool/get-uid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ link: objectId }),
      })
      const d = (await res.json()) as { uid?: string; error?: string }
      if (d.uid) {
        setObjectId(d.uid)
        setToast({ type: "ok", text: `Đã lấy UID thành công: ${d.uid}` })
      } else {
        setToast({ type: "err", text: d.error || "Không thể lấy UID từ liên kết này." })
      }
    } catch {
      setToast({ type: "err", text: "Không thể kết nối máy chủ để lấy UID." })
    } finally {
      setGettingUid(false)
    }
  }

  function handleApplyCoupon() {
    const code = couponCode.trim().toUpperCase()
    const found = coupons.find((c) => c.code.toUpperCase() === code)
    if (!found) {
      setAppliedCoupon(null)
      setToast({ type: "err", text: "Mã giảm giá không hợp lệ." })
      return
    }
    setAppliedCoupon(found)
    setToast({ type: "ok", text: `Đã áp dụng mã ${found.code} (-${found.discount_percent}%)` })
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!activeServer) return
    if (isCommentMode && commentLines.length === 0) {
      setToast({ type: "err", text: "Vui lòng nhập ít nhất 1 dòng nội dung bình luận." })
      return
    }
    if (multiBuy && parsedMultiItems.length === 0) {
      setToast({ type: "err", text: "Vui lòng nhập ít nhất 1 link." })
      return
    }
    if (!multiBuy && !objectId.trim()) {
      setToast({ type: "err", text: "Vui lòng nhập Link hoặc UID cần mua." })
      return
    }
    setShowConfirmModal(true)
  }

  async function confirmCreateOrder() {
    if (!activeServer) return
    setShowConfirmModal(false)
    setSubmitting(true)
    setToast(null)

    const itemsToCreate = multiBuy
      ? parsedMultiItems.map((it) => ({
        link: it.link,
        qty: isCommentMode ? commentLines.length : it.qty,
      }))
      : [{ link: objectId.trim(), qty: isCommentMode ? commentLines.length : quantity }]

    const extraNote = [
      note.trim(),
      cbSchedule && timeOrder ? `[Đặt lịch: ${timeOrder}]` : "",
      cbLoop ? `[Lặp ${quantityLoop} lần / ${timeLoop}p]` : "",
    ]
      .filter(Boolean)
      .join(" ")

    try {
      const codes: string[] = []
      for (const item of itemsToCreate) {
        const res = await laravelApiFetch("/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serverId: activeServer.id,
            targetLink: item.link,
            quantity: item.qty,
            comments: isCommentMode ? commentLines.join("\n") : "",
            reaction: isReactionEnabled ? selectedReaction : "",
            couponCode: appliedCoupon?.code || "",
            note: extraNote,
          }),
        })
        const data = (await res.json()) as { ok?: boolean; orderCode?: string; error?: string }
        if (!res.ok) {
          setToast({ type: "err", text: data.error || "Tạo đơn thất bại." })
          return
        }
        if (data.orderCode) codes.push(`#${data.orderCode}`)
      }

      setToast({
        type: "ok",
        text: `Đặt hàng thành công`,
      })
      setObjectId("")
      setMultiLinksText("")
      setCommentsText("")
      setNote("")
      loadOrders()
      loadUser()
    } catch {
      setToast({ type: "err", text: "Lỗi kết nối máy chủ." })
    } finally {
      setSubmitting(false)
    }
  }

  const filteredRecentOrders = recentOrders.filter((o) => {
    if (selectedService && Number(o.service_id) !== Number(selectedService)) {
      return false
    }
    return (
      !orderSearch ||
      o.order_code.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.target_link.toLowerCase().includes(orderSearch.toLowerCase())
    )
  })

  const levelDisplay = user?.level_display_name || "Thành viên"

  const [orderStatusTab, setOrderStatusTab] = React.useState<string>("all")

  const isRunningStatus = (st?: string) => {
    const s = (st || "").toLowerCase()
    return s === "processing" || s === "in_progress" || s === "in progress" || s === "running"
  }

  const isRefundOrCancelStatus = (st?: string) => {
    const s = (st || "").toLowerCase()
    return s === "refunded" || s === "cancelled" || s === "canceled" || s === "partial"
  }

  const orderStatusCounts = React.useMemo(() => {
    const all = filteredRecentOrders.length
    const running = filteredRecentOrders.filter((o) => isRunningStatus(o.status)).length
    const completed = filteredRecentOrders.filter((o) => o.status === "completed").length
    const pending = filteredRecentOrders.filter((o) => o.status === "pending").length
    const refunded = filteredRecentOrders.filter((o) => isRefundOrCancelStatus(o.status)).length
    return { all, running, completed, pending, refunded }
  }, [filteredRecentOrders])

  const showCommentColumn = React.useMemo(
    () => filteredRecentOrders.some((o) => Boolean(o.comments?.trim())),
    [filteredRecentOrders]
  )

  const showReactionColumn = React.useMemo(
    () => filteredRecentOrders.some((o) => Boolean(o.reaction?.trim())),
    [filteredRecentOrders]
  )

  const visibleOrders = React.useMemo(() => {
    if (orderStatusTab === "all") return filteredRecentOrders
    if (orderStatusTab === "running") {
      return filteredRecentOrders.filter((o) => isRunningStatus(o.status))
    }
    if (orderStatusTab === "refunded") {
      return filteredRecentOrders.filter((o) => isRefundOrCancelStatus(o.status))
    }
    return filteredRecentOrders.filter((o) => o.status === orderStatusTab)
  }, [filteredRecentOrders, orderStatusTab])

  const orderHistoryCard = (
    <div className="space-y-3">
      {/* Header + Status Filter Pills (Exclusive Laravel Client/Orders/Index.jsx style) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#15171c]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="size-4.5 text-blue-600" />
            <h4 className="text-[15.5px] font-bold text-slate-900 dark:text-slate-100">
              Danh sách đơn hàng
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={refreshingOrders}
              onClick={() => void loadOrders(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300"
            >
              <RefreshCw className={cn("size-3.5", refreshingOrders && "animate-spin")} />
              {refreshingOrders ? "Đang tải..." : "Làm mới"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "Tất cả đơn", count: orderStatusCounts.all },
            { key: "running", label: "Đang chạy", count: orderStatusCounts.running },
            { key: "completed", label: "Hoàn tất", count: orderStatusCounts.completed },
            { key: "pending", label: "Chờ xử lý", count: orderStatusCounts.pending },
            { key: "refunded", label: "Hủy / Hoàn tiền", count: orderStatusCounts.refunded },
          ].map((tab) => {
            const active = orderStatusTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setOrderStatusTab(tab.key)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[12.5px] font-semibold transition-all",
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/10"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-bold leading-none",
                    active
                      ? "bg-white text-blue-600"
                      : "bg-slate-200/90 text-slate-600 dark:bg-white/15 dark:text-slate-200"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Exclusive Ant Design Orders Table */}
      <AppTable
        rowKey="id"
        loading={refreshingOrders}
        dataSource={visibleOrders}
        searchPlaceholder="Tìm kiếm theo mã đơn, liên kết / UID, tên dịch vụ..."
        emptyText="Chưa có đơn hàng nào phù hợp với bộ lọc"
        rowSelection={{
          selectedRowKeys: selectedOrderRowKeys,
          onChange: (keys) => setSelectedOrderRowKeys(keys),
        }}
        columns={[
          {
            title: "ID",
            dataIndex: "id",
            key: "id",
            width: 70,
            align: "center",
            render: (id: number) => (
              <span className="font-mono text-[12px] font-bold text-slate-600 dark:text-slate-300">
                #{id}
              </span>
            ),
          },
          {
            title: "Mã đơn",
            dataIndex: "order_code",
            render: (val: string, o) => (
              <div className="flex items-center gap-1 whitespace-nowrap">
                <span className="font-mono text-[12.5px] font-bold text-blue-700 dark:text-blue-400">
                  {val || o.id}
                </span>
                <Tooltip title="Sao chép mã đơn">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(String(val || o.id))
                      messageApi.success(`Đã sao chép mã đơn: ${val || o.id}`)
                    }}
                    className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-white/10"
                  >
                    <Copy className="size-3" />
                  </button>
                </Tooltip>
              </div>
            ),
          },
          ...(visibleOrders.some((o) => Boolean(o.child_username))
            ? [
              {
                title: "Tài khoản web riêng",
                dataIndex: "child_username" as const,
                key: "child_username",
                align: "center" as const,
                width: 155,
                render: (val: string | null | undefined, o: OrderItem) => {
                  if (!val) return null
                  return (
                    <Tooltip title={o.child_domain ? `Đặt từ site con: ${o.child_domain}` : "Đơn từ web riêng"}>
                      <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[12px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                        {val}
                      </span>
                    </Tooltip>
                  )
                },
              },
            ]
            : []),
          {
            title: "Dịch vụ / Máy chủ",
            key: "service",
            render: (_, o) => (
              <div className="max-w-[200px]">
                <div className="truncate text-[12.5px] font-bold text-slate-800 dark:text-slate-100">
                  {o.service_name}
                </div>
                <div className="mt-0.5 flex items-center gap-1">
                  <Tag
                    color="geekblue"
                    style={{ fontSize: "10.5px", borderRadius: "5px", margin: 0, fontWeight: 600 }}
                  >
                    Sv{o.server_id || o.server_code.replace(/^SV/i, "")}
                  </Tag>
                  {o.server_name && (
                    <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {o.server_name}
                    </span>
                  )}
                </div>
              </div>
            ),
          },
          {
            title: "Liên kết",
            dataIndex: "target_link",
            render: (val: string) => (
              <div className="flex max-w-[155px] items-center gap-1">
                <Tooltip title={val}>
                  <button
                    type="button"
                    onClick={() => showLinkModal(val)}
                    className="max-w-[130px] truncate font-mono text-[12px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {val}
                  </button>
                </Tooltip>
                <Tooltip title="Sao chép">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(val)
                      messageApi.success("Đã sao chép liên kết!")
                    }}
                    className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-white/10"
                  >
                    <Copy className="size-3" />
                  </button>
                </Tooltip>
              </div>
            ),
          },
          ...(showReactionColumn
            ? [
              {
                title: "Cảm xúc",
                dataIndex: "reaction" as const,
                key: "reaction",
                align: "center" as const,
                width: 120,
                render: (val: string | null | undefined) => {
                  const key = (val || "").trim().toLowerCase()
                  const rx = REACTION_OPTIONS.find((r) => r.key === key)
                  if (!rx) {
                    return <span className="text-[12px] text-slate-400">—</span>
                  }
                  return (
                    <Tooltip title={rx.label}>
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                        <img
                          src={rx.img}
                          alt={rx.label}
                          className="size-5 shrink-0 object-contain"
                        />
                        <span className="text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                          {rx.label}
                        </span>
                      </div>
                    </Tooltip>
                  )
                },
              },
            ]
            : []),
          ...(showCommentColumn
            ? [
              {
                title: "Nội dung bình luận",
                dataIndex: "comments" as const,
                key: "comments",
                width: 220,
                render: (val: string | null | undefined) => {
                  const lines = (val || "")
                    .split(/\r?\n/)
                    .map((l) => l.trim())
                    .filter(Boolean)
                  if (lines.length === 0) {
                    return <span className="text-[12px] text-slate-400">—</span>
                  }
                  return (
                    <Popover
                      trigger="click"
                      title={
                        <span className="text-[12.5px] font-bold">
                          Nội dung bình luận ({lines.length} dòng)
                        </span>
                      }
                      content={
                        <div className="max-h-56 w-72 space-y-1.5 overflow-y-auto pr-1 text-[12.5px]">
                          {lines.map((line, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-white/[0.04]"
                            >
                              <span className="shrink-0 font-mono text-[11px] font-bold text-slate-400">
                                {idx + 1}.
                              </span>
                              <span className="break-words text-slate-700 dark:text-slate-200">
                                {line}
                              </span>
                            </div>
                          ))}
                        </div>
                      }
                    >
                      <button
                        type="button"
                        className="flex max-w-[200px] items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1 text-left text-[12px] transition-colors hover:border-blue-300 hover:bg-blue-50/50 dark:border-white/10 dark:bg-white/[0.04]"
                      >
                        <span className="truncate text-slate-700 dark:text-slate-200">
                          {lines[0]}
                        </span>
                        {lines.length > 1 && (
                          <span className="shrink-0 rounded bg-blue-600 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white">
                            +{lines.length - 1}
                          </span>
                        )}
                      </button>
                    </Popover>
                  )
                },
              },
            ]
            : []),
          {
            title: "Số lượng",
            dataIndex: "quantity",
            key: "quantity",
            align: "right",
            width: 95,
            render: (val: number) => (
              <span className="font-mono text-[12.5px] font-bold text-slate-800 dark:text-slate-200">
                {Number(val || 0).toLocaleString("vi-VN")}
              </span>
            ),
          },
          {
            title: "Bắt đầu",
            dataIndex: "start_count",
            key: "start_count",
            align: "right",
            width: 95,
            render: (val: number) => (
              <span className="inline-flex rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[12px] font-bold text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                {Number(val || 0).toLocaleString("vi-VN")}
              </span>
            ),
          },
          {
            title: "Đã tăng",
            key: "buffed",
            align: "right",
            width: 95,
            render: (_, o) => {
              const qty = Number(o.quantity || 0)
              const buff = Math.max(0, qty - Number(o.remains || 0))
              return (
                <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[12px] font-bold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  {buff.toLocaleString("vi-VN")}
                </span>
              )
            },
          },
          {
            title: "Tiến độ",
            key: "progress",
            width: 120,
            render: (_, o) => {
              const qty = Number(o.quantity || 0)
              const buff = Math.max(0, qty - Number(o.remains || 0))
              const pct = qty > 0 ? Math.min(100, Math.round((buff / qty) * 100)) : 0
              return (
                <div className="min-w-[95px]">
                  <Progress
                    percent={pct}
                    size="small"
                    status={pct >= 100 ? "success" : "active"}
                    strokeColor={pct >= 100 ? "#10b981" : "#2563eb"}
                  />
                </div>
              )
            },
          },
          {
            title: "Thanh toán",
            dataIndex: "total_price",
            render: (val: number, o) => (
              <div className="whitespace-nowrap">
                <div className="text-[12.5px] font-bold text-amber-600 dark:text-amber-400">
                  {formatVnd(val)}
                </div>
                {o.unit_price !== undefined && (
                  <div className="text-[10.5px] text-slate-400">
                    ({formatServerPriceBadge(o.unit_price)})
                  </div>
                )}
              </div>
            ),
          },
          {
            title: "Trạng thái",
            dataIndex: "status",
            render: (rawStatus: string) => {
              const s = (rawStatus || "").toLowerCase()
              if (s === "processing" || s === "in_progress" || s === "in progress" || s === "running") {
                return (
                  <Tag color="processing" style={{ borderRadius: "6px", fontWeight: 600, margin: 0 }}>
                    Đang chạy
                  </Tag>
                )
              }
              if (s === "completed") {
                return (
                  <Tag color="success" style={{ borderRadius: "6px", fontWeight: 600, margin: 0 }}>
                    Hoàn tất
                  </Tag>
                )
              }
              if (s === "pending") {
                return (
                  <Tag color="warning" style={{ borderRadius: "6px", fontWeight: 600, margin: 0 }}>
                    Chờ xử lý
                  </Tag>
                )
              }
              if (s === "partial") {
                return (
                  <Tag color="orange" style={{ borderRadius: "6px", fontWeight: 600, margin: 0 }}>
                    Hoàn thành 1 phần
                  </Tag>
                )
              }
              if (s === "cancelled" || s === "canceled") {
                return (
                  <Tag color="error" style={{ borderRadius: "6px", fontWeight: 600, margin: 0 }}>
                    Đã hủy
                  </Tag>
                )
              }
              if (s === "refunded") {
                return (
                  <Tag color="purple" style={{ borderRadius: "6px", fontWeight: 600, margin: 0 }}>
                    Hoàn tiền
                  </Tag>
                )
              }
              return (
                <Tag style={{ borderRadius: "6px", fontWeight: 600, margin: 0 }}>
                  {rawStatus || "Không rõ"}
                </Tag>
              )
            },
          },
          {
            title: "Ngày mua",
            dataIndex: "created_at",
            render: (v: string) => (
              <span className="whitespace-nowrap text-[11.5px] text-slate-500 dark:text-slate-400">
                {formatDateTime(v)}
              </span>
            ),
          },
          {
            title: "Thao tác",
            key: "actions",
            align: "center",
            render: (_, o) => (
              <div className="inline-flex items-center gap-1 whitespace-nowrap">
                <Tooltip title="Xem chi tiết đơn hàng">
                  <button
                    type="button"
                    onClick={() => setViewingOrder(o)}
                    className="inline-flex size-7 items-center justify-center rounded-md border border-blue-200 bg-blue-50/70 text-blue-600 transition-colors hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-400"
                  >
                    <Eye className="size-3.5" />
                  </button>
                </Tooltip>
                <Tooltip title="Cập nhật tiến độ">
                  <button
                    type="button"
                    disabled={syncingOrderId === o.id}
                    onClick={() => handleSyncOrder(o)}
                    className="inline-flex size-7 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50/70 text-emerald-600 transition-colors hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400"
                  >
                    <RefreshCw
                      className={cn("size-3.5", syncingOrderId === o.id && "animate-spin")}
                    />
                  </button>
                </Tooltip>
                {o.status !== "completed" && Number(o.is_refund) === 1 && (
                  <Tooltip title="Hoàn tiền / Hủy đơn">
                    <button
                      type="button"
                      onClick={() => handleOrderAction(o, "cancel")}
                      className="inline-flex size-7 items-center justify-center rounded-md border border-rose-200 bg-rose-50/70 text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400"
                    >
                      <CircleDollarSign className="size-3.5" />
                    </button>
                  </Tooltip>
                )}
                {o.status !== "completed" && Number(o.is_warranty) === 1 && (
                  <Tooltip title="Bảo hành">
                    <button
                      type="button"
                      onClick={() => handleOrderAction(o, "warranty")}
                      className="inline-flex size-7 items-center justify-center rounded-md border border-amber-200 bg-amber-50/70 text-amber-600 transition-colors hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400"
                    >
                      <ShieldCheck className="size-3.5" />
                    </button>
                  </Tooltip>
                )}
                {o.status !== "completed" && Number(o.is_extend) === 1 && (
                  <Tooltip title="Gia hạn">
                    <button
                      type="button"
                      onClick={() => handleOrderAction(o, "extend")}
                      className="inline-flex size-7 items-center justify-center rounded-md border border-sky-200 bg-sky-50/70 text-sky-600 transition-colors hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-400"
                    >
                      <Timer className="size-3.5" />
                    </button>
                  </Tooltip>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  )

  return (
    <AppLayout>
      {/* Page Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
          <Link
            href="/"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-200"
          >
            <ArrowLeft className="size-4.5" />
          </Link>

          <div className="min-w-0 flex-1">
            <h1 className="text-[18px] font-bold tracking-tight text-slate-900 uppercase dark:text-slate-100">
              Khởi tạo đơn hàng Social
            </h1>
            <p className="mt-0.5 text-[13px] font-medium text-slate-500 dark:text-slate-400">
              Hãy khởi tạo đơn hàng theo đúng thông tin yêu cầu và hệ thống sẽ tự động xử lý
            </p>
          </div>
        </div>

        <div className="inline-flex w-full items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-50 p-1 shadow-2xs dark:border-white/10 dark:bg-[#15171c] sm:w-auto">
          <button
            type="button"
            onClick={() => setPageTab("create")}
            className={cn(
              "inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[12px] font-semibold whitespace-nowrap transition-all sm:flex-none sm:px-3.5 sm:text-[13px]",
              pageTab === "create"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
            )}
          >
            <ShoppingCart className="size-4" /> Tạo đơn hàng
          </button>
          <button
            type="button"
            onClick={() => setPageTab("view")}
            className={cn(
              "inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[12px] font-semibold whitespace-nowrap transition-all sm:flex-none sm:px-3.5 sm:text-[13px]",
              pageTab === "view"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
            )}
          >
            <ListOrdered className="size-4" /> Đơn hàng đã tạo
          </button>
        </div>
      </div>

      {pageTab === "view" ? (
        orderHistoryCard
      ) : loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN SKELETON (8 cols) */}
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#15171c]">
              <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/[0.08]">
                <Skeleton.Input active size="small" style={{ width: 220 }} />
                <Spin size="small" />
              </div>
              <div className="space-y-5">
                <div className="space-y-2">
                  <Skeleton.Input active size="small" style={{ width: 120 }} />
                  <Skeleton.Input active block size="large" />
                </div>
                <div className="space-y-2.5">
                  <Skeleton.Input active size="small" style={{ width: 140 }} />
                  <Skeleton active paragraph={{ rows: 2 }} title={false} />
                  <Skeleton active paragraph={{ rows: 2 }} title={false} />
                  <Skeleton active paragraph={{ rows: 2 }} title={false} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton.Input active block size="large" />
                  <Skeleton.Input active block size="large" />
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                  <Skeleton.Input active style={{ width: 160 }} />
                  <Skeleton.Button active size="large" style={{ width: 120 }} />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN SKELETON (4 cols) */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#15171c]">
              <Skeleton active avatar={{ size: 42 }} paragraph={{ rows: 1 }} />
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Skeleton.Input active block size="large" />
                <Skeleton.Input active block size="large" />
                <Skeleton.Input active block size="large" />
                <Skeleton.Input active block size="large" />
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#15171c]">
              <Skeleton active paragraph={{ rows: 3 }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN (8 cols) */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#15171c]">
              <div className="flex items-center border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
                <span className="mr-2 inline-flex size-6 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <Globe className="size-4" />
                </span>
                <span className="text-[14.5px] font-bold uppercase text-slate-900 dark:text-slate-100">
                  {activePlatform?.name || "SMM"}
                </span>
                <ChevronRight className="mx-1.5 size-4 text-slate-400" />
                <span className="text-[14.5px] font-bold uppercase text-blue-600 dark:text-blue-400">
                  {activeService?.name || "Dịch vụ"}
                </span>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4 p-5">
                <div className="rounded-2xl border border-[#ffe8cc] bg-[#fff9f0] p-3.5 dark:border-amber-500/25 dark:bg-amber-500/10">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-bold text-amber-600 dark:text-amber-400">
                    <Lightbulb className="size-4" />
                    <span>HƯỚNG DẪN VÀ GHI CHÚ</span>
                  </div>
                  <div className="space-y-1 text-[12px] leading-relaxed font-medium text-slate-700 dark:text-amber-100/80">
                    <p>
                      •{" "}
                      {activeService?.note ||
                        "Các máy chủ thuộc dịch vụ Việt Nam đều sử dụng nguồn tài khoản Việt Nam, một số máy chủ sẽ sử dụng người dùng thật."}
                    </p>
                    <p>
                      • Mua bằng link đúng định dạng: ví dụ link bài viết, video hoặc UID trang cá nhân hợp lệ ở chế độ công khai.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-bold text-slate-800 dark:text-slate-100">
                    Nhập Link hoặc UID Của Bài Viết, Video:
                  </label>

                  {!multiBuy ? (
                    <div className="flex min-h-[46px] items-center rounded-xl border border-slate-200 bg-white py-1 pr-1.5 pl-3 shadow-2xs focus-within:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22]">
                      <Link2 className="mr-2 size-4.5 shrink-0 text-slate-400" />
                      <input
                        type="text"
                        value={objectId}
                        onChange={(e) => setObjectId(e.target.value)}
                        placeholder="Nhập Link hoặc UID cần mua"
                        className="flex-1 bg-transparent text-[13px] text-slate-900 outline-none dark:text-slate-100"
                      />
                      <div className="ml-2 flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handlePasteClipboard}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[12px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300"
                        >
                          <ClipboardPaste className="size-3.5" />
                        </button>
                        {(activeServer?.enable_get_uid ||
                          isServerGetUidEnabled(activeServer?.settings_json)) && (
                          <button
                            type="button"
                            disabled={gettingUid}
                            onClick={handleGetUid}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#2563eb] px-3 py-1.5 text-[12px] font-bold text-white shadow-2xs hover:bg-blue-700"
                          >
                            <Search className="size-3.5" />
                            {gettingUid ? "Đang tìm..." : "Lấy UID"}
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[12px] text-slate-500">
                          Mỗi dòng một link (hỗ trợ:{" "}
                          <code className="text-blue-600">link | số lượng</code>)
                        </span>
                        <button
                          type="button"
                          onClick={handlePasteClipboard}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[12px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06]"
                        >
                          <ClipboardPaste className="size-3.5" /> Dán
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={multiLinksText}
                        onChange={(e) => setMultiLinksText(e.target.value)}
                        placeholder={"https://facebook.com/link1\nhttps://facebook.com/link2 | 500"}
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-[12.5px] outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22]"
                      />
                    </div>
                  )}

                  <label className="mt-2.5 flex cursor-pointer items-start gap-2.5 select-none">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={multiBuy}
                      onClick={() => setMultiBuy((p) => !p)}
                      className={cn(
                        "mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                        multiBuy ? "bg-blue-600" : "bg-slate-200 dark:bg-white/15"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block size-3.5 rounded-full bg-white shadow-xs transition-transform",
                          multiBuy ? "translate-x-[18px]" : "translate-x-[3px]"
                        )}
                      />
                    </button>
                    <div className="text-[12.5px] font-medium text-slate-700 dark:text-slate-300">
                      <div>Mua Nhiều Đơn Cùng Lúc ~ Chọn Trước Khi Nhập Danh Sách Link</div>
                    </div>
                  </label>
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-bold text-slate-800 dark:text-slate-100">
                    Chọn máy chủ: <span className="text-sky-500">(Tích vào chấm tròn để đổi loại)</span>
                  </label>
                  <div className="relative">
                    <div
                      ref={serverListRef}
                      onScroll={checkServerListScroll}
                      className="max-h-[420px] space-y-2 overflow-y-auto pr-1"
                    >
                      {filteredServers.map((sv) => {
                        const isSelected = sv.id === selectedServer
                        const customBadges = parseServerBadges(sv.settings_json)
                        const speedBadge = sv.speed_badge?.trim()
                        const isHotBadge =
                          speedBadge?.toLowerCase() === "auto api" ||
                          speedBadge?.toLowerCase() === "hot" ||
                          speedBadge?.toLowerCase() === "độc quyền"
                        return (
                          <div
                            key={sv.id}
                            onClick={() => setSelectedServer(sv.id)}
                            className={cn(
                              "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-all",
                              isSelected
                                ? "border-blue-600 bg-blue-50/40 dark:border-blue-500 dark:bg-blue-500/10"
                                : "border-slate-200/80 hover:border-slate-300 dark:border-white/10"
                            )}
                          >
                            <div
                              className={cn(
                                "flex size-4.5 shrink-0 items-center justify-center rounded-full border-2",
                                isSelected ? "border-blue-600" : "border-slate-300 dark:border-white/25"
                              )}
                            >
                              {isSelected && <span className="size-2 rounded-full bg-blue-600" />}
                            </div>

                            <div className="flex flex-1 flex-col gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-slate-900 dark:text-slate-100">
                                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-[#2563eb] px-1.5 text-[11px] font-bold text-white">
                                  {sv.id}
                                </span>
                                <span>{sv.name}</span>
                                <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-2xs">
                                  {formatServerPriceBadge(sv.price_per_unit)}
                                </span>
                                {sv.status === "active" ? (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                    <span className="size-1.5 rounded-full bg-emerald-500" />
                                    Hoạt động
                                  </span>
                                ) : sv.status === "maintenance" ? (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                                    <span className="size-1.5 rounded-full bg-amber-500" />
                                    Bảo trì
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-400">
                                    <span className="size-1.5 rounded-full bg-rose-500" />
                                    Ngừng nhận đơn
                                  </span>
                                )}
                                {sv.status === "active" && speedBadge && (
                                  <span
                                    className={cn(
                                      "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                                      isHotBadge
                                        ? "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                                        : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                                    )}
                                  >
                                    <Zap className="size-3" />{" "}
                                    {isHotBadge ? "Hot" : speedBadge}
                                  </span>
                                )}
                                {sv.warranty_days > 0 && (
                                  <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                    <ShieldCheck className="size-3" /> BH {sv.warranty_days} ngày
                                  </span>
                                )}
                                <AdminAttributeBadges attributes={sv.attributes} inline />
                              </div>

                              {customBadges.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {customBadges.map((b, idx) => (
                                    <span
                                      key={`${b.text}-${idx}`}
                                      style={{
                                        background: b.bg || "rgba(37, 99, 235, 0.15)",
                                        color: b.color || "#2563eb",
                                      }}
                                      className="inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-bold"
                                    >
                                      {SERVER_BADGE_ICONS[b.icon || "none"] || ""}
                                      {b.text}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {canScrollMoreServers && (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-white via-white/85 to-transparent pt-7 pb-1.5 dark:from-[#15171c] dark:via-[#15171c]/85">
                        <button
                          type="button"
                          onClick={() => {
                            serverListRef.current?.scrollBy({ top: 240, behavior: "smooth" })
                          }}
                          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-1.5 text-[12.5px] font-medium text-slate-600 shadow-sm transition-all hover:border-blue-300 hover:text-blue-600 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300 dark:hover:border-blue-500/50 dark:hover:text-blue-400"
                        >
                          <ChevronDown className="size-3.5" />
                          <span>Cuộn xuống để xem thêm máy chủ</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {activeServer && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                      {/* Mã gói */}
                      <div className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/60 hover:shadow-md dark:border-white/[0.08] dark:bg-[#1b1c22]/80 dark:hover:border-violet-500/40">
                        <div className="pointer-events-none absolute -top-6 -right-6 size-16 rounded-full bg-violet-500/10 blur-xl transition-opacity duration-200 group-hover:opacity-100 dark:bg-violet-500/15" />
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/12 text-violet-600 transition-transform duration-200 group-hover:scale-110 dark:bg-violet-500/15 dark:text-violet-400">
                            <ServerIcon className="size-4.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Mã gói
                            </div>
                            <div className="truncate font-mono text-[14.5px] font-bold text-slate-900 dark:text-white">
                              {activeServer.id}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Giá 1 tương tác */}
                      <div className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/60 hover:shadow-md dark:border-white/[0.08] dark:bg-[#1b1c22]/80 dark:hover:border-blue-500/40">
                        <div className="pointer-events-none absolute -top-6 -right-6 size-16 rounded-full bg-blue-500/10 blur-xl transition-opacity duration-200 group-hover:opacity-100 dark:bg-blue-500/15" />
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/12 text-blue-600 transition-transform duration-200 group-hover:scale-110 dark:bg-blue-500/15 dark:text-blue-400">
                            <CircleDollarSign className="size-4.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Đơn giá
                            </div>
                            <div className="truncate text-[14.5px] font-bold text-blue-600 dark:text-blue-400">
                              {formatServerPriceBadge(activeServer.price_per_unit)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Mua tối thiểu */}
                      <div className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/60 hover:shadow-md dark:border-white/[0.08] dark:bg-[#1b1c22]/80 dark:hover:border-emerald-500/40">
                        <div className="pointer-events-none absolute -top-6 -right-6 size-16 rounded-full bg-emerald-500/10 blur-xl transition-opacity duration-200 group-hover:opacity-100 dark:bg-emerald-500/15" />
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 transition-transform duration-200 group-hover:scale-110 dark:bg-emerald-500/15 dark:text-emerald-400">
                            <ArrowDownCircle className="size-4.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Mua tối thiểu
                            </div>
                            <div className="truncate text-[14.5px] font-bold text-emerald-600 dark:text-emerald-400">
                              {activeServer.min_qty.toLocaleString("vi-VN")}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Mua tối đa */}
                      <div className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/60 hover:shadow-md dark:border-white/[0.08] dark:bg-[#1b1c22]/80 dark:hover:border-amber-500/40">
                        <div className="pointer-events-none absolute -top-6 -right-6 size-16 rounded-full bg-amber-500/10 blur-xl transition-opacity duration-200 group-hover:opacity-100 dark:bg-amber-500/15" />
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 transition-transform duration-200 group-hover:scale-110 dark:bg-amber-500/15 dark:text-amber-400">
                            <ArrowUpCircle className="size-4.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Mua tối đa
                            </div>
                            <div className="truncate text-[14.5px] font-bold text-amber-600 dark:text-amber-400">
                              {activeServer.max_qty.toLocaleString("vi-VN")}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-500 uppercase">
                            Mô tả máy chủ:
                          </span>

                        </div>

                        <button
                          type="button"
                          onClick={() => void handleOpenProgressModal()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284c7] px-3 py-1 text-[12px] font-bold text-white shadow-2xs hover:bg-sky-700"
                        >
                          <BarChart3 className="size-3.5" />
                          Tiến độ tham khảo
                        </button>
                      </div>

                      <div
                        className="break-words text-[12.5px] font-medium text-slate-700 dark:text-slate-300 [&_div]:max-w-full [&_div]:break-words [&_a]:text-sky-600 [&_a]:underline"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(
                            (activeServer.description || "").replace(
                              /^\s*<\?xml[^?]*\?>/i,
                              ""
                            ),
                            {
                              USE_PROFILES: { html: true },
                            }
                          ),
                        }}
                      />
                    </div>
               

                    {isReactionEnabled && (
                      <div>
                        <label className="mb-2 block text-[13px] font-bold text-slate-800 dark:text-slate-100">
                          Chọn cảm xúc:
                        </label>
                        <div className="flex flex-wrap items-center gap-3">
                          {REACTION_OPTIONS.map((rx) => {
                            const active = selectedReaction === rx.key
                            return (
                              <Tooltip key={rx.key} title={rx.label}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedReaction(rx.key)}
                                  className="group relative flex flex-col items-center gap-1.5 rounded-xl p-1 transition-all duration-200 focus:outline-none"
                                >
                                  <img
                                    src={rx.img}
                                    alt={rx.label}
                                    className={cn(
                                      "size-10 rounded-full object-contain transition-all duration-200",
                                      active
                                        ? "-translate-y-0.5 scale-120 shadow-[0_0_12px_#078aff]"
                                        : "opacity-80 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:opacity-100"
                                    )}
                                  />
                                  <span
                                    className={cn(
                                      "text-[11px] font-semibold transition-colors",
                                      active
                                        ? "text-blue-600 dark:text-blue-400"
                                        : "text-slate-500 dark:text-slate-400"
                                    )}
                                  >
                                    {rx.label}
                                  </span>
                                </button>
                              </Tooltip>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {isCommentMode ? (
                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <label className="text-[13px] font-bold text-slate-800 dark:text-slate-100">
                            Nội dung bình luận:{" "}
                            <span className="font-normal text-slate-400">
                              (Mỗi dòng 1 bình luận • {activeServer?.min_qty || 1} ~{" "}
                              {(activeServer?.max_qty || 100000).toLocaleString("vi-VN")})
                            </span>
                          </label>
                          <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-[11.5px] font-bold text-blue-600 dark:text-blue-400">
                            Số lượng: {commentLines.length.toLocaleString("vi-VN")} bình luận
                          </span>
                        </div>
                        <textarea
                          rows={5}
                          value={commentsText}
                          onChange={(e) => setCommentsText(e.target.value)}
                          placeholder={"Nhập nội dung bình luận, mỗi dòng 1 bình luận...\nVí dụ:\nSản phẩm rất đẹp!\nShop tư vấn nhiệt tình quá"}
                          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-[13px] outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22]"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="mb-1 block text-[13px] font-bold text-slate-800 dark:text-slate-100">
                          {multiBuy ? "Số lượng mặc định mỗi link:" : "Số lượng:"}{" "}
                          <span className="font-normal text-slate-400">
                            ({(activeServer?.min_qty || 1).toLocaleString()} ~{" "}
                            {(activeServer?.max_qty || 100000).toLocaleString()})
                          </span>
                        </label>
                        <input
                          type="number"
                          min={activeServer?.min_qty || 1}
                          max={activeServer?.max_qty || 1000000}
                          value={quantity}
                          onChange={(e) => setQuantity(Number(e.target.value))}
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-[14px] font-semibold outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-[13px] font-bold text-slate-800 dark:text-slate-100">
                        Mã giảm giá:
                      </label>
                      <div className="flex">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Nhập mã giảm giá nếu có (VD: SMMTOP10)..."
                          className="h-10 flex-1 rounded-l-xl border border-r-0 border-slate-200 bg-white px-3 text-[13px] uppercase outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22]"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="h-10 rounded-r-xl border border-blue-600 px-4 text-[13px] font-semibold text-blue-600 transition-colors hover:bg-blue-600 hover:text-white dark:text-blue-400"
                        >
                          Áp dụng
                        </button>
                      </div>
                      {appliedCoupon && (
                        <div className="mt-1 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                          ✓ Đã áp dụng mã {appliedCoupon.code} (-{appliedCoupon.discount_percent}%)
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-[13px] font-bold text-slate-800 dark:text-slate-100">
                        Ghi chú:
                      </label>
                      <textarea
                        rows={2}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Nhập ghi chú nếu cần"
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-[13px] outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22]"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-bold select-none">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={cbSchedule}
                          onClick={() => setCbSchedule((p) => !p)}
                          className={cn(
                            "inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                            cbSchedule ? "bg-blue-600" : "bg-slate-200 dark:bg-white/15"
                          )}
                        >
                          <span
                            className={cn(
                              "inline-block size-3.5 rounded-full bg-white shadow-xs transition-transform",
                              cbSchedule ? "translate-x-[18px]" : "translate-x-[3px]"
                            )}
                          />
                        </button>
                        <span>Đặt lịch chạy</span>
                      </label>

                      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-bold select-none">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={cbLoop}
                          onClick={() => setCbLoop((p) => !p)}
                          className={cn(
                            "inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                            cbLoop ? "bg-blue-600" : "bg-slate-200 dark:bg-white/15"
                          )}
                        >
                          <span
                            className={cn(
                              "inline-block size-3.5 rounded-full bg-white shadow-xs transition-transform",
                              cbLoop ? "translate-x-[18px]" : "translate-x-[3px]"
                            )}
                          />
                        </button>
                        <span>Đặt hàng lặp lại</span>
                      </label>
                    </div>

                    {cbSchedule && (
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                        <label className="mb-1 block text-[12.5px] font-semibold">Chọn thời gian</label>
                        <input
                          type="datetime-local"
                          value={timeOrder}
                          onChange={(e) => setTimeOrder(e.target.value)}
                          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] dark:border-white/10 dark:bg-[#1b1c22]"
                        />
                        <div className="mt-1.5 flex items-center gap-1 text-[11.5px] text-slate-500">
                          <Info className="size-3.5 text-blue-500" /> Múi giờ: +07:00
                        </div>
                      </div>
                    )}

                    {cbLoop && (
                      <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                        <div>
                          <label className="mb-1 block text-[12px] font-medium">Số lần lặp lại</label>
                          <input
                            type="number"
                            min={1}
                            value={quantityLoop}
                            onChange={(e) => setQuantityLoop(Number(e.target.value))}
                            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] dark:border-white/10 dark:bg-[#1b1c22]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[12px] font-medium">Giãn cách (phút)</label>
                          <input
                            type="number"
                            min={5}
                            value={timeLoop}
                            onChange={(e) => setTimeLoop(Number(e.target.value))}
                            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] dark:border-white/10 dark:bg-[#1b1c22]"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-600/20 bg-blue-600/[0.08] p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400">
                          <Wallet className="size-5" />
                        </div>
                        <div>
                          <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            TỔNG THANH TOÁN
                          </div>
                          <div className="text-[20px] leading-tight font-bold text-blue-600 dark:text-blue-400">
                            {formatVnd(totalPayment)}
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting || !activeServer || activeServer.status !== "active"}
                        className="rounded-xl bg-[#2563eb] px-6 py-2.5 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
                      >
                        {submitting ? "Đăng Xử Lý..." : "Tạo Đơn Hàng"}
                      </button>
                    </div>
                  </div>
                )}
                  </form>
            </div>
          </div>

          {/* RIGHT COLUMN (4 cols) */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#15171c]">
              <div className="flex items-center gap-3">
                <img
                  src={`https://ui-avatars.com/api/?background=2563eb&color=fff&bold=true&name=${encodeURIComponent(user?.name || "Khách")}`}
                  alt={user?.name || "User"}
                  className="size-10 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-bold text-slate-900 dark:text-slate-100">
                    {user?.name || "Chưa đăng nhập"}
                  </div>
                  <div className="truncate text-[12px] font-medium text-slate-500 dark:text-slate-400">
                    {user?.email || "Đăng nhập để đặt đơn"}
                  </div>
                </div>
              </div>

              <div className="my-3.5 border-b border-dashed border-slate-200 dark:border-white/10" />

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="text-[11px] font-semibold text-slate-500">Số dư</div>
                  <div className="truncate text-[14px] font-bold text-blue-600 dark:text-blue-400">
                    {formatVnd(user?.balance || 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="text-[11px] font-semibold text-slate-500">Đã tiêu</div>
                  <div className="truncate text-[14px] font-bold text-blue-600 dark:text-blue-400">
                    {formatVnd(user?.total_spent || 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="text-[11px] font-semibold text-slate-500">Tổng nạp</div>
                  <div className="truncate text-[14px] font-bold text-blue-600 dark:text-blue-400">
                    {formatVnd(user?.total_deposited || 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="text-[11px] font-semibold text-slate-500">Cấp độ</div>
                  <div className="truncate text-[14px] font-bold text-amber-500">
                    {levelDisplay}
                  </div>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-4 gap-2 border-t border-slate-100 pt-3.5 text-center dark:border-white/[0.08]">
                {[
                  { label: "Nạp tiền", href: "/recharge", icon: CreditCard },
                  { label: "Biến động", href: "/transactions", icon: Activity },
                  { label: "Đơn hàng", href: "/orders", icon: Package },
                  { label: "Hỗ trợ", href: "/tickets", icon: Headphones },
                ].map((act) => {
                  const Icon = act.icon
                  return (
                    <Link key={act.href} href={act.href} className="group block">
                      <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/15 dark:text-blue-400">
                        <Icon className="size-4.5" />
                      </div>
                      <div className="mt-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        {act.label}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Notice Before Ordering Card (Exact Laravel Service/Index.jsx) */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#15171c]">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="size-4.5" />
                </div>
                <h6 className="text-[12.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-slate-100">
                  LƯU Ý TRƯỚC KHI MUA HÀNG
                </h6>
              </div>

              <div className="mb-3 rounded-xl border border-dashed border-rose-300 bg-rose-50/90 p-3 dark:border-rose-500/40 dark:bg-rose-500/10">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <p className="text-[12px] leading-relaxed font-medium text-rose-800 dark:text-rose-300">
                    <strong>Nghiêm cấm hành vi vi phạm pháp luật:</strong> (lừa đảo, bôi nhọ,
                    chính trị, đồi trụy...). Cố tình vi phạm sẽ bị khóa tài khoản vĩnh viễn, thu hồi
                    số dư và bạn phải tự chịu trách nhiệm trước pháp luật.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="mb-1 flex items-center gap-2">
                    <Globe className="size-4 shrink-0 text-amber-500" />
                    <span className="text-[12.5px] font-bold text-slate-900 dark:text-slate-100">
                      Chế độ công khai
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Bài viết hoặc tài khoản phải ở chế độ Công khai (Public). Hệ thống báo lỗi nếu
                    không quét được.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="mb-1 flex items-center gap-2">
                    <Copy className="size-4 shrink-0 text-amber-500" />
                    <span className="text-[12.5px] font-bold text-slate-900 dark:text-slate-100">
                      Không mua đè đơn
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Không đặt nhiều đơn cùng link khi đơn cũ chưa hoàn thành.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="mb-1 flex items-center gap-2">
                    <Link2 className="size-4 shrink-0 text-amber-500" />
                    <span className="text-[12.5px] font-bold text-slate-900 dark:text-slate-100">
                      Đúng định dạng link
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Sai link vẫn bị trừ tiền và không hoàn lại — kiểm tra kỹ trước khi gửi.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="mb-1 flex items-center gap-2">
                    <Clock className="size-4 shrink-0 text-amber-500" />
                    <span className="text-[12.5px] font-bold text-slate-900 dark:text-slate-100">
                      Thời gian xử lý
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Tốc độ phụ thuộc máy chủ và tải hệ thống, có thể chênh lệch so với ước tính.
                  </p>
                </div>
              </div>
            </div>

            {/* Fast Support Card (Exact Laravel Service/Index.jsx) */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#15171c]">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  <Headphones className="size-4.5" />
                </div>
                <h6 className="text-[12.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-slate-100">
                  HỖ TRỢ NHANH
                </h6>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <a
                  href={telegramHref(supportContact.support_telegram)}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={!supportContact.support_telegram}
                  onClick={(event) => {
                    if (!supportContact.support_telegram) event.preventDefault()
                  }}
                  className="flex flex-col items-center gap-0.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2 py-1.5 text-center transition-all hover:-translate-y-0.5 hover:border-sky-400 hover:bg-sky-50/60 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-sky-500/40"
                >
                  <div className="flex size-6 items-center justify-center rounded-full bg-sky-500 text-white">
                    <Send className="size-3" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                    Telegram
                  </div>
                  <div className="max-w-full truncate text-[9.5px] font-medium text-blue-600 dark:text-blue-400">
                    {contactLabel(supportContact.support_telegram, "telegram")}
                  </div>
                </a>

                <a
                  href={zaloHref(supportContact.support_zalo)}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={!supportContact.support_zalo}
                  onClick={(event) => {
                    if (!supportContact.support_zalo) event.preventDefault()
                  }}
                  className="flex flex-col items-center gap-0.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2 py-1.5 text-center transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50/60 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-blue-500/40"
                >
                  <div className="flex size-6 items-center justify-center rounded-full bg-blue-600 text-white">
                    <MessageCircle className="size-3" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                    Zalo
                  </div>
                  <div className="max-w-full truncate text-[9.5px] font-medium text-blue-600 dark:text-blue-400">
                    {contactLabel(supportContact.support_zalo, "zalo")}
                  </div>
                </a>

                <Link
                  href="/tickets"
                  className="flex flex-col items-center gap-0.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2 py-1.5 text-center transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50/60 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-emerald-500/40"
                >
                  <div className="flex size-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Headphones className="size-3" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                    Ticket
                  </div>
                  <div className="text-[9.5px] font-medium text-blue-600 dark:text-blue-400">
                    Gửi yêu cầu
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={showConfirmModal}
        onCancel={() => !submitting && setShowConfirmModal(false)}
        footer={null}
        width={460}
        centered
        closable={!submitting}
        mask={{ closable: !submitting }}
        destroyOnHidden
      >
        <div className="pt-1">
          {/* Header */}
          <div className="flex items-center gap-3 pb-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <ShoppingCart className="size-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Xác nhận đặt hàng
              </h3>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                Kiểm tra lại thông tin đơn hàng trước khi thanh toán.
              </p>
            </div>
          </div>

          {/* Receipt Summary Card */}
          <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-[13px] dark:border-white/[0.08] dark:bg-white/[0.03]">
            <div className="flex items-start justify-between gap-3">
              <span className="shrink-0 text-slate-500 dark:text-slate-400">Dịch vụ</span>
              <span className="text-right font-semibold text-slate-800 dark:text-slate-100">
                {activeService?.name}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <span className="shrink-0 text-slate-500 dark:text-slate-400">Máy chủ</span>
              <div className="flex max-w-[260px] flex-wrap items-center justify-end gap-1.5 text-right">
                <span className="rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                  #{activeServer?.id}
                </span>
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {activeServer?.name}
                </span>
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <span className="shrink-0 text-slate-500 dark:text-slate-400">
                {multiBuy ? "Số lượng đơn" : "Liên kết / UID"}
              </span>
              <span className="max-w-[250px] truncate text-right font-mono text-[12.5px] font-semibold text-blue-600 dark:text-blue-400">
                {multiBuy ? `${parsedMultiItems.length} đơn hàng` : objectId.trim()}
              </span>
            </div>

            {isReactionEnabled && (() => {
              const rx = REACTION_OPTIONS.find((r) => r.key === selectedReaction)
              return rx ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">Cảm xúc</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 text-[12px] font-semibold dark:border-white/10 dark:bg-[#1b1c22]">
                    <img src={rx.img} alt={rx.label} className="size-4 object-contain" />
                    <span>{rx.label}</span>
                  </span>
                </div>
              ) : null
            })()}

            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">
                {isCommentMode ? "Số bình luận" : "Số lượng"}
              </span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                {effectiveQuantity.toLocaleString("vi-VN")}
              </span>
            </div>

            {appliedCoupon && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Mã giảm giá</span>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[12px] font-bold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  {appliedCoupon.code} (-{appliedCoupon.discount_percent}%)
                </span>
              </div>
            )}

            <div className="my-2 border-t border-dashed border-slate-200 dark:border-white/10" />

            <div className="flex items-baseline justify-between gap-3 pt-0.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Tổng thanh toán
              </span>
              <span className="font-mono text-[20px] font-extrabold tracking-tight text-blue-600 dark:text-blue-400">
                {formatVnd(totalPayment)}
              </span>
            </div>

            {user && (
              <div className="flex items-center justify-between gap-3 text-[12px]">
                <span className="text-slate-400">Số dư còn lại dự kiến</span>
                <span
                  className={cn(
                    "font-mono font-semibold",
                    (user.balance || 0) >= totalPayment
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-500"
                  )}
                >
                  {formatVnd(Math.max(0, (user.balance || 0) - totalPayment))}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setShowConfirmModal(false)}
              className="h-10 rounded-xl border border-slate-200 bg-white text-[13.5px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={confirmCreateOrder}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 text-[13.5px] font-bold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-60"
            >
              <CheckCircle2 className="size-4" />
              <span>{submitting ? "Đang xử lý..." : "Xác nhận thanh toán"}</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Server Progress Reference Modal (Exact Laravel Service/Index.jsx) */}
      <Modal
        open={showProgressModal}
        onCancel={() => setShowProgressModal(false)}
        footer={null}
        width={620}
        centered
        title={
          <div className="flex items-center gap-2 text-[14.5px] font-bold">
            <Eye className="size-4.5 text-blue-600" />
            <span>
              ID: {activeServer?.id} —{" "}
              {progressData.total > 0
                ? `${progressData.total} đơn gần nhất`
                : "Tiến độ tham khảo"}
            </span>
          </div>
        }
      >
        <div className="pt-2">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {progressData.total > 0 ? (
              <>
                <span className="inline-flex rounded-full border border-emerald-300/70 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Hoàn tất: {progressData.completedPercent}%
                </span>
                <span className="inline-flex rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                  Đang chạy: {progressData.uncompletedPercent}%
                </span>
              </>
            ) : (
              <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-400">
                Chưa có đơn hàng nào
              </span>
            )}
            {progressLoading && (
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Spin size="small" /> Đang tải...
              </span>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:bg-[#1b1c22] dark:text-slate-400">
              <div className="w-[44%]">THỜI GIAN</div>
              <div className="w-[56%]">DỮ LIỆU</div>
            </div>

            <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
              {progressData.data.length > 0 ? (
                progressData.data.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="w-[44%]">
                      <div className="text-[12px] text-slate-500 dark:text-slate-400">
                        {item.timeText}
                      </div>
                      <div
                        className={cn(
                          "mt-0.5 text-[12px] font-bold",
                          item.statusText === "Hoàn thành"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : item.statusText === "Đang chờ"
                              ? "text-sky-600 dark:text-sky-400"
                              : "text-amber-600 dark:text-amber-400"
                        )}
                      >
                        {item.statusText}
                      </div>
                    </div>
                    <div className="w-[56%]">
                      <div className="mb-1 text-[12px] font-bold text-slate-800 dark:text-slate-100">
                        {item.dataText}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${Math.min(100, item.percent)}%` }}
                          />
                        </div>
                        <span className="min-w-[38px] text-right text-[12px] font-bold text-emerald-600 dark:text-emerald-400">
                          {item.percent}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-slate-400">
                  <Package className="mx-auto mb-2 size-9 opacity-40" />
                  <div className="text-[13px] font-semibold text-slate-600 dark:text-slate-300">
                    Chưa có đơn hàng nào trên máy chủ này
                  </div>
                  <div className="mt-1 text-[12px] text-slate-400">
                    Các đơn hàng mới của thành viên mua theo máy chủ này sẽ hiển thị tại đây
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>
      {/* Modal Chi tiết đơn hàng khách hàng */}
      {viewingOrder && (
        <div
          onClick={() => setViewingOrder(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#15171c]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
                Chi tiết đơn hàng{" "}
                <span className="font-mono text-blue-600 dark:text-blue-400">
                  #{viewingOrder.order_code}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setViewingOrder(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Dịch vụ</span>
                <span className="text-right font-semibold">
                  {viewingOrder.service_name} (
                  {viewingOrder.server_id
                    ? `SV${viewingOrder.server_id}`
                    : viewingOrder.server_code}
                  )
                </span>
              </div>
              {viewingOrder.server_name && (
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Gói máy chủ</span>
                  <span className="text-right text-slate-700 dark:text-slate-300">
                    {viewingOrder.server_name}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Liên kết / UID</span>
                <span className="max-w-[280px] truncate font-mono text-blue-600 dark:text-blue-400">
                  {viewingOrder.target_link}
                </span>
              </div>
              {viewingOrder.reaction && (() => {
                const rx = REACTION_OPTIONS.find(
                  (r) => r.key === viewingOrder.reaction?.toLowerCase()
                )
                return (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Cảm xúc</span>
                    {rx ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[12px] font-semibold dark:border-white/10 dark:bg-white/[0.04]">
                        <img src={rx.img} alt={rx.label} className="size-5 object-contain" />
                        <span>{rx.label}</span>
                      </span>
                    ) : (
                      <span className="font-semibold">{viewingOrder.reaction}</span>
                    )}
                  </div>
                )
              })()}
              {viewingOrder.comments && viewingOrder.comments.trim() && (
                <div>
                  <div className="mb-1 text-slate-500">Nội dung bình luận</div>
                  <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-[12px] dark:border-white/10 dark:bg-white/[0.04]">
                    {viewingOrder.comments
                      .split(/\r?\n/)
                      .map((l) => l.trim())
                      .filter(Boolean)
                      .map((line, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="shrink-0 font-mono text-[11px] font-bold text-slate-400">
                            {idx + 1}.
                          </span>
                          <span className="break-words text-slate-700 dark:text-slate-200">
                            {line}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-white/[0.04]">
                <div>
                  <div className="text-[11px] text-slate-400">Số lượng</div>
                  <div className="font-bold">
                    {Number(viewingOrder.quantity || 0).toLocaleString("vi-VN")}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Bắt đầu</div>
                  <div className="font-bold">
                    {Number(viewingOrder.start_count || 0).toLocaleString("vi-VN")}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Đã chạy</div>
                  <div className="font-bold text-blue-600 dark:text-blue-400">
                    {Math.max(
                      0,
                      Number(viewingOrder.quantity || 0) - Number(viewingOrder.remains || 0)
                    ).toLocaleString("vi-VN")}
                  </div>
                </div>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Thanh toán</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {formatVnd(viewingOrder.total_price)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Trạng thái</span>
                <span
                  className={cn(
                    "inline-flex rounded-md border px-2 py-0.5 text-[11.5px] font-semibold",
                    (ORDER_STATUS_BADGE[viewingOrder.status] || ORDER_STATUS_BADGE.pending).cls
                  )}
                >
                  {(ORDER_STATUS_BADGE[viewingOrder.status] || ORDER_STATUS_BADGE.pending).label}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Thời gian tạo</span>
                <span className="text-slate-500">{formatDateTime(viewingOrder.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
