"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  Headphones,
  Info,
  KeyRound,
  Layers,
  Menu,
  MessageCircle,
  Moon,
  Play,
  Plus,
  RefreshCw,
  Save,
  Send,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Terminal,
  Trash2,
  Wallet,
  X,
  Zap,
} from "lucide-react"
import { Spin } from "antd"
import { useTheme } from "@/components/theme-provider"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { LocaleCurrencySwitcher } from "@/components/dashboard/locale-currency-switcher"
import { getApiBaseUrl, laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { formatVnd, type SessionUser } from "@/lib/types"
import { cn } from "@/lib/utils"

type DocsTab = "overview" | "smm-v2" | "products"
type CodeLang = "curl" | "php" | "js" | "python"

interface PublicSettings {
  contact?: {
    site_name?: string
    support_telegram?: string | null
    support_zalo?: string | null
  }
  branding?: {
    logo?: string | null
    logo_dark?: string | null
    site_name?: string | null
  }
}

interface EndpointDoc {
  id: string
  title: string
  action: string
  description: string
  params: { name: string; required?: boolean; desc: string }[]
  responseExample: string
}

const SMM_V2_ENDPOINTS: EndpointDoc[] = [
  {
    id: "services",
    title: "Danh sách dịch vụ",
    action: "services",
    description: "Lấy toàn bộ danh sách dịch vụ đang hoạt động kèm giá theo cấp bậc tài khoản của bạn.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "services" },
    ],
    responseExample: `[
  {
    "service": 41,
    "name": "SV10 - SUB VIP DẠNG MỚI",
    "type": "Default",
    "category": "Facebook Tăng Theo Dõi",
    "rate": "1600",
    "min": "100",
    "max": "100000",
    "refill": true,
    "cancel": true
  }
]`,
  },
  {
    id: "add",
    title: "Tạo đơn hàng mới",
    action: "add",
    description: "Tạo đơn hàng tự động cho dịch vụ SMM. Hỗ trợ Default, Custom Comments, Comment Replies và Reaction.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "add" },
      { name: "service", required: true, desc: "ID dịch vụ (service)" },
      { name: "link", required: true, desc: "Đường dẫn hoặc UID cần tăng" },
      { name: "quantity", required: true, desc: "Số lượng cần mua (bắt buộc với Default)" },
      { name: "comments", desc: "Danh sách bình luận, mỗi dòng 1 comment (với Custom Comments)" },
      { name: "reaction", desc: "Loại cảm xúc: like, love, care, haha, wow, sad, angry" },
    ],
    responseExample: `{
  "order": 10248
}`,
  },
  {
    id: "status",
    title: "Kiểm tra trạng thái đơn hàng",
    action: "status",
    description: "Kiểm tra tiến độ 1 đơn hàng (`order`) hoặc nhiều đơn hàng cùng lúc (`orders`, phân tách bằng dấu phẩy).",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "status" },
      { name: "order", desc: "ID đơn hàng (dùng cho 1 đơn)" },
      { name: "orders", desc: "Danh sách ID đơn cách nhau bởi dấu phẩy (tối đa 100 đơn)" },
    ],
    responseExample: `{
  "charge": "160",
  "start_count": "1200",
  "status": "In progress",
  "remains": "35",
  "currency": "USD"
}`,
  },
  {
    id: "refill",
    title: "Yêu cầu bảo hành (Refill)",
    action: "refill",
    description: "Gửi yêu cầu bảo hành cho đơn hàng thuộc dịch vụ có hỗ trợ Refill.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "refill" },
      { name: "order", required: true, desc: "ID đơn hàng cần bảo hành" },
    ],
    responseExample: `{
  "refill": "1"
}`,
  },
  {
    id: "refill_status",
    title: "Trạng thái bảo hành",
    action: "refill_status",
    description: "Kiểm tra kết quả xử lý yêu cầu bảo hành theo mã Refill ID.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "refill_status" },
      { name: "refill", required: true, desc: "ID yêu cầu bảo hành" },
    ],
    responseExample: `{
  "status": "Completed"
}`,
  },
  {
    id: "cancel",
    title: "Hủy đơn hàng",
    action: "cancel",
    description: "Gửi yêu cầu hủy đơn hàng và hoàn tiền cho các dịch vụ có hỗ trợ hủy.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "cancel" },
      { name: "orders", required: true, desc: "ID đơn hàng (hoặc danh sách ID cách nhau bằng dấu phẩy)" },
    ],
    responseExample: `[
  {
    "order": 10248,
    "cancel": 1
  }
]`,
  },
  {
    id: "balance",
    title: "Kiểm tra số dư tài khoản",
    action: "balance",
    description: "Lấy số dư hiện tại và đơn vị tiền tệ của tài khoản.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "balance" },
    ],
    responseExample: `{
  "balance": "15840",
  "currency": "USD"
}`,
  },
]

