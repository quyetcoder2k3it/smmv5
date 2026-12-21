"use client"

import * as React from "react"
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  Hand,
  Hash,
  KeyRound,
  Link2,
  ListFilter,
  Loader2,
  Play,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Square,
  Trash2,
  Wrench,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

type ToolKey = "uid" | "poke" | "2fa" | "list" | "password" | "text" | "qr"

interface ToolTab {
  key: ToolKey
  label: string
  shortDesc: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

const TOOL_TABS: ToolTab[] = [
  {
    key: "uid",
    label: "Lấy UID Facebook",
    shortDesc: "Chuyển link Facebook sang UID",
    icon: Link2,
    badge: "Hot",
  },
  {
    key: "poke",
    label: "Chọc bạn bè FB",
    shortDesc: "Tự động chọc hàng loạt qua Cookie",
    icon: Hand,
    badge: "Mới",
  },
  {
    key: "2fa",
    label: "Lấy mã 2FA (TOTP)",
    shortDesc: "Tạo mã OTP 6 số từ khóa 2FA",
    icon: ShieldCheck,
    badge: "Live",
  },
  {
    key: "list",
    label: "Lọc & tách danh sách",
    shortDesc: "Xóa trùng, trộn, tách cột tk|mk|2fa",
    icon: ListFilter,
  },
  {
    key: "password",
    label: "Tạo mật khẩu mạnh",
    shortDesc: "Sinh mật khẩu ngẫu nhiên an toàn",
    icon: KeyRound,
  },
  {
    key: "text",
    label: "Đếm ký tự & Hashtag",
    shortDesc: "Chữ in đậm FB/TikTok & tạo #hashtag",
    icon: Hash,
  },
  {
    key: "qr",
    label: "Tạo mã QR miễn phí",
    shortDesc: "Tạo ảnh QR nhanh từ link hoặc văn bản",
    icon: QrCode,
  },
]

const INPUT =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:border-white/10 dark:bg-[#111318] dark:text-slate-100"
const TEXTAREA =
  "w-full rounded-xl border border-slate-200 bg-white p-3.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:border-white/10 dark:bg-[#111318] dark:text-slate-100"
const CARD =
  "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-white/[0.08] dark:bg-[#15171c]"

/* ==================== TOTP (RFC 6238) Helper ==================== */
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"

function decodeBase32(input: string): Uint8Array | null {
  const cleaned = input.toUpperCase().replace(/[^A-Z2-7]/g, "")
  if (!cleaned) return null
  let bits = 0
  let value = 0
  const output: number[] = []
  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i])
    if (idx === -1) return null
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return new Uint8Array(output)
}

async function generateTotpCode(secret: string, timestampMs = Date.now()): Promise<string | null> {
  const keyBytes = decodeBase32(secret)
  if (!keyBytes || keyBytes.length === 0 || typeof crypto === "undefined" || !crypto.subtle) {
    return null
  }
  const counter = Math.floor(timestampMs / 1000 / 30)
  const msg = new ArrayBuffer(8)
  const view = new DataView(msg)
  view.setUint32(0, Math.floor(counter / 0x100000000), false)
  view.setUint32(4, counter >>> 0, false)

  const keyBuf = keyBytes.buffer.slice(keyBytes.byteOffset, keyBytes.byteOffset + keyBytes.byteLength) as ArrayBuffer
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBuf,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  )
  const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, msg))
  const offset = hmac[hmac.length - 1] & 0x0f
  const binCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  return String(binCode % 1_000_000).padStart(6, "0")
}

/* ==================== Stylish Unicode Text Helper ==================== */
function toMathBold(text: string): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0)
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d5d4 + (code - 65))
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d5ee + (code - 97))
      if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ec + (code - 48))
      return ch
    })
    .join("")
}

function toMathItalic(text: string): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0)
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d608 + (code - 65))
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d622 + (code - 97))
      return ch
    })
    .join("")
}

/* ==================== Password Helper ==================== */
function createRandomPassword(
  length: number,
  opts: { upper: boolean; lower: boolean; digits: boolean; symbols: boolean }
): string {
  let pool = ""
  if (opts.upper) pool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  if (opts.lower) pool += "abcdefghijklmnopqrstuvwxyz"
  if (opts.digits) pool += "0123456789"
  if (opts.symbols) pool += "!@#$%^&*_-+=?"
  if (!pool) pool = "abcdefghijklmnopqrstuvwxyz0123456789"

  const arr = new Uint32Array(length)
  crypto.getRandomValues(arr)
  let out = ""
  for (let i = 0; i < length; i++) {
    out += pool[arr[i] % pool.length]
  }
  return out
}