const PRODUCT_ENDPOINTS: EndpointDoc[] = [
  {
    id: "products_list",
    title: "Danh sách sản phẩm số",
    action: "products",
    description: "Lấy danh sách các sản phẩm tài khoản/nguyên liệu đang còn hàng trên hệ thống.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "products" },
    ],
    responseExample: `{
  "status": "success",
  "data": [
    {
      "id": 1,
      "name": "Clone Via Việt XMDT",
      "price": 25000,
      "stock": 42
    }
  ]
}`,
  },
  {
    id: "products_buy",
    title: "Mua sản phẩm tự động",
    action: "buy_product",
    description: "Đặt mua sản phẩm theo ID và số lượng, nhận dữ liệu tài khoản trả về ngay lập tức.",
    params: [
      { name: "key", required: true, desc: "API Key của tài khoản" },
      { name: "action", required: true, desc: "buy_product" },
      { name: "product_id", required: true, desc: "ID sản phẩm cần mua" },
      { name: "quantity", required: true, desc: "Số lượng cần mua" },
    ],
    responseExample: `{
  "status": "success",
  "order_code": "PRD-98213",
  "items": [
    "uid|pass|2fa|cookie"
  ]
}`,
  },
]

function buildCodeSnippet(lang: CodeLang, endpoint: string, apiKey: string, ep: EndpointDoc): string {
  const sampleFields: Record<string, string> = {
    key: apiKey || "YOUR_API_KEY",
    action: ep.action,
  }
  if (ep.action === "add") {
    sampleFields.service = "41"
    sampleFields.link = "https://www.facebook.com/profile.php?id=100000000"
    sampleFields.quantity = "1000"
  } else if (ep.action === "status" || ep.action === "refill") {
    sampleFields.order = "10248"
  } else if (ep.action === "refill_status") {
    sampleFields.refill = "1"
  } else if (ep.action === "cancel") {
    sampleFields.orders = "10248"
  } else if (ep.action === "buy_product") {
    sampleFields.product_id = "1"
    sampleFields.quantity = "1"
  }

  if (lang === "curl") {
    const flags = Object.entries(sampleFields)
      .map(([k, v]) => `  -d "${k}=${v}"`)
      .join(" \\\n")
    return `curl -X POST "${endpoint}" \\\n  -H "Content-Type: application/x-www-form-urlencoded" \\\n${flags}`
  }

  if (lang === "php") {
    const arr = Object.entries(sampleFields)
      .map(([k, v]) => `    '${k}' => '${v}',`)
      .join("\n")
    return `<?php\n$ch = curl_init('${endpoint}');\ncurl_setopt($ch, CURLOPT_RETURNTRANSFER, true);\ncurl_setopt($ch, CURLOPT_POST, true);\ncurl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([\n${arr}\n]));\n$response = curl_exec($ch);\ncurl_close($ch);\nprint_r(json_decode($response, true));`
  }

  if (lang === "js") {
    const body = Object.entries(sampleFields)
      .map(([k, v]) => `  ${k}: "${v}",`)
      .join("\n")
    return `const res = await fetch("${endpoint}", {\n  method: "POST",\n  headers: { "Content-Type": "application/x-www-form-urlencoded" },\n  body: new URLSearchParams({\n${body}\n  }),\n});\nconst data = await res.json();\nconsole.log(data);`
  }

  const pyDict = Object.entries(sampleFields)
    .map(([k, v]) => `    "${k}": "${v}",`)
    .join("\n")
  return `import requests\n\nres = requests.post("${endpoint}", data={\n${pyDict}\n})\nprint(res.json())`
}

export function ApiDocsPortal({ initialUser }: { initialUser: SessionUser | null }) {
  const messageApi = useNotify()
  const { resolvedTheme, setTheme } = useTheme()
  useCurrency()

  const [activeTab, setActiveTab] = React.useState<DocsTab>("overview")
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [navSwitchOpen, setNavSwitchOpen] = React.useState(false)
  const [codeLang, setCodeLang] = React.useState<CodeLang>("curl")
  const [showKey, setShowKey] = React.useState(false)
  const [managingKey, setManagingKey] = React.useState(false)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [mounted, setMounted] = React.useState(false)

  const [user, setUser] = React.useState<SessionUser | null>(initialUser)
  const [settings, setSettings] = React.useState<PublicSettings>({})

  // IP Whitelist state (giống Laravel Bảo mật IP Whitelist)
  const [ipWhitelist, setIpWhitelist] = React.useState<string>("")
  const [currentIp, setCurrentIp] = React.useState<string>("127.0.0.1")
  const [savingWhitelist, setSavingWhitelist] = React.useState(false)

  // Interactive API V2 Test Playground state
  const playgroundRef = React.useRef<HTMLDivElement>(null)
  const [testAction, setTestAction] = React.useState<string>("balance")
  const [testKey, setTestKey] = React.useState<string>(initialUser?.api_token || "")
  const [testParams, setTestParams] = React.useState<Record<string, string>>({
    service: "",
    link: "",
    quantity: "100",
    comments: "",
    reaction: "",
    order: "",
    orders: "",
    refill: "",
  })
  const [testing, setTesting] = React.useState(false)
  const [testResult, setTestResult] = React.useState<{
    status: number
    ok: boolean
    durationMs: number
    body: string
  } | null>(null)

  React.useEffect(() => {
    setMounted(true)

    Promise.all([
      laravelApiFetch("/settings/public")
        .then((r) => r.json())
        .catch(() => ({})),
      laravelApiFetch("/auth/me")
        .then((r) => r.json())
        .catch(() => ({})),
      laravelApiFetch("/profile")
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({})),
    ]).then(([pub, me, prof]) => {
      setSettings((pub as PublicSettings) || {})
      const loadedUser = (me as { user?: SessionUser | null })?.user
      if (loadedUser) {
        setUser(loadedUser)
        setTestKey((prev) => prev || loadedUser.api_token || "")
      }
      const pData = prof as { api_whitelist?: string; current_ip?: string }
      if (typeof pData.api_whitelist === "string") setIpWhitelist(pData.api_whitelist)
      if (pData.current_ip) setCurrentIp(pData.current_ip)
    })
  }, [])

  const isDark = mounted && resolvedTheme === "dark"
  const siteName = settings.branding?.site_name || settings.contact?.site_name || "SMMV5"
  const logoSrc = getUploadThumbnailUrl(
    (isDark ? settings.branding?.logo_dark : settings.branding?.logo) ||
      settings.branding?.logo ||
      settings.branding?.logo_dark ||
      null,
    180,
    false
  )
  const baseEndpoint = `${getApiBaseUrl()}/api/v2`
  const apiKey = user?.api_token || ""
  const userAvatarUrl = getUploadThumbnailUrl(user?.avatar_url, 64, true)

  const tgHref = settings.contact?.support_telegram
    ? settings.contact.support_telegram.startsWith("http")
      ? settings.contact.support_telegram
      : `https://t.me/${settings.contact.support_telegram.replace(/^@/, "")}`
    : "/tickets"

  const zaloHref = settings.contact?.support_zalo
    ? settings.contact.support_zalo.startsWith("http")
      ? settings.contact.support_zalo
      : `https://zalo.me/${settings.contact.support_zalo.replace(/\s+/g, "")}`
    : "/tickets"

  function copyText(text: string, id: string, label = "Đã sao chép!") {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopiedId(id)
        messageApi.success(label)
        window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800)
      },
      () => messageApi.warning("Không thể sao chép.")
    )
  }

  function jumpToTest(action: string) {
    setTestAction(action)
    setTestResult(null)
    playgroundRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  async function handleManageApiKey() {
    if (!user || managingKey) return

    const isRotating = Boolean(apiKey)
    if (
      isRotating &&
      !window.confirm(
        "Đổi API Token sẽ làm token hiện tại mất hiệu lực ngay. Bạn có chắc muốn tiếp tục?"
      )
    ) {
      return
    }

    setManagingKey(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({
          action: isRotating ? "regenerate_api_key" : "create_api_key",
        }),
      })
      const data = (await res.json()) as {
        error?: string
        message?: string
        api_token?: string
        user?: SessionUser
      }

      if (!res.ok) {
        messageApi.error(data.error || "Không thể cập nhật API Token.")
        return
      }

      const nextToken = data.api_token || data.user?.api_token || ""
      setUser(data.user || { ...user, api_token: nextToken })
      setTestKey(nextToken)
      setShowKey(true)
      setTestResult(null)
      messageApi.success(
        data.message || (isRotating ? "Đã đổi API Token!" : "Đã tạo API Token!")
      )
    } catch {
      messageApi.error("Không thể kết nối máy chủ Laravel.")
    } finally {
      setManagingKey(false)
    }
  }

  const whitelistLines = React.useMemo(
    () =>
      ipWhitelist
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    [ipWhitelist]
  )

  async function handleSaveWhitelist(nextValue?: string) {
    if (!user) {
      messageApi.warning("Vui lòng đăng nhập để cấu hình IP Whitelist.")
      return
    }
    const payload = typeof nextValue === "string" ? nextValue : ipWhitelist
    setSavingWhitelist(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({
          action: "save_api_whitelist",
          api_whitelist: payload.trim(),
        }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        message?: string
        error?: string
        api_whitelist?: string
      }
      if (!res.ok) {
        messageApi.error(data.error || "Lưu cài đặt IP Whitelist thất bại.")
        return
      }
      setIpWhitelist(data.api_whitelist ?? payload.trim())
      messageApi.success(data.message || "Đã lưu cài đặt IP Whitelist thành công!")
    } catch {
      messageApi.error("Không thể kết nối máy chủ Laravel.")
    } finally {
      setSavingWhitelist(false)
    }
  }

  function handleAddCurrentIp() {
    if (!currentIp) return
    if (whitelistLines.includes(currentIp)) {
      messageApi.info(`IP ${currentIp} đã có trong danh sách.`)
      return
    }
    const next = [...whitelistLines, currentIp].join("\n")
    setIpWhitelist(next)
    messageApi.success(`Đã thêm IP ${currentIp} vào danh sách!`)
  }

  function handleClearWhitelist() {
    setIpWhitelist("")
    void handleSaveWhitelist("")
  }

  async function handleRunApiTest(e: React.FormEvent) {
    e.preventDefault()
    const keyVal = testKey.trim()
    if (!keyVal) {
      messageApi.warning("Vui lòng nhập API Key để test.")
      return
    }

    const form = new URLSearchParams()
    form.set("key", keyVal)
    form.set("action", testAction)

    const currentEp = SMM_V2_ENDPOINTS.find((ep) => ep.action === testAction)
    if (currentEp) {
      for (const p of currentEp.params) {
        if (p.name === "key" || p.name === "action") continue
        const val = (testParams[p.name] || "").trim()
        if (val !== "") {
          form.set(p.name, val)
        }
      }
    }

    setTesting(true)
    const started = performance.now()
    try {
      const res = await fetch(baseEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: form.toString(),
      })
      const durationMs = Math.round(performance.now() - started)
      const rawText = await res.text()
      let pretty = rawText
      try {
        pretty = JSON.stringify(JSON.parse(rawText), null, 2)
      } catch {
        // keep raw text if non-JSON
      }
      setTestResult({
        status: res.status,
        ok: res.ok,
        durationMs,
        body: pretty,
      })
    } catch (err) {
      const durationMs = Math.round(performance.now() - started)
      setTestResult({
        status: 0,
        ok: false,
        durationMs,
        body: JSON.stringify(
          {
            error: "Không thể kết nối tới " + baseEndpoint,
            detail: err instanceof Error ? err.message : String(err),
          },
          null,
          2
        ),
      })
    } finally {
      setTesting(false)
    }
  }

  const tabTitles: Record<DocsTab, string> = {
    overview: "Tài liệu API",
    "smm-v2": "API SMM V2",
    products: "API Products",
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0b0d11] text-slate-200 select-none">
      <div className="space-y-4 p-4">
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-1 py-1">
          <Link href="/home" className="flex items-center gap-2.5">
            {logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoSrc} alt={siteName} className="h-9 w-auto max-w-[165px] object-contain" />
            ) : (
              <span className="flex items-center gap-2 text-[19px] font-black tracking-tight text-white">
                <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-[14px] text-white">
                  <Code2 className="size-4.5" />
                </span>
                {siteName}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Mode Switcher Dropdown (Tài liệu API <-> Trang chủ) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNavSwitchOpen((prev) => !prev)}
            className="flex h-10 w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 text-[13px] font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.06]"
          >
            <span className="flex items-center gap-2">
              <FileCode2 className="size-4 text-slate-400" />
              Tài liệu API
            </span>
            <ChevronDown
              className={cn("size-4 text-slate-400 transition-transform", navSwitchOpen && "rotate-180")}
            />
          </button>
          {navSwitchOpen && (
            <div className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-white/10 bg-[#14171f] p-1 shadow-xl">
              <Link
                href="/home"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
              >
                <ArrowLeft className="size-3.5" />
                Quay lại Dashboard
              </Link>
              <Link
                href="/new"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
              >
                <Zap className="size-3.5 text-blue-400" />
                Tạo đơn hàng mới
              </Link>
            </div>
          )}
        </div>

        {/* Support Contact Cards (Telegram + Zalo giống ảnh mẫu) */}
        <div className="space-y-2">
          <a
            href={tgHref}
            target={tgHref.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-emerald-500/35 bg-gradient-to-r from-emerald-500/10 to-cyan-500/5 px-3 py-2.5 transition hover:border-emerald-400/60"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sky-400">
              <Send className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[12.5px] font-bold text-white">Liên Hệ Hỗ Trợ</div>
              <div className="truncate text-[11px] text-slate-400">Hỗ Trợ Từ 8h - 20h hàng ngày</div>
            </div>
          </a>

          <a
            href={zaloHref}
            target={zaloHref.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-blue-500/35 bg-gradient-to-r from-blue-500/10 to-indigo-500/5 px-3 py-2.5 transition hover:border-blue-400/60"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[11px] font-extrabold text-blue-400">
              Zalo
            </span>
            <div className="min-w-0">
              <div className="truncate text-[12.5px] font-bold text-white">Liên Hệ Hỗ Trợ</div>
              <div className="truncate text-[11px] text-slate-400">Hỗ Trợ Từ 8h - 20h hàng ngày</div>
            </div>
          </a>
        </div>

        {/* Docs Navigation Links */}
        <nav className="space-y-1 pt-2">
          {[
            { id: "overview" as const, label: "Tài liệu API", icon: BookOpen },
            { id: "smm-v2" as const, label: "API SMM V2", icon: Server },
            { id: "products" as const, label: "API Products", icon: Box },
          ].map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id)
                  setMobileMenuOpen(false)
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold transition",
                  active
                    ? "border border-blue-500/35 bg-blue-600/15 text-blue-400"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Sidebar Bottom: Balance + User Card + Copyright */}
      <div className="space-y-2.5 border-t border-white/[0.07] p-4">
        {user ? (
          <>
            <Link
              href="/recharge"
              className="flex h-9 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 font-mono text-[12.5px] font-bold text-blue-400 transition hover:border-blue-500/40 hover:bg-blue-500/10"
            >
              <Wallet className="size-3.5" />
              {formatVnd(user.balance)}
            </Link>
            <Link
              href="/profile"
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 transition hover:border-white/20"
            >
              {userAvatarUrl ? (
                <img
                  src={userAvatarUrl}
                  alt={user.name || user.username}
                  className="size-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/25 text-[13px] font-bold text-indigo-300 uppercase">
                  {(user.name || user.username || "U").slice(0, 1)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-bold text-white">{user.name}</div>
                <div className="truncate text-[11px] text-slate-400">@{user.username}</div>
              </div>
            </Link>
          </>
        ) : (
          <Link
            href="/login?next=/docs-api-v2"
            className="flex h-9 items-center justify-center rounded-xl bg-blue-600 text-[13px] font-bold text-white transition hover:bg-blue-700"
          >
            Đăng nhập để lấy API Key
          </Link>
        )}

        <div className="pt-1 text-center text-[10.5px] text-slate-500">
          © {new Date().getFullYear()} {siteName} — API Portal
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#08090d] text-slate-100">
      {/* Desktop Dedicated Sidebar */}
      <aside className="hidden w-[256px] shrink-0 border-r border-white/[0.07] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="h-full w-[264px] border-r border-white/10" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#0b0d11]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 lg:hidden"
              aria-label="Mở menu API"
            >
              <Menu className="size-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-blue-500/25 bg-blue-500/10 text-blue-400">
                <BookOpen className="size-4" />
              </span>
              <h1 className="text-[15.5px] font-bold text-white">{tabTitles[activeTab]}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LocaleCurrencySwitcher />
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/10 hover:text-white"
              title="Đổi giao diện Sáng / Tối"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Link
              href="/home"
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[12.5px] font-semibold text-slate-200 transition hover:bg-white/10 sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" />
              Dashboard
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1060px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Main Hero Integration Card (1:1 ảnh mẫu) */}
              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101218] shadow-2xl">
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-[20px] font-extrabold tracking-tight text-white">
                        API Integration
                      </h2>
                      <span className="rounded-md border border-blue-500/30 bg-blue-500/15 px-2 py-0.5 font-mono text-[10.5px] font-bold tracking-wider text-blue-400 uppercase">
                        V2.0 STABLE
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-[12px] text-slate-400">
                      <span>
                        doc_id: <strong className="text-slate-200">INT-2026-V2</strong>
                      </span>
                      <span>•</span>
                      <span>
                        status: <strong className="text-emerald-400">active</strong>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab("smm-v2")}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-600/15 px-4 text-[13px] font-bold text-blue-400 transition hover:bg-blue-600 hover:text-white"
                  >
                    View Documentation
                    <ArrowRight className="size-4" />
                  </button>
                </div>

                {/* Middle Split: Connection Info (Left) + Architectural Grid Graphic (Right) */}
                <div className="grid grid-cols-1 border-b border-white/[0.07] lg:grid-cols-12">
                  {/* Left: Connection */}
                  <div className="space-y-5 p-6 lg:col-span-6 lg:border-r lg:border-white/[0.07]">
                    <div className="flex items-center gap-2 text-[12px] font-bold tracking-wider text-slate-300 uppercase">
                      <Terminal className="size-4 text-slate-400" />
                      CONNECTION
                    </div>

                    {/* Base Endpoint */}
                    <div>
                      <div className="mb-1.5 text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                        BASE ENDPOINT
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0a0c10] px-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="shrink-0 rounded-md bg-blue-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-400">
                            POST
                          </span>
                          <code className="truncate font-mono text-[13px] font-semibold text-slate-100">
                            {baseEndpoint}
                          </code>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(baseEndpoint, "endpoint", "Đã sao chép Base Endpoint!")}
                          className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                          title="Copy endpoint"
                        >
                          {copiedId === "endpoint" ? (
                            <Check className="size-4 text-emerald-400" />
                          ) : (
                            <Copy className="size-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* User API Key management (if logged in) */}
                    {user && (
                      <div>
                        <div className="mb-1.5 text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                          <span>YOUR API KEY</span>
                        </div>
                        {apiKey ? (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0a0c10] px-3 py-2.5">
                              <div className="flex min-w-0 items-center gap-2">
                                <KeyRound className="size-3.5 shrink-0 text-amber-400" />
                                <code className="truncate font-mono text-[12.5px] text-slate-200">
                                  {showKey
                                    ? apiKey
                                    : "•".repeat(Math.min(32, Math.max(16, apiKey.length)))}
                                </code>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setShowKey((s) => !s)}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                                  title={showKey ? "Ẩn API Key" : "Hiện API Key"}
                                >
                                  {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => copyText(apiKey, "apikey", "Đã sao chép API Key!")}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                                  title="Copy API Key"
                                >
                                  {copiedId === "apikey" ? (
                                    <Check className="size-4 text-emerald-400" />
                                  ) : (
                                    <Copy className="size-4" />
                                  )}
                                </button>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={managingKey}
                              onClick={() => void handleManageApiKey()}
                              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 text-[12.5px] font-bold text-amber-300 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <RefreshCw className={cn("size-3.5", managingKey && "animate-spin")} />
                              {managingKey ? "Đang đổi Token..." : "Đổi API Token"}
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-white/15 bg-[#0a0c10] p-3">
                            <p className="mb-2.5 text-[12px] text-slate-400">
                              Tài khoản chưa có API Token để gọi API V2.
                            </p>
                            <button
                              type="button"
                              disabled={managingKey}
                              onClick={() => void handleManageApiKey()}
                              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 text-[12.5px] font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <KeyRound className="size-3.5" />
                              {managingKey ? "Đang tạo Token..." : "Tạo API Token"}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Security Warning */}
                    <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4">
                      <div className="flex items-center gap-2 text-[13px] font-bold text-amber-400">
                        <ShieldAlert className="size-4 shrink-0" />
                        Security Warning
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-amber-200/75">
                        Never expose your API Key on client-side code. Rotated keys are invalid
                        immediately.
                      </p>
                    </div>
                  </div>

                  {/* Right: Minimalist Grid + API Visual Graphic */}
                  <div
                    className="relative flex min-h-[260px] items-center justify-center overflow-hidden bg-[#0c0e14] p-6 lg:col-span-6"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
                      backgroundSize: "24px 24px",
                    }}
                  >
                    <svg
                      viewBox="0 0 360 220"
                      className="h-auto w-full max-w-[330px] drop-shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
                      fill="none"
                    >
                      {/* Connector lines */}
                      <path
                        d="M72 68 C115 68, 120 105, 165 105"
                        stroke="rgba(148,163,184,0.35)"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                      <path
                        d="M115 44 C145 44, 155 88, 185 95"
                        stroke="rgba(148,163,184,0.35)"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                      {/* Floating client nodes */}
                      <circle cx="72" cy="68" r="14" fill="#131722" stroke="rgba(255,255,255,0.22)" />
                      <text x="72" y="72" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                        CLI
                      </text>
                      <circle cx="115" cy="44" r="14" fill="#131722" stroke="rgba(255,255,255,0.22)" />
                      <text x="115" y="48" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                        BOT
                      </text>

                      {/* Main API Window */}
                      <rect
                        x="148"
                        y="56"
                        width="174"
                        height="124"
                        rx="12"
                        fill="#0a0c12"
                        stroke="rgba(255,255,255,0.2)"
                      />
                      <line x1="148" y1="80" x2="322" y2="80" stroke="rgba(255,255,255,0.12)" />
                      <circle cx="164" cy="68" r="3" fill="rgba(255,255,255,0.28)" />
                      <circle cx="174" cy="68" r="3" fill="rgba(255,255,255,0.28)" />
                      <circle cx="184" cy="68" r="3" fill="rgba(255,255,255,0.28)" />
                      <circle
                        cx="235"
                        cy="122"
                        r="24"
                        fill="rgba(59,130,246,0.08)"
                        stroke="rgba(96,165,250,0.45)"
                        strokeWidth="1.4"
                      />
                      <text
                        x="235"
                        y="126"
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="13"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        API
                      </text>
                      <text
                        x="235"
                        y="164"
                        textAnchor="middle"
                        fill="#64748b"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        POST /api/v2
                      </text>

                      {/* Small metrics chip */}
                      <rect
                        x="88"
                        y="124"
                        width="86"
                        height="44"
                        rx="8"
                        fill="#111520"
                        stroke="rgba(255,255,255,0.18)"
                      />
                      <text x="100" y="141" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                        Uptime
                      </text>
                      <text
                        x="100"
                        y="158"
                        fill="#34d399"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        99.9% ↑
                      </text>
                    </svg>
                  </div>
                </div>

                {/* Bottom 3 Features Strip */}
                <div className="grid grid-cols-1 divide-y divide-white/[0.07] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-[13.5px] font-bold text-white">
                      <Code2 className="size-4 text-slate-400" />
                      JSON REST API
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                      Standard JSON response structure, easy to decode.
                    </p>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-[13.5px] font-bold text-white">
                      <Zap className="size-4 text-slate-400" />
                      High Availability
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                      Server infrastructure guarantees 99.9% uptime.
                    </p>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-[13.5px] font-bold text-white">
                      <Layers className="size-4 text-slate-400" />
                      Bulk Operations
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                      Support large-scale order processing in single request.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Support Banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#101218] px-6 py-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300">
                    <Headphones className="size-5" />
                  </span>
                  <div>
                    <div className="text-[14px] font-bold text-white">Need Integration Help?</div>
                    <div className="text-[12.5px] text-slate-400">
                      Our engineering team is available 24/7 for API support.
                    </div>
                  </div>
                </div>
                <Link
                  href="/tickets"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 text-[13px] font-semibold text-white transition hover:bg-white/10"
                >
                  <MessageCircle className="size-3.5" />
                  Contact Support
                </Link>
              </div>
            </div>
          )}

          {(activeTab === "smm-v2" || activeTab === "products") && (
            <div className="space-y-6">
              {/* Header Bar + Language Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#101218] p-5">
                <div>
                  <h2 className="text-[18px] font-extrabold text-white">
                    {activeTab === "smm-v2" ? "API SMM V2 Reference" : "API Products Reference"}
                  </h2>
                  <p className="mt-0.5 font-mono text-[12.5px] text-slate-400">
                    POST <span className="text-blue-400">{baseEndpoint}</span> • Content-Type:{" "}
                    <span className="text-slate-300">application/x-www-form-urlencoded</span>
                  </p>
                </div>

                <div className="inline-flex rounded-xl border border-white/10 bg-[#0a0c10] p-1 text-[12px] font-semibold">
                  {(
                    [
                      { id: "curl", label: "cURL" },
                      { id: "php", label: "PHP" },
                      { id: "js", label: "Node.js" },
                      { id: "python", label: "Python" },
                    ] as const
                  ).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setCodeLang(l.id)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 transition",
                        codeLang === l.id
                          ? "bg-blue-600 text-white"
                          : "text-slate-400 hover:text-white"
                      )}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bảo mật IP Whitelist (giống Laravel) */}
              {activeTab === "smm-v2" && user && (
                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101218] shadow-lg">
                  <div className="flex items-center gap-2 border-b border-white/[0.07] px-5 py-3.5">
                    <ShieldCheck className="size-4.5 text-blue-400" />
                    <h3 className="text-[14.5px] font-bold text-white">Bảo mật IP Whitelist</h3>
                  </div>

                  <div className="space-y-4 p-5">
                    {/* Info Banner */}
                    <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-cyan-500/40 bg-cyan-500/[0.08] px-4 py-3 text-[13px] text-cyan-300">
                      <Info className="size-4 shrink-0 text-cyan-400" />
                      <span>
                        <strong>Hướng dẫn:</strong> Chỉ định danh sách IP được phép truy cập API. Để
                        trống nếu muốn cho phép tất cả IP. Mỗi IP một dòng.
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                      {/* Left (8 cols): Textarea + Actions */}
                      <div className="space-y-2.5 lg:col-span-8">
                        <label className="block text-[13px] font-bold text-slate-200">
                          Danh sách IP cho phép
                        </label>
                        <textarea
                          rows={5}
                          value={ipWhitelist}
                          onChange={(e) => setIpWhitelist(e.target.value)}
                          placeholder={"Nhập danh sách IP, mỗi IP một dòng. Ví dụ:\n192.168.1.100\n10.0.0.1"}
                          className="w-full rounded-xl border border-white/10 bg-[#0a0c10] px-3.5 py-2.5 font-mono text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                        <div className="text-[12px] text-slate-400">
                          Mỗi IP một dòng. Ví dụ: 192.168.1.100 hoặc để trống để cho phép tất cả IP.
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={savingWhitelist}
                            onClick={() => void handleSaveWhitelist()}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-[13px] font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                          >
                            {savingWhitelist ? <Spin size="small" /> : <Save className="size-3.5" />}
                            Lưu cài đặt IP Whitelist
                          </button>
                          <button
                            type="button"
                            onClick={handleAddCurrentIp}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 text-[13px] font-bold text-white transition hover:bg-cyan-700"
                          >
                            <Plus className="size-3.5" />
                            Thêm IP hiện tại
                          </button>
                          <button
                            type="button"
                            disabled={savingWhitelist}
                            onClick={handleClearWhitelist}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-[13px] font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
                          >
                            <Trash2 className="size-3.5" />
                            Xóa tất cả
                          </button>
                        </div>
                      </div>

                      {/* Right (4 cols): Thông tin IP hiện tại */}
                      <div className="space-y-2.5 lg:col-span-4">
                        <div className="text-[13px] font-bold text-slate-200">
                          Thông tin IP hiện tại
                        </div>
                        <div className="space-y-3 rounded-xl border border-white/10 bg-[#0a0c10] p-4">
                          <div>
                            <div className="text-[12px] font-semibold text-slate-400">
                              IP của bạn:
                            </div>
                            <div className="mt-0.5 font-mono text-[13.5px] font-bold text-blue-400">
                              {currentIp}
                            </div>
                          </div>
                          <div>
                            <div className="text-[12px] font-semibold text-slate-400">
                              Trạng thái:
                            </div>
                            <div className="mt-1">
                              {whitelistLines.length === 0 ? (
                                <span className="inline-flex rounded-md bg-cyan-500/20 px-2.5 py-1 text-[11.5px] font-bold text-cyan-300">
                                  Tất cả IP
                                </span>
                              ) : (
                                <span className="inline-flex rounded-md bg-emerald-500/20 px-2.5 py-1 text-[11.5px] font-bold text-emerald-300">
                                  Giới hạn ({whitelistLines.length} IP)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Interactive Test API Playground (cho API SMM V2) */}
              {activeTab === "smm-v2" && (() => {
                const activeEp =
                  SMM_V2_ENDPOINTS.find((ep) => ep.action === testAction) || SMM_V2_ENDPOINTS[0]
                const extraParams = activeEp.params.filter(
                  (p) => p.name !== "key" && p.name !== "action"
                )
                return (
                  <div
                    ref={playgroundRef}
                    className="overflow-hidden rounded-2xl border border-blue-500/30 bg-[#101218] shadow-lg"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-blue-500/[0.06] px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Play className="size-4 text-blue-400" />
                        <h3 className="text-[14.5px] font-bold text-white">
                          Test API V2 trực tiếp (Playground)
                        </h3>
                      </div>
                      <span className="font-mono text-[11.5px] text-slate-400">
                        POST {baseEndpoint}
                      </span>
                    </div>

                    <form onSubmit={handleRunApiTest} className="grid grid-cols-1 divide-y divide-white/[0.07] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                      {/* Left: Inputs */}
                      <div className="space-y-3.5 p-5 lg:col-span-5">
                        <div>
                          <label className="mb-1 block text-[11.5px] font-bold tracking-wider text-slate-400 uppercase">
                            Action
                          </label>
                          <select
                            value={testAction}
                            onChange={(e) => {
                              setTestAction(e.target.value)
                              setTestResult(null)
                            }}
                            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0c10] px-3 font-mono text-[13px] font-semibold text-white focus:border-blue-500 focus:outline-none"
                          >
                            {SMM_V2_ENDPOINTS.map((ep) => (
                              <option key={ep.action} value={ep.action}>
                                {ep.action} — {ep.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11.5px] font-bold tracking-wider text-slate-400 uppercase">
                            API Key <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            value={testKey}
                            onChange={(e) => setTestKey(e.target.value)}
                            placeholder="Nhập API Key của bạn..."
                            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0c10] px-3 font-mono text-[12.5px] text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                          />
                        </div>

                        {extraParams.map((p) => (
                          <div key={p.name}>
                            <label className="mb-1 flex items-center gap-1.5 text-[11.5px] font-bold tracking-wider text-slate-400 uppercase">
                              <span>{p.name}</span>
                              {p.required && <span className="text-rose-400">*</span>}
                            </label>
                            {p.name === "comments" ? (
                              <textarea
                                rows={3}
                                value={testParams[p.name] || ""}
                                onChange={(e) =>
                                  setTestParams((prev) => ({ ...prev, [p.name]: e.target.value }))
                                }
                                placeholder={p.desc}
                                className="w-full rounded-xl border border-white/10 bg-[#0a0c10] px-3 py-2 font-mono text-[12.5px] text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                              />
                            ) : (
                              <input
                                type="text"
                                value={testParams[p.name] || ""}
                                onChange={(e) =>
                                  setTestParams((prev) => ({ ...prev, [p.name]: e.target.value }))
                                }
                                placeholder={p.desc}
                                className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0c10] px-3 font-mono text-[12.5px] text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                              />
                            )}
                          </div>
                        ))}

                        <button
                          type="submit"
                          disabled={testing}
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-[13.5px] font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                        >
                          {testing ? <Spin size="small" /> : <Play className="size-4" />}
                          {testing ? "Đang gửi request..." : "Gửi Request (Test API)"}
                        </button>
                      </div>

                      {/* Right: Live Response Viewer */}
                      <div className="flex flex-col bg-[#0b0d12] p-5 lg:col-span-7">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                              Kết quả trả về (Response)
                            </span>
                            {testResult && (
                              <>
                                <span
                                  className={cn(
                                    "rounded-md px-2 py-0.5 font-mono text-[11px] font-bold",
                                    testResult.ok
                                      ? "bg-emerald-500/15 text-emerald-400"
                                      : "bg-rose-500/15 text-rose-400"
                                  )}
                                >
                                  HTTP {testResult.status || "ERR"}
                                </span>
                                <span className="font-mono text-[11px] text-slate-500">
                                  {testResult.durationMs}ms
                                </span>
                              </>
                            )}
                          </div>
                          {testResult && (
                            <button
                              type="button"
                              onClick={() =>
                                copyText(testResult.body, "test-resp", "Đã sao chép kết quả!")
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10"
                            >
                              {copiedId === "test-resp" ? (
                                <Check className="size-3 text-emerald-400" />
                              ) : (
                                <Copy className="size-3" />
                              )}
                              Copy
                            </button>
                          )}
                        </div>

                        <pre className="max-h-[380px] min-h-[220px] flex-1 overflow-auto rounded-xl border border-white/[0.07] bg-[#07080c] p-4 font-mono text-[12px] leading-relaxed text-emerald-300">
                          <code>
                            {testing
                              ? "Đang gửi yêu cầu tới máy chủ..."
                              : testResult
                                ? testResult.body
                                : '// Chọn Action, nhập API Key rồi bấm "Gửi Request (Test API)" để xem kết quả thực tế từ Laravel.'}
                          </code>
                        </pre>
                      </div>
                    </form>
                  </div>
                )
              })()}

              {/* Endpoint Cards */}
              {(activeTab === "smm-v2" ? SMM_V2_ENDPOINTS : PRODUCT_ENDPOINTS).map((ep) => {
                const snippet = buildCodeSnippet(codeLang, baseEndpoint, apiKey, ep)
                return (
                  <div
                    key={ep.id}
                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101218]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-5 py-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-blue-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-400">
                            POST
                          </span>
                          <h3 className="text-[15px] font-bold text-white">{ep.title}</h3>
                          <code className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[11.5px] text-emerald-400">
                            action={ep.action}
                          </code>
                        </div>
                        <p className="mt-1 text-[12.5px] text-slate-400">{ep.description}</p>
                      </div>
                      {activeTab === "smm-v2" && (
                        <button
                          type="button"
                          onClick={() => jumpToTest(ep.action)}
                          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 text-[12px] font-bold text-blue-400 transition hover:bg-blue-600 hover:text-white"
                        >
                          <Play className="size-3.5" />
                          Test ngay
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 divide-y divide-white/[0.07] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                      {/* Parameters */}
                      <div className="p-5 lg:col-span-5">
                        <div className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                          Tham số (Parameters)
                        </div>
                        <div className="divide-y divide-white/[0.06] text-[12.5px]">
                          {ep.params.map((p) => (
                            <div key={p.name} className="py-2 first:pt-0 last:pb-0">
                              <div className="flex items-center gap-2">
                                <code className="font-mono font-bold text-blue-400">{p.name}</code>
                                {p.required && (
                                  <span className="rounded bg-rose-500/15 px-1.5 py-0.2 text-[10px] font-bold text-rose-400">
                                    required
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-slate-400">{p.desc}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Request & Response Code */}
                      <div className="space-y-4 bg-[#0b0d12] p-5 lg:col-span-7">
                        <div>
                          <div className="mb-1.5 flex items-center justify-between">
                            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                              Request ({codeLang.toUpperCase()})
                            </span>
                            <button
                              type="button"
                              onClick={() => copyText(snippet, `req-${ep.id}`, "Đã sao chép code mẫu!")}
                              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10"
                            >
                              {copiedId === `req-${ep.id}` ? (
                                <Check className="size-3 text-emerald-400" />
                              ) : (
                                <Copy className="size-3" />
                              )}
                              Copy
                            </button>
                          </div>
                          <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#07080c] p-3.5 font-mono text-[12px] leading-relaxed text-slate-200">
                            <code>{snippet}</code>
                          </pre>
                        </div>

                        <div>
                          <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                            Response (JSON)
                          </div>
                          <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#07080c] p-3.5 font-mono text-[12px] leading-relaxed text-emerald-300">
                            <code>{ep.responseExample}</code>
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