export default function FreeToolsPage() {
  const notify = useNotify()
  const [activeTool, setActiveTool] = React.useState<ToolKey>("uid")
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  async function copyText(text: string, id = "default") {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      notify.success("Đã sao chép vào clipboard!")
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500)
    } catch {
      notify.error("Trình duyệt không cho phép sao chép tự động.")
    }
  }

  /* ---------- 1. Get UID State ---------- */
  const [uidLink, setUidLink] = React.useState("")
  const [uidLoading, setUidLoading] = React.useState(false)
  const [uidResult, setUidResult] = React.useState<string | null>(null)
  const [uidHistory, setUidHistory] = React.useState<Array<{ link: string; uid: string; at: string }>>([])

  async function handleGetUid(e: React.FormEvent) {
    e.preventDefault()
    const clean = uidLink.trim()
    if (!clean) {
      notify.warning("Vui lòng nhập đường dẫn Facebook cần lấy UID.")
      return
    }
    setUidLoading(true)
    setUidResult(null)
    try {
      const res = await laravelApiFetch("/tool/get-uid", {
        method: "POST",
        body: JSON.stringify({ link: clean }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        uid?: string
        id?: string
        error?: string
        message?: string
      }
      const found = data.uid || data.id
      if (!res.ok || !found) {
        throw new Error(data.error || data.message || "Không thể lấy UID từ đường dẫn này.")
      }
      setUidResult(String(found))
      setUidHistory((prev) =>
        [{ link: clean, uid: String(found), at: new Date().toLocaleTimeString("vi-VN") }, ...prev].slice(0, 10)
      )
      notify.success(`Lấy UID thành công: ${found}`)
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
    } finally {
      setUidLoading(false)
    }
  }

  /* ---------- 1b. FB Poke State ---------- */
  const [pokeCookies, setPokeCookies] = React.useState("")
  const [pokeCustomUids, setPokeCustomUids] = React.useState("")
  const [pokeDelayMs, setPokeDelayMs] = React.useState(300)
  const [pokeConcurrency, setPokeConcurrency] = React.useState(3)
  const [pokeAutoLoop, setPokeAutoLoop] = React.useState(false)
  const [pokeFetchingFriends, setPokeFetchingFriends] = React.useState(false)
  const [pokeRunning, setPokeRunning] = React.useState(false)
  const [pokeStats, setPokeStats] = React.useState({ total: 0, done: 0, success: 0, fail: 0 })
  const [pokeLogs, setPokeLogs] = React.useState<Array<{ time: string; text: string; type: "info" | "ok" | "err" }>>([])
  const pokeStopRef = React.useRef(false)

  React.useEffect(() => {
    return () => {
      pokeStopRef.current = true
    }
  }, [])

  function appendPokeLog(text: string, type: "info" | "ok" | "err" = "info") {
    const time = new Date().toLocaleTimeString("vi-VN")
    setPokeLogs((prev) => [{ time, text, type }, ...prev].slice(0, 200))
  }

  async function sleepInterruptible(ms: number): Promise<boolean> {
    const step = 200
    let waited = 0
    while (waited < ms) {
      if (pokeStopRef.current) return false
      const chunk = Math.min(step, ms - waited)
      await new Promise((resolve) => setTimeout(resolve, chunk))
      waited += chunk
    }
    return !pokeStopRef.current
  }

  async function fetchFullFriendsPreview() {
    const firstCookie = pokeCookies
      .split(/\r?\n/)
      .map((c) => c.trim())
      .find(Boolean)
    if (!firstCookie) {
      notify.warning("Vui lòng nhập Cookie Facebook trước.")
      return
    }

    setPokeFetchingFriends(true)
    appendPokeLog("Đang quét toàn bộ danh sách bạn bè của tài khoản...", "info")
    try {
      const res = await fetch("/api/tools/fb-poke/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cookie: firstCookie }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        error?: string
        friends?: string[]
        session?: { actor_id: string }
      }
      if (!res.ok || !data.ok) {
        const msg = data.error || "Không thể lấy danh sách bạn bè."
        appendPokeLog(msg, "err")
        notify.error(msg)
        return
      }
      const list = data.friends || []
      setPokeCustomUids(list.join("\n"))
      appendPokeLog(
        `UID ${data.session?.actor_id || ""}: Đã lấy được full ${list.length} bạn bè!`,
        "ok"
      )
      notify.success(`Đã lấy được ${list.length} bạn bè!`)
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Lỗi kết nối.")
    } finally {
      setPokeFetchingFriends(false)
    }
  }

  async function startPokeTool() {
    const cookies = pokeCookies
      .split(/\r?\n/)
      .map((c) => c.trim())
      .filter(Boolean)

    if (cookies.length === 0) {
      notify.warning("Vui lòng nhập ít nhất 1 Cookie Facebook.")
      return
    }

    const manualTargets = Array.from(
      new Set(
        pokeCustomUids
          .split(/\r?\n/)
          .map((u) => u.trim())
          .filter((u) => /^\d+$/.test(u))
      )
    )

    pokeStopRef.current = false
    setPokeRunning(true)
    setPokeStats({ total: 0, done: 0, success: 0, fail: 0 })
    setPokeLogs([])
    appendPokeLog(`Bắt đầu chạy với ${cookies.length} cookie (luồng: ${pokeConcurrency})...`, "info")

    try {
      let round = 1
      do {
        if (round > 1) {
          appendPokeLog(`--- Vòng lặp #${round} ---`, "info")
        }

        for (let ci = 0; ci < cookies.length; ci++) {
          if (pokeStopRef.current) break
          const cookieStr = cookies[ci]
          appendPokeLog(`Cookie #${ci + 1}: Đang kiểm tra phiên & lấy full danh sách bạn bè...`, "info")

          const initRes = await fetch("/api/tools/fb-poke/init", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cookie: cookieStr }),
          })
          const initData = (await initRes.json().catch(() => ({}))) as {
            ok?: boolean
            error?: string
            session?: { fb_dtsg: string; jazoest: string; actor_id: string; revision: string }
            friends?: string[]
          }

          if (!initRes.ok || !initData.ok || !initData.session) {
            appendPokeLog(
              `Cookie #${ci + 1} lỗi: ${initData.error || "Cookie die hoặc không lấy được fb_dtsg."}`,
              "err"
            )
            continue
          }

          const targets = manualTargets.length > 0 ? manualTargets : initData.friends || []
          if (targets.length === 0) {
            appendPokeLog(`Cookie #${ci + 1} (UID ${initData.session.actor_id}): Không tìm thấy bạn bè để chọc.`, "err")
            continue
          }

          if (manualTargets.length === 0 && cookies.length === 1) {
            setPokeCustomUids(targets.join("\n"))
          }

          appendPokeLog(
            `Cookie #${ci + 1} (UID ${initData.session.actor_id}): Tiến hành chọc full ${targets.length} bạn bè!`,
            "ok"
          )
          setPokeStats((s) => ({ ...s, total: s.total + targets.length }))

          let okCount = 0
          let cursorIdx = 0
          const session = initData.session
          const workerCount = Math.max(1, Math.min(5, Number(pokeConcurrency) || 1))
          const delay = Math.max(100, Number(pokeDelayMs) || 300)

          const runWorker = async () => {
            while (!pokeStopRef.current) {
              const myIdx = cursorIdx++
              if (myIdx >= targets.length) break
              const targetId = targets[myIdx]

              const pokeRes = await fetch("/api/tools/fb-poke/poke", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  cookie: cookieStr,
                  ...session,
                  target_id: targetId,
                }),
              })
              const pokeData = (await pokeRes.json().catch(() => ({}))) as { ok?: boolean }
              const success = Boolean(pokeData.ok)
              if (success) {
                okCount++
                appendPokeLog(`Đã chọc UID ${targetId} thành công`, "ok")
              } else {
                appendPokeLog(`Chọc UID ${targetId} thất bại`, "err")
              }

              setPokeStats((s) => ({
                ...s,
                done: s.done + 1,
                success: s.success + (success ? 1 : 0),
                fail: s.fail + (success ? 0 : 1),
              }))

              const keepGoing = await sleepInterruptible(delay)
              if (!keepGoing) break
            }
          }

          await Promise.all(Array.from({ length: workerCount }, () => runWorker()))

          appendPokeLog(
            `Hoàn tất Cookie #${ci + 1}: Đã chọc thành công ${okCount}/${targets.length} bạn bè.`,
            "info"
          )
        }

        round++
        if (pokeAutoLoop && !pokeStopRef.current) {
          appendPokeLog("Đang nghỉ 60 giây trước vòng lặp tiếp theo...", "info")
          const keepGoing = await sleepInterruptible(60000)
          if (!keepGoing) break
        }
      } while (pokeAutoLoop && !pokeStopRef.current)
    } catch (err) {
      appendPokeLog(`Lỗi không mong muốn: ${err instanceof Error ? err.message : "Unknown"}`, "err")
    } finally {
      setPokeRunning(false)
      if (pokeStopRef.current) {
        appendPokeLog("Đã dừng theo yêu cầu người dùng.", "info")
      }
    }
  }

  function stopPokeTool() {
    pokeStopRef.current = true
  }

  /* ---------- 2. 2FA TOTP State ---------- */
  const [totpInput, setTotpInput] = React.useState("")
  const [totpSecondsLeft, setTotpSecondsLeft] = React.useState(30 - (Math.floor(Date.now() / 1000) % 30))
  const [totpRows, setTotpRows] = React.useState<Array<{ label: string; secret: string; code: string | null }>>([])

  React.useEffect(() => {
    let mounted = true
    async function computeAll() {
      const now = Date.now()
      const left = 30 - (Math.floor(now / 1000) % 30)
      if (mounted) setTotpSecondsLeft(left)

      const lines = totpInput
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)

      if (lines.length === 0) {
        if (mounted) setTotpRows([])
        return
      }

      const computed = await Promise.all(
        lines.map(async (line, idx) => {
          const parts = line.split("|").map((p) => p.trim())
          let label = `Mã #${idx + 1}`
          let secret = line
          if (parts.length >= 3) {
            label = parts[0] || label
            secret = parts[2]
          } else if (parts.length === 2) {
            label = parts[0] || label
            secret = parts[1]
          }
          const code = await generateTotpCode(secret, now)
          return { label, secret, code }
        })
      )
      if (mounted) setTotpRows(computed)
    }

    computeAll()
    const timer = window.setInterval(computeAll, 1000)
    return () => {
      mounted = false
      window.clearInterval(timer)
    }
  }, [totpInput])

  /* ---------- 3. List Filter / Split State ---------- */
  const [listText, setListText] = React.useState("")
  const [splitDelim, setSplitDelim] = React.useState("|")
  const [splitCol, setSplitCol] = React.useState(1)

  const listLines = React.useMemo(
    () =>
      listText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    [listText]
  )

  function dedupeList() {
    const unique = Array.from(new Set(listLines))
    const removed = listLines.length - unique.length
    setListText(unique.join("\n"))
    notify.success(`Đã giữ lại ${unique.length} dòng duy nhất (xóa ${removed} dòng trùng).`)
  }

  function cleanList() {
    setListText(listLines.join("\n"))
    notify.success(`Đã làm sạch còn ${listLines.length} dòng.`)
  }

  function shuffleList() {
    const arr = [...listLines]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    setListText(arr.join("\n"))
    notify.success("Đã xáo trộn ngẫu nhiên danh sách!")
  }

  function extractColumn() {
    const idx = Math.max(0, splitCol - 1)
    const out = listLines
      .map((line) => (line.split(splitDelim)[idx] ?? "").trim())
      .filter(Boolean)
    setListText(out.join("\n"))
    notify.success(`Đã tách cột #${splitCol} (${out.length} dòng).`)
  }

  /* ---------- 4. Password Generator State ---------- */
  const [pwLength, setPwLength] = React.useState(14)
  const [pwCount, setPwCount] = React.useState(5)
  const [pwOpts, setPwOpts] = React.useState({
    upper: true,
    lower: true,
    digits: true,
    symbols: false,
  })
  const [passwords, setPasswords] = React.useState<string[]>([])

  const regeneratePasswords = React.useCallback(() => {
    const list: string[] = []
    for (let i = 0; i < pwCount; i++) {
      list.push(createRandomPassword(pwLength, pwOpts))
    }
    setPasswords(list)
  }, [pwCount, pwLength, pwOpts])

  React.useEffect(() => {
    regeneratePasswords()
  }, [regeneratePasswords])

  /* ---------- 5. Text & Hashtag State ---------- */
  const [captionText, setCaptionText] = React.useState("")
  const [keywordInput, setKeywordInput] = React.useState("")

  const charCount = captionText.length
  const wordCount = captionText.trim() ? captionText.trim().split(/\s+/).length : 0
  const lineCount = captionText ? captionText.split(/\r?\n/).length : 0
  const generatedHashtags = React.useMemo(() => {
    const tokens = keywordInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    return tokens
      .map((t) => "#" + t.replace(/^#+/, "").replace(/\s+/g, ""))
      .join(" ")
  }, [keywordInput])

  /* ---------- 6. QR Generator State ---------- */
  const [qrText, setQrText] = React.useState("")
  const [qrSize, setQrSize] = React.useState(260)
  const qrUrl = qrText.trim()
    ? `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(qrText.trim())}`
    : ""

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#4680FF] to-[#6366F1] p-6 text-white shadow-sm">
          <div className="pointer-events-none absolute -top-14 -right-12 size-44 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 size-36 rounded-full bg-indigo-950/15" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                <Wrench className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[20px] font-extrabold tracking-tight sm:text-[22px]">
                    Công cụ miễn phí
                  </h1>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                    Free Tools
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-blue-100">
                  Bộ tiện ích hỗ trợ làm MMO &amp; SMM nhanh chóng, an toàn và hoàn toàn miễn phí
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tool Selector Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {TOOL_TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTool === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTool(tab.key)}
                className={cn(
                  "group flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all",
                  active
                    ? "border-blue-500 bg-blue-50/80 shadow-xs ring-2 ring-blue-500/15 dark:border-blue-400 dark:bg-blue-500/10"
                    : "border-slate-200/80 bg-white hover:border-blue-300 hover:bg-slate-50/70 dark:border-white/[0.08] dark:bg-[#15171c] dark:hover:border-white/20"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-xl transition-colors",
                      active
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600 dark:bg-white/[0.06] dark:text-slate-300"
                    )}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  {tab.badge && (
                    <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-400/15 dark:text-blue-300">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <div className="mt-2.5 text-[13px] font-bold text-slate-900 dark:text-white">
                  {tab.label}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400">
                  {tab.shortDesc}
                </div>
              </button>
            )
          })}
        </div>

        {/* Active Tool Panel */}
        {activeTool === "uid" && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className={`${CARD} lg:col-span-7`}>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Lấy UID Facebook tự động
              </h2>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                Hỗ trợ link trang cá nhân, fanpage, bài viết, video, reel hoặc nhóm Facebook.
              </p>

              <form onSubmit={handleGetUid} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                    Đường dẫn Facebook
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={uidLink}
                      onChange={(e) => setUidLink(e.target.value)}
                      placeholder="https://www.facebook.com/zuck"
                      className={INPUT}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const text = await navigator.clipboard.readText()
                          if (text) setUidLink(text.trim())
                        } catch {
                          notify.warning("Không thể đọc clipboard tự động.")
                        }
                      }}
                      title="Dán từ clipboard"
                      className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                    >
                      <ClipboardPaste className="size-4" />
                      Dán
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={uidLoading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-[13.5px] font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {uidLoading ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />}
                  {uidLoading ? "Đang lấy UID..." : "Lấy UID ngay"}
                </button>
              </form>

              {uidResult && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">
                      Kết quả UID
                    </p>
                    <p className="mt-0.5 font-mono text-[20px] font-extrabold text-emerald-900 dark:text-white">
                      {uidResult}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(uidResult, "uid-result")}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-[13px] font-semibold text-white hover:bg-emerald-700"
                  >
                    {copiedId === "uid-result" ? <Check className="size-4" /> : <Copy className="size-4" />}
                    Sao chép UID
                  </button>
                </div>
              )}
            </div>

            <div className={`${CARD} lg:col-span-5`}>
              <div className="flex items-center justify-between">
                <h3 className="text-[14.5px] font-bold text-slate-900 dark:text-white">
                  Lịch sử lấy gần đây
                </h3>
                {uidHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setUidHistory([])}
                    className="text-[12px] font-semibold text-rose-500 hover:underline"
                  >
                    Xóa lịch sử
                  </button>
                )}
              </div>
              {uidHistory.length === 0 ? (
                <p className="mt-6 text-center text-[13px] text-slate-400">
                  Chưa có lượt tra cứu nào trong phiên này.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {uidHistory.map((item, idx) => (
                    <div
                      key={`${item.uid}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.03]"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[13.5px] font-bold text-blue-600 dark:text-blue-400">
                          {item.uid}
                        </p>
                        <p className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                          {item.link}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(item.uid, `uid-hist-${idx}`)}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-300"
                      >
                        {copiedId === `uid-hist-${idx}` ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTool === "poke" && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className={`${CARD} space-y-4 lg:col-span-6`}>
              <div>
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  Chọc bạn bè Facebook tự động
                </h2>
                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                  Nhập 1 hoặc nhiều Cookie Facebook (mỗi dòng 1 cookie). Hệ thống tự lấy danh sách bạn bè và gửi lệnh chọc trực tiếp; cookie không được lưu trữ.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                  Cookie Facebook <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={pokeCookies}
                  disabled={pokeRunning}
                  onChange={(e) => setPokeCookies(e.target.value)}
                  placeholder="c_user=1000...; xs=...; fr=...; datr=..."
                  className={`${TEXTAREA} font-mono text-[12px]`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                  Danh sách UID mục tiêu (tùy chọn — bỏ trống để tự lấy toàn bộ bạn bè)
                </label>
                <textarea
                  rows={3}
                  value={pokeCustomUids}
                  disabled={pokeRunning}
                  onChange={(e) => setPokeCustomUids(e.target.value)}
                  placeholder={"100001234567890\n100009876543210"}
                  className={`${TEXTAREA} font-mono text-[12px]`}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                    Độ trễ (ms)
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    step={50}
                    disabled={pokeRunning}
                    value={pokeDelayMs}
                    onChange={(e) => setPokeDelayMs(Math.max(100, Number(e.target.value) || 300))}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                    Số luồng chọc
                  </label>
                  <select
                    disabled={pokeRunning}
                    value={pokeConcurrency}
                    onChange={(e) => setPokeConcurrency(Number(e.target.value))}
                    className={INPUT}
                  >
                    <option value={1}>1 luồng (An toàn)</option>
                    <option value={2}>2 luồng</option>
                    <option value={3}>3 luồng (Nhanh)</option>
                    <option value={5}>5 luồng (Rất nhanh)</option>
                  </select>
                </div>
                <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-[12.5px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200">
                  <input
                    type="checkbox"
                    disabled={pokeRunning}
                    checked={pokeAutoLoop}
                    onChange={(e) => setPokeAutoLoop(e.target.checked)}
                    className="size-4 accent-blue-600"
                  />
                  Lặp sau 60s
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {!pokeRunning ? (
                  <>
                    <button
                      type="button"
                      disabled={pokeFetchingFriends}
                      onClick={fetchFullFriendsPreview}
                      className="inline-flex h-11 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-[13px] font-bold text-blue-700 transition hover:bg-blue-100 disabled:opacity-60 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
                    >
                      {pokeFetchingFriends ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                      {pokeFetchingFriends ? "Đang lấy full bạn bè..." : "Lấy full bạn bè"}
                    </button>
                    <button
                      type="button"
                      disabled={pokeFetchingFriends}
                      onClick={startPokeTool}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-[13.5px] font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      <Play className="size-4" />
                      Bắt đầu chọc full
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={stopPokeTool}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-rose-600 px-5 text-[13.5px] font-bold text-white transition hover:bg-rose-700"
                  >
                    <Square className="size-4" />
                    Dừng ngay
                  </button>
                )}
                {!pokeRunning && pokeLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPokeLogs([])
                      setPokeStats({ total: 0, done: 0, success: 0, fail: 0 })
                    }}
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                  >
                    <Trash2 className="size-4" />
                    Xóa nhật ký
                  </button>
                )}
              </div>
            </div>

            <div className={`${CARD} flex flex-col lg:col-span-6`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
                  Tiến độ &amp; Nhật ký hoạt động
                </h3>
                {pokeRunning && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11.5px] font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                    <Loader2 className="size-3.5 animate-spin" />
                    Đang chạy
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-white/[0.04]">
                  <p className="text-[11px] text-slate-500">Đã xử lý</p>
                  <p className="text-[18px] font-extrabold text-slate-900 dark:text-white">
                    {pokeStats.done}/{pokeStats.total}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50/80 p-2.5 dark:bg-emerald-500/10">
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300">Thành công</p>
                  <p className="text-[18px] font-extrabold text-emerald-600 dark:text-emerald-400">
                    {pokeStats.success}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-50/80 p-2.5 dark:bg-rose-500/10">
                  <p className="text-[11px] text-rose-700 dark:text-rose-300">Thất bại</p>
                  <p className="text-[18px] font-extrabold text-rose-600 dark:text-rose-400">
                    {pokeStats.fail}
                  </p>
                </div>
              </div>

              {pokeStats.total > 0 && (
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round((pokeStats.done / pokeStats.total) * 100))}%` }}
                  />
                </div>
              )}

              <div className="mt-4 h-[290px] overflow-y-auto rounded-xl border border-slate-200/80 bg-slate-950 p-3 font-mono text-[12px] text-slate-200 dark:border-white/10">
                {pokeLogs.length === 0 ? (
                  <p className="py-12 text-center text-slate-500">
                    Nhật ký chọc bạn bè sẽ hiển thị tại đây...
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {pokeLogs.map((log, i) => (
                      <div key={i} className="leading-relaxed">
                        <span className="text-slate-500">[{log.time}]</span>{" "}
                        <span
                          className={
                            log.type === "ok"
                              ? "text-emerald-400"
                              : log.type === "err"
                                ? "text-rose-400"
                                : "text-sky-300"
                          }
                        >
                          {log.text}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTool === "2fa" && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className={`${CARD} lg:col-span-6`}>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Lấy mã xác thực 2FA (TOTP)
              </h2>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                Xử lý hoàn toàn trên trình duyệt của bạn (không gửi secret key lên máy chủ). Hỗ trợ nhập 1 hoặc nhiều dòng theo dạng <code className="font-mono">SECRET</code> hoặc <code className="font-mono">tk|mk|SECRET</code>.
              </p>
              <textarea
                rows={8}
                value={totpInput}
                onChange={(e) => setTotpInput(e.target.value)}
                placeholder={"Nhập khóa 2FA (mỗi dòng 1 khóa)...\nVí dụ:\nJBSWY3DPEHPK3PXP\nacc1|pass1|JBSWY3DPEHPK3PXP"}
                className={`${TEXTAREA} mt-4 font-mono`}
              />
              <div className="mt-3 flex items-center justify-between text-[12px] text-slate-500">
                <span>Mã tự động làm mới sau mỗi 30 giây</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  Còn {totpSecondsLeft}s
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-1000"
                  style={{ width: `${(totpSecondsLeft / 30) * 100}%` }}
                />
              </div>
            </div>

            <div className={`${CARD} lg:col-span-6`}>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
                Mã OTP 6 số ({totpRows.length})
              </h3>
              {totpRows.length === 0 ? (
                <div className="mt-10 text-center text-[13px] text-slate-400">
                  Nhập khóa 2FA ở khung bên trái để lấy mã OTP ngay lập tức.
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {totpRows.map((row, idx) => (
                    <div
                      key={`${row.secret}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.03]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-slate-500 dark:text-slate-400">
                          {row.label}
                        </p>
                        <p className="font-mono text-[22px] font-extrabold tracking-widest text-blue-600 dark:text-blue-400">
                          {row.code ? `${row.code.slice(0, 3)} ${row.code.slice(3)}` : "Khóa không hợp lệ"}
                        </p>
                      </div>
                      {row.code && (
                        <button
                          type="button"
                          onClick={() => copyText(row.code!, `otp-${idx}`)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-[12.5px] font-semibold text-white hover:bg-blue-700"
                        >
                          {copiedId === `otp-${idx}` ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                          Copy
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTool === "list" && (
          <div className={CARD}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  Lọc trùng, xáo trộn &amp; tách cột danh sách
                </h2>
                <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
                  Xử lý nhanh danh sách link, bình luận hoặc tài khoản dạng <code className="font-mono">tk|mk|2fa</code>.
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 px-3 py-1.5 text-[12.5px] font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                {listLines.length} dòng hợp lệ
              </div>
            </div>

            <textarea
              rows={10}
              value={listText}
              onChange={(e) => setListText(e.target.value)}
              placeholder={"Dán danh sách vào đây (mỗi dòng 1 mục)...\nVí dụ:\nuser1|pass1|2fa1\nuser2|pass2|2fa2"}
              className={`${TEXTAREA} mt-4 font-mono`}
            />

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={dedupeList}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white hover:bg-blue-700"
              >
                <ListFilter className="size-4" />
                Xóa dòng trùng
              </button>
              <button
                type="button"
                onClick={cleanList}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
              >
                <Sparkles className="size-4" />
                Xóa dòng trống
              </button>
              <button
                type="button"
                onClick={shuffleList}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
              >
                <Shuffle className="size-4" />
                Trộn ngẫu nhiên
              </button>

              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-white/10 dark:bg-white/[0.04]">
                <span className="text-[12px] font-semibold text-slate-500">Ký tự tách:</span>
                <input
                  value={splitDelim}
                  onChange={(e) => setSplitDelim(e.target.value)}
                  className="h-8 w-10 rounded-lg border border-slate-200 bg-white text-center font-mono text-[13px] dark:border-white/10 dark:bg-[#111318]"
                />
                <span className="text-[12px] font-semibold text-slate-500">Cột:</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={splitCol}
                  onChange={(e) => setSplitCol(Math.max(1, Number(e.target.value) || 1))}
                  className="h-8 w-14 rounded-lg border border-slate-200 bg-white text-center text-[13px] dark:border-white/10 dark:bg-[#111318]"
                />
                <button
                  type="button"
                  onClick={extractColumn}
                  className="h-8 rounded-lg bg-slate-900 px-3 text-[12px] font-semibold text-white hover:bg-slate-700 dark:bg-blue-600"
                >
                  Tách cột
                </button>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(listText, "list-copy")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-[13px] font-semibold text-white hover:bg-emerald-700"
                >
                  {copiedId === "list-copy" ? <Check className="size-4" /> : <Copy className="size-4" />}
                  Sao chép
                </button>
                <button
                  type="button"
                  onClick={() => setListText("")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-[13px] font-semibold text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                >
                  <Trash2 className="size-4" />
                  Xóa
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTool === "password" && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className={`${CARD} space-y-4 lg:col-span-5`}>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Tạo mật khẩu mạnh ngẫu nhiên
              </h2>

              <div>
                <div className="mb-1.5 flex justify-between text-[13px] font-semibold">
                  <span>Độ dài mật khẩu</span>
                  <span className="text-blue-600">{pwLength} ký tự</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={48}
                  value={pwLength}
                  onChange={(e) => setPwLength(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-semibold">Số lượng tạo cùng lúc</label>
                <select
                  value={pwCount}
                  onChange={(e) => setPwCount(Number(e.target.value))}
                  className={INPUT}
                >
                  <option value={1}>1 mật khẩu</option>
                  <option value={5}>5 mật khẩu</option>
                  <option value={10}>10 mật khẩu</option>
                  <option value={20}>20 mật khẩu</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1 text-[13px] font-medium">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pwOpts.upper}
                    onChange={(e) => setPwOpts((o) => ({ ...o, upper: e.target.checked }))}
                    className="size-4 accent-blue-600"
                  />
                  Chữ HOA (A-Z)
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pwOpts.lower}
                    onChange={(e) => setPwOpts((o) => ({ ...o, lower: e.target.checked }))}
                    className="size-4 accent-blue-600"
                  />
                  Chữ thường (a-z)
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pwOpts.digits}
                    onChange={(e) => setPwOpts((o) => ({ ...o, digits: e.target.checked }))}
                    className="size-4 accent-blue-600"
                  />
                  Chữ số (0-9)
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pwOpts.symbols}
                    onChange={(e) => setPwOpts((o) => ({ ...o, symbols: e.target.checked }))}
                    className="size-4 accent-blue-600"
                  />
                  Ký tự đặc biệt
                </label>
              </div>

              <button
                type="button"
                onClick={regeneratePasswords}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-[13.5px] font-bold text-white hover:bg-blue-700"
              >
                <RefreshCw className="size-4" />
                Tạo lại mật khẩu mới
              </button>
            </div>

            <div className={`${CARD} lg:col-span-7`}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
                  Kết quả ({passwords.length})
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(passwords.join("\n"), "pw-all")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-[12.5px] font-semibold text-white hover:bg-emerald-700"
                >
                  {copiedId === "pw-all" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  Copy tất cả
                </button>
              </div>
              <div className="space-y-2">
                {passwords.map((pw, idx) => (
                  <div
                    key={`${pw}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.03]"
                  >
                    <code className="truncate font-mono text-[14px] font-bold text-slate-800 dark:text-slate-100">
                      {pw}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyText(pw, `pw-${idx}`)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] font-semibold text-slate-700 hover:text-blue-600 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-200"
                    >
                      {copiedId === `pw-${idx}` ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTool === "text" && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className={`${CARD} space-y-4 lg:col-span-7`}>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Đếm ký tự &amp; tạo chữ kiểu Facebook / TikTok
              </h2>
              <textarea
                rows={6}
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                placeholder="Nhập nội dung bài đăng, bình luận hoặc mô tả..."
                className={TEXTAREA}
              />
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.04]">
                  <p className="text-[11.5px] text-slate-500">Ký tự</p>
                  <p className="text-[19px] font-extrabold text-blue-600">{charCount}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.04]">
                  <p className="text-[11.5px] text-slate-500">Số từ</p>
                  <p className="text-[19px] font-extrabold text-emerald-600">{wordCount}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.04]">
                  <p className="text-[11.5px] text-slate-500">Số dòng</p>
                  <p className="text-[19px] font-extrabold text-violet-600">{lineCount}</p>
                </div>
              </div>

              {captionText.trim() && (
                <div className="space-y-2.5 pt-1">
                  {[
                    { id: "bold", label: "Chữ in đậm (Facebook / TikTok)", value: toMathBold(captionText) },
                    { id: "italic", label: "Chữ in nghiêng", value: toMathItalic(captionText) },
                  ].map((style) => (
                    <div
                      key={style.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/[0.06] dark:bg-white/[0.03]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-semibold text-slate-500">{style.label}</p>
                        <p className="mt-0.5 truncate text-[14px] text-slate-900 dark:text-white">{style.value}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(style.value, `style-${style.id}`)}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 text-[12px] font-semibold text-white hover:bg-blue-700"
                      >
                        {copiedId === `style-${style.id}` ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                        Copy
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`${CARD} space-y-4 lg:col-span-5`}>
              <h3 className="text-[15.5px] font-bold text-slate-900 dark:text-white">
                Tạo nhanh #Hashtag
              </h3>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                Nhập các từ khóa cách nhau bằng dấu phẩy hoặc xuống dòng.
              </p>
              <textarea
                rows={4}
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder={"tiktok, fyp, xuhuong\nbanhangonline"}
                className={TEXTAREA}
              />
              {generatedHashtags && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-500/30 dark:bg-blue-500/10">
                  <p className="break-words text-[13.5px] font-semibold text-blue-700 dark:text-blue-300">
                    {generatedHashtags}
                  </p>
                  <button
                    type="button"
                    onClick={() => copyText(generatedHashtags, "hashtags")}
                    className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-[12.5px] font-semibold text-white hover:bg-blue-700"
                  >
                    {copiedId === "hashtags" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                    Sao chép Hashtag
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTool === "qr" && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className={`${CARD} space-y-4 lg:col-span-7`}>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Tạo mã QR miễn phí
              </h2>
              <p className="text-[13px] text-slate-500 dark:text-slate-400">
                Nhập liên kết website, Facebook, Zalo, số điện thoại hoặc văn bản bất kỳ để tạo mã QR ngay.
              </p>
              <textarea
                rows={4}
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                placeholder="https://example.com hoặc nội dung muốn mã hóa QR..."
                className={TEXTAREA}
              />
              <div>
                <div className="mb-1.5 flex justify-between text-[13px] font-semibold">
                  <span>Kích thước ảnh QR</span>
                  <span className="text-blue-600">
                    {qrSize} x {qrSize} px
                  </span>
                </div>
                <input
                  type="range"
                  min={160}
                  max={420}
                  step={20}
                  value={qrSize}
                  onChange={(e) => setQrSize(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className={`${CARD} flex flex-col items-center justify-center lg:col-span-5`}>
              {qrUrl ? (
                <>
                  <img
                    src={qrUrl}
                    alt="QR Code"
                    width={qrSize}
                    height={qrSize}
                    className="max-h-[280px] max-w-[280px] rounded-2xl border border-slate-200 bg-white p-3 shadow-xs"
                  />
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <a
                      href={qrUrl}
                      download="qrcode.png"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white hover:bg-blue-700"
                    >
                      <Download className="size-4" />
                      Tải ảnh QR
                    </a>
                    <button
                      type="button"
                      onClick={() => copyText(qrUrl, "qr-url")}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                    >
                      {copiedId === "qr-url" ? <Check className="size-4" /> : <Copy className="size-4" />}
                      Copy link ảnh
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-slate-400">
                  <QrCode className="mx-auto mb-2 size-12 opacity-40" />
                  <p className="text-[13px]">Nhập nội dung bên trái để tạo mã QR</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
