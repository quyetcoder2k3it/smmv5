"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import {
  Activity,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  History,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Monitor,
  QrCode,
  Save,
  Send,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
  Wallet,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { cn } from "@/lib/utils"

interface ProfileUser {
  id: number
  name: string
  username: string
  email: string
  phone?: string | null
  avatar?: string | null
  avatar_url?: string | null
  role?: string | null
  level_display_name?: string | null
  balance: number
  total_deposit?: number
  total_deposited?: number
  birthday?: string
  email_verified?: boolean
  two_factor_enabled?: boolean
  two_factor_method?: "google" | "telegram" | string
  telegram_chat_id?: string | null
  has_payment_pin?: boolean
}

interface ActivityItem {
  id: number
  type_label: string
  description: string
  color: string
  icon: string
  ip_address: string
  device_label: string
  changes?: Record<string, { old?: string; new?: string }> | null
  created_at: string
}

type ProfileTab = "account" | "security" | "activity"

function formatDateTimeFull(iso?: string | null): string {
  if (!iso) return "N/A"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function getActivityAccent(color: string): { bar: string; iconBg: string } {
  switch (color) {
    case "success":
      return {
        bar: "bg-emerald-500",
        iconBg: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
      }
    case "danger":
      return {
        bar: "bg-rose-500",
        iconBg: "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400",
      }
    case "warning":
      return {
        bar: "bg-amber-500",
        iconBg: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
      }
    case "info":
      return {
        bar: "bg-sky-500",
        iconBg: "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
      }
    default:
      return {
        bar: "bg-blue-600",
        iconBg: "bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
      }
  }
}

export default function ProfilePage() {
  const messageApi = useNotify()
  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi
  const { formatPrice } = useCurrency()
  const { pick } = useI18n()

  const [loading, setLoading] = React.useState(true)
  const [activeTab, setActiveTab] = React.useState<ProfileTab>("account")
  const [user, setUser] = React.useState<ProfileUser | null>(null)
  const [paymentPinRequired, setPaymentPinRequired] = React.useState(true)
  const [activities, setActivities] = React.useState<ActivityItem[]>([])

  // Account info form
  const [name, setName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [birthday, setBirthday] = React.useState("")
  const [savingInfo, setSavingInfo] = React.useState(false)
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false)

  // Change password form
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [savingPassword, setSavingPassword] = React.useState(false)

  // 2FA state
  const [selected2FaMethod, setSelected2FaMethod] = React.useState<"google" | "telegram">("google")
  const [telegramBotConfigured, setTelegramBotConfigured] = React.useState(true)
  const [telegramBotUsername, setTelegramBotUsername] = React.useState<string | null>(null)
  const [telegramBotUrl, setTelegramBotUrl] = React.useState<string | null>(null)
  const [telegramChatId, setTelegramChatId] = React.useState("")
  const [telegramOtpSent, setTelegramOtpSent] = React.useState(false)
  const [telegramOtpCode, setTelegramOtpCode] = React.useState("")
  const [sendingTgOtp, setSendingTgOtp] = React.useState(false)
  const [twoFaSecret, setTwoFaSecret] = React.useState("")
  const [twoFaQrUrl, setTwoFaQrUrl] = React.useState("")
  const [twoFaCode, setTwoFaCode] = React.useState("")
  const [generating2Fa, setGenerating2Fa] = React.useState(false)
  const [saving2Fa, setSaving2Fa] = React.useState(false)
  const [disable2FaModalOpen, setDisable2FaModalOpen] = React.useState(false)
  const [disable2FaCode, setDisable2FaCode] = React.useState("")

  // Payment PIN form
  const [currentPin, setCurrentPin] = React.useState("")
  const [newPin, setNewPin] = React.useState("")
  const [confirmPin, setConfirmPin] = React.useState("")
  const [savingPin, setSavingPin] = React.useState(false)

  const avatarInputRef = React.useRef<HTMLInputElement | null>(null)

  const loadProfile = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/profile")
      const d = (await res.json()) as {
        user?: ProfileUser
        payment_pin_required?: boolean
        telegram_bot_configured?: boolean
        telegram_bot_username?: string | null
        telegram_bot_url?: string | null
        activities?: ActivityItem[]
        error?: string
      }
      if (!res.ok || d.error || !d.user) {
        messageApiRef.current.error(d.error || "Không thể tải thông tin tài khoản.")
      } else {
        setUser(d.user)
        setName(d.user.name || "")
        setPhone(d.user.phone || "")
        setEmail(d.user.email || "")
        setBirthday(d.user.birthday || "")
        setTelegramChatId(d.user.telegram_chat_id || "")
        setPaymentPinRequired(Boolean(d.payment_pin_required ?? true))
        setTelegramBotConfigured(Boolean(d.telegram_bot_configured ?? true))
        setTelegramBotUsername(d.telegram_bot_username || null)
        setTelegramBotUrl(d.telegram_bot_url || null)
        setActivities(d.activities || [])
      }
    } catch {
      messageApiRef.current.error("Không thể kết nối máy chủ.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      messageApi.warning("Dung lượng ảnh tối đa 2MB.")
      return
    }
    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append("avatar", file)
      const res = await laravelApiFetch("/profile/avatar", {
        method: "POST",
        body: formData,
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string; avatar_url?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Cập nhật ảnh đại diện thất bại.")
        return
      }
      messageApi.success(d.message || "Cập nhật ảnh đại diện thành công!")
      if (d.avatar_url) {
        setUser((prev) =>
          prev ? { ...prev, avatar: d.avatar_url, avatar_url: d.avatar_url } : prev
        )
      }
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setUploadingAvatar(false)
    }
  }

  async function handleUpdateInfo(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      messageApi.warning("Vui lòng nhập họ và tên.")
      return
    }
    setSavingInfo(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({
          action: "update_profile",
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          birthday: birthday.trim(),
        }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Cập nhật thông tin thất bại.")
        return
      }
      messageApi.success(d.message || "Cập nhật thông tin tài khoản thành công!")
      await loadProfile()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSavingInfo(false)
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    if (!currentPassword || !newPassword || !confirmPassword) {
      messageApi.warning("Vui lòng nhập đầy đủ mật khẩu.")
      return
    }
    if (newPassword.length < 8) {
      messageApi.warning("Mật khẩu mới phải có ít nhất 8 ký tự.")
      return
    }
    if (newPassword !== confirmPassword) {
      messageApi.warning("Xác nhận mật khẩu mới không khớp.")
      return
    }
    setSavingPassword(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({
          action: "change_password",
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Đổi mật khẩu thất bại.")
        return
      }
      messageApi.success(d.message || "Đổi mật khẩu thành công!")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSavingPassword(false)
    }
  }

  async function handleGenerate2FA() {
    setGenerating2Fa(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({ action: "generate_2fa" }),
      })
      const d = (await res.json()) as { ok?: boolean; secret?: string; qr_url?: string; error?: string }
      if (!res.ok || d.error || !d.secret) {
        messageApi.error(d.error || "Không thể tạo mã QR 2FA.")
        return
      }
      setTwoFaSecret(d.secret)
      setTwoFaQrUrl(d.qr_url || "")
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setGenerating2Fa(false)
    }
  }

  async function handleEnable2FA(e: React.FormEvent) {
    e.preventDefault()
    if (!twoFaCode.trim()) {
      messageApi.warning("Vui lòng nhập mã xác thực 6 chữ số.")
      return
    }
    setSaving2Fa(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({ action: "enable_2fa", code: twoFaCode.trim() }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Mã xác thực 2FA không chính xác.")
        return
      }
      messageApi.success(d.message || "Đã bật bảo mật 2FA thành công!")
      setTwoFaSecret("")
      setTwoFaQrUrl("")
      setTwoFaCode("")
      await loadProfile()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSaving2Fa(false)
    }
  }

  async function handleSendTelegramOtp() {
    if (!telegramChatId.trim()) {
      messageApi.warning("Vui lòng nhập Telegram Chat ID.")
      return
    }
    setSendingTgOtp(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({
          action: "send_telegram_2fa_code",
          telegram_chat_id: telegramChatId.trim(),
        }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Không thể gửi mã OTP qua Telegram.")
        return
      }
      setTelegramOtpSent(true)
      messageApi.success(d.message || "Đã gửi mã OTP 6 số tới Telegram của bạn!")
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSendingTgOtp(false)
    }
  }

  async function handleEnableTelegram2FA(e: React.FormEvent) {
    e.preventDefault()
    if (!telegramOtpCode.trim()) {
      messageApi.warning("Vui lòng nhập mã OTP 6 số nhận được trên Telegram.")
      return
    }
    setSaving2Fa(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({
          action: "enable_telegram_2fa",
          code: telegramOtpCode.trim(),
        }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Mã OTP Telegram không chính xác.")
        return
      }
      messageApi.success(d.message || "Đã bật xác thực 2FA qua Telegram thành công!")
      setTelegramOtpSent(false)
      setTelegramOtpCode("")
      await loadProfile()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSaving2Fa(false)
    }
  }

  async function handleSendDisableTelegramOtp() {
    setSendingTgOtp(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({ action: "send_disable_telegram_2fa_code" }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Không thể gửi mã xác nhận về Telegram.")
        return
      }
      messageApi.success(d.message || "Đã gửi mã xác nhận tắt 2FA về Telegram của bạn!")
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSendingTgOtp(false)
    }
  }

  async function handleDisable2FA() {
    setSaving2Fa(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({ action: "disable_2fa", code: disable2FaCode.trim() }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Không thể tắt xác thực 2FA.")
        return
      }
      messageApi.success(d.message || "Đã tắt bảo mật 2FA.")
      setDisable2FaModalOpen(false)
      setDisable2FaCode("")
      await loadProfile()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSaving2Fa(false)
    }
  }

  async function handleSavePin(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\d{6}$/.test(newPin)) {
      messageApi.warning("Mã PIN mới phải có đúng 6 chữ số (0-9).")
      return
    }
    if (newPin !== confirmPin) {
      messageApi.warning("Xác nhận mã PIN mới không khớp.")
      return
    }
    setSavingPin(true)
    try {
      const res = await laravelApiFetch("/profile", {
        method: "POST",
        body: JSON.stringify({
          action: "set_payment_pin",
          current_pin: currentPin.trim(),
          new_pin: newPin.trim(),
          confirm_pin: confirmPin.trim(),
        }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Cập nhật mã PIN thất bại.")
        return
      }
      messageApi.success(d.message || "Cập nhật mã PIN thanh toán thành công!")
      setCurrentPin("")
      setNewPin("")
      setConfirmPin("")
      await loadProfile()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSavingPin(false)
    }
  }

  const rawAvatar = user?.avatar_url || user?.avatar || null
  const avatarSrc = rawAvatar
    ? getUploadThumbnailUrl(rawAvatar, 128, false)
    : `https://ui-avatars.com/api/?background=1e293b&color=ffffff&name=${encodeURIComponent(user?.name || "U")}`

  const inputCls =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-white/10 dark:bg-[#0e1015] dark:text-white dark:disabled:bg-white/[0.03] dark:disabled:text-slate-400"

  return (
    <AppLayout>
      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center">
          <Spin size="large" />
        </div>
      ) : !user ? null : (
        <div className="space-y-5">
          {/* TOP PROFILE HEADER CARD (Khung thông tin tài khoản + Thanh Tab ở trên) */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 lg:flex-row lg:items-center">
              {/* Left: Avatar + Identity */}
              <div className="flex items-center gap-4">
                <div
                  onClick={() => avatarInputRef.current?.click()}
                  style={{ width: 72, height: 72 }}
                  className="relative shrink-0 cursor-pointer"
                  title={pick("Change avatar", "Đổi ảnh đại diện")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarSrc}
                    alt={user.name}
                    style={{ width: 72, height: 72 }}
                    className={cn(
                      "rounded-2xl border border-slate-200 object-cover shadow-xs dark:border-white/15",
                      uploadingAvatar && "opacity-60"
                    )}
                  />
                  <span
                    style={{ width: 24, height: 24 }}
                    className="absolute -right-1 -bottom-1 flex items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-xs dark:border-[#14161b]"
                  >
                    <Camera className="size-3.5" />
                  </span>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate text-[19px] leading-tight font-extrabold text-slate-900 dark:text-white">
                      {user.name}
                    </h1>
                    <span className="inline-flex rounded-md border border-blue-500/30 bg-blue-500/12 px-2.5 py-0.5 text-[11.5px] font-bold text-blue-600 dark:text-blue-400">
                      {user.role === "admin"
                        ? "Quản trị viên"
                        : user.level_display_name || "Thành viên"}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <UserIcon className="size-3.5" />@{user.username}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="size-3.5" />
                      {user.email}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Quick Stats */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                    <Wallet className="size-3.5 text-emerald-500" />
                    Số dư khả dụng
                  </div>
                  <div className="mt-0.5 font-mono text-[15.5px] font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatPrice(user.balance)}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                    <CheckCircle2 className="size-3.5 text-blue-500" />
                    Tổng đã nạp
                  </div>
                  <div className="mt-0.5 font-mono text-[15.5px] font-extrabold text-slate-900 dark:text-white">
                    {formatPrice(user.total_deposited ?? user.total_deposit ?? 0)}
                  </div>
                </div>

                <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 sm:col-span-1 dark:border-white/[0.07] dark:bg-white/[0.03]">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="size-3.5 text-amber-500" />
                    Bảo mật 2FA
                  </div>
                  <div
                    className={cn(
                      "mt-0.5 text-[13.5px] font-bold",
                      user.two_factor_enabled
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {user.two_factor_enabled ? "Đã kích hoạt" : "Chưa bật"}
                  </div>
                </div>
              </div>
            </div>

            {/* Horizontal Tab Bar */}
            <div className="flex flex-wrap items-center gap-1 border-t border-slate-100 px-5 dark:border-white/[0.06]">
              {(
                [
                  { key: "account", label: "Tài khoản", icon: UserIcon },
                  { key: "security", label: "Bảo mật", icon: ShieldCheck },
                  { key: "activity", label: "Hoạt động", icon: History },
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
                      "inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[13.5px] font-semibold transition",
                      active
                        ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                        : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    )}
                  >
                    <Icon className="size-4" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* TAB CONTENT AREA */}
          <div>
            {/* TAB 1: TÀI KHOẢN */}
            {activeTab === "account" && (
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                  <h2 className="flex items-center gap-2 text-[15.5px] font-bold text-slate-900 dark:text-white">
                    <FileText className="size-4.5 text-blue-600 dark:text-blue-400" />
                    Cập nhật thông tin tài khoản
                  </h2>
                </div>

                <form onSubmit={handleUpdateInfo} className="space-y-5 p-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Họ và tên <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Họ và tên"
                        className={inputCls}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Tên người dùng
                      </label>
                      <input type="text" value={user.username} disabled className={inputCls} />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Số điện thoại
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Nhập số điện thoại"
                        className={inputCls}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Email <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0e1015]">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Nhập Email của bạn"
                          className="h-10 min-w-0 flex-1 bg-transparent px-3.5 text-[13.5px] text-slate-900 focus:outline-none dark:text-white"
                        />
                        <span className="flex h-10 shrink-0 items-center border-l border-slate-200 px-3 dark:border-white/10">
                          {user.email_verified ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">
                              <CheckCircle2 className="size-3" />
                              Đã xác thực
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white">
                              <AlertTriangle className="size-3" />
                              Chưa xác thực
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Ngày sinh nhật
                      </label>
                      <input
                        type="date"
                        value={birthday}
                        onChange={(e) => setBirthday(e.target.value)}
                        min="1900-01-01"
                        className={inputCls}
                      />
                      <p className="text-[11.5px] text-slate-400">
                        Chọn ngày sinh nhật của bạn để nhận quà đặc biệt
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-white/[0.06]">
                    <button
                      type="submit"
                      disabled={savingInfo}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      <Save className="size-4" />
                      {savingInfo ? "Đang lưu..." : "Cập nhật"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: BẢO MẬT (Đổi mật khẩu | 2FA & Mã PIN thanh toán) */}
            {activeTab === "security" && (
              <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
                {/* Left: Đổi mật khẩu */}
                <form
                  onSubmit={handleChangePassword}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]"
                >
                  <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                    <h2 className="text-[14.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-white">
                      Đổi mật khẩu
                    </h2>
                  </div>

                  <div className="space-y-4 p-5">
                    <div className="rounded-xl border border-dashed border-emerald-500/60 bg-emerald-500/10 p-3.5 text-[12.5px] font-medium text-emerald-700 dark:text-emerald-300">
                      <ul className="space-y-1.5">
                        {[
                          "Mật khẩu phải có ít nhất 8 ký tự",
                          "Ít nhất 1 chữ cái thường (a-z)",
                          "Ít nhất 1 chữ cái viết hoa (A-Z)",
                          "Ít nhất 1 số (0-9)",
                          "Ít nhất 1 ký tự đặc biệt",
                        ].map((rule) => (
                          <li key={rule} className="flex items-center gap-2">
                            <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Mật khẩu hiện tại <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Nhập mật khẩu hiện tại"
                        className={inputCls}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Mật khẩu mới <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Nhập mật khẩu mới"
                        className={inputCls}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        Xác nhận mật khẩu mới <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Nhập lại mật khẩu mới để xác nhận"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      <Lock className="size-4" />
                      {savingPassword ? "Đang đổi..." : "Đổi mật khẩu"}
                    </button>
                  </div>
                </form>

                {/* Right: 2FA + Mã PIN thanh toán */}
                <div className="space-y-5">
                  {/* Xác thực 2 yếu tố */}
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                    <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                      <h2 className="text-[14.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-white">
                        Xác thực 2 yếu tố
                      </h2>
                    </div>

                    <div className="p-5">
                      {user.two_factor_enabled ? (
                        <div className="space-y-4">
                          <div className="flex items-start gap-3 rounded-xl border border-dashed border-emerald-500/60 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="mt-0.5 size-6 shrink-0" />
                            <div>
                              <div className="text-[14px] font-bold">
                                Xác thực 2 yếu tố đã được kích hoạt
                              </div>
                              <p className="mt-0.5 text-[12.5px] opacity-90">
                                {user.two_factor_method === "telegram"
                                  ? `Tài khoản của bạn đang được bảo vệ bởi Telegram OTP (Chat ID: ${user.telegram_chat_id || "—"})`
                                  : "Tài khoản của bạn đang được bảo vệ bởi Google Authenticator"}
                              </p>
                            </div>
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => setDisable2FaModalOpen(true)}
                              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-[13px] font-semibold text-white transition hover:bg-rose-700"
                            >
                              <ShieldAlert className="size-4" />
                              Tắt xác thực
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Chọn phương thức: Google Authenticator hoặc Telegram */}
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setSelected2FaMethod("google")}
                              className={cn(
                                "flex flex-col items-center rounded-xl border p-3.5 text-center transition",
                                selected2FaMethod === "google"
                                  ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-500/15"
                                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.02]"
                              )}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src="https://play-lh.googleusercontent.com/4qyuLCJkVpVfoIeu6b0ld6LkKzPHHby9ZilLbxhUZLK4f64o65oHGW-ZsuVe3LAWDVuIZpkQISmmVvA4-qnofw=s0-br30"
                                alt="Google Authenticator"
                                className="mb-2 size-9 rounded-lg object-contain"
                              />
                              <div className="text-[12.5px] font-bold text-slate-900 dark:text-white">
                                Google Authenticator
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelected2FaMethod("telegram")}
                              className={cn(
                                "flex flex-col items-center rounded-xl border p-3.5 text-center transition",
                                selected2FaMethod === "telegram"
                                  ? "border-sky-500 bg-sky-50/70 ring-2 ring-sky-500/20 dark:border-sky-500 dark:bg-sky-500/15"
                                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.02]"
                              )}
                            >
                              <span className="mb-2 flex size-9 items-center justify-center rounded-full bg-sky-500 text-white shadow-xs">
                                <Send className="size-4.5" />
                              </span>
                              <div className="text-[12.5px] font-bold text-slate-900 dark:text-white">
                                Telegram OTP
                              </div>
                            </button>
                          </div>

                          {selected2FaMethod === "google" ? (
                            <form onSubmit={handleEnable2FA} className="space-y-4">
                              {twoFaSecret && (
                                <div className="space-y-3">
                                  {twoFaQrUrl && (
                                    <div className="flex flex-col items-center rounded-xl bg-blue-600 p-4 text-center text-white">
                                      <div className="mb-2.5 text-[12px] font-bold tracking-wider uppercase">
                                        Quét mã QR để nhận mã xác thực
                                      </div>
                                      <div className="rounded-xl bg-white p-2.5">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                          src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(twoFaQrUrl)}`}
                                          alt="2FA QR Code"
                                          className="size-[160px] object-contain"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  <div className="space-y-1">
                                    <label className="block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                                      Two-Factor Secret
                                    </label>
                                    <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#0e1015]">
                                      <input
                                        type="text"
                                        readOnly
                                        value={twoFaSecret}
                                        className="h-10 min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] font-bold text-slate-900 focus:outline-none dark:text-white"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(twoFaSecret).then(
                                            () => messageApi.success("Đã sao chép Secret Key!"),
                                            () => {}
                                          )
                                        }}
                                        className="inline-flex h-10 items-center border-l border-slate-200 px-3 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300"
                                      >
                                        <Copy className="size-4" />
                                      </button>
                                    </div>
                                  </div>

                                  <div className="space-y-1">
                                    <label className="block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                                      Mã xác thực <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      maxLength={6}
                                      value={twoFaCode}
                                      onChange={(e) => setTwoFaCode(e.target.value.replace(/[^\d]/g, ""))}
                                      placeholder="Nhập mã 6 số để kích hoạt"
                                      className={cn(inputCls, "font-mono")}
                                    />
                                  </div>
                                </div>
                              )}

                              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
                                {!twoFaSecret ? (
                                  <button
                                    type="button"
                                    disabled={generating2Fa}
                                    onClick={handleGenerate2FA}
                                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
                                  >
                                    <QrCode className="size-4" />
                                    {generating2Fa ? "Đang tạo..." : "Tạo mã QR"}
                                  </button>
                                ) : (
                                  <button
                                    type="submit"
                                    disabled={saving2Fa}
                                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                                  >
                                    <ShieldCheck className="size-4" />
                                    {saving2Fa ? "Đang bật..." : "Bật xác thực"}
                                  </button>
                                )}
                              </div>
                            </form>
                          ) : (
                            <form onSubmit={handleEnableTelegram2FA} className="space-y-3.5">
                              {!telegramBotConfigured && (
                                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-[12px] font-medium text-amber-700 dark:text-amber-300">
                                  Admin chưa cấu hình Telegram Bot Token trong phần cài đặt hệ thống.
                                </div>
                              )}

                              <div className="rounded-xl border border-sky-500/25 bg-sky-500/[0.07] p-3.5 text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                                <div>
                                  {pick("1. Message ", "1. Nhắn tin cho ")}
                                  <a
                                    href="https://t.me/userinfobot"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-mono font-bold text-sky-600 underline-offset-2 hover:underline dark:text-sky-400"
                                  >
                                    @userinfobot
                                  </a>
                                  {pick(" on Telegram to get your ", " trên Telegram để lấy ")}
                                  <strong>Chat ID</strong>
                                  {pick(".", " của bạn.")}
                                </div>
                                <div className="mt-1">
                                  {pick("2. Click ", "2. Bấm ")}
                                  <strong>Start</strong>
                                  {pick(" with ", " với ")}
                                  {telegramBotUrl && telegramBotUsername ? (
                                    <a
                                      href={telegramBotUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="font-mono font-bold text-sky-600 underline-offset-2 hover:underline dark:text-sky-400"
                                    >
                                      @{telegramBotUsername}
                                    </a>
                                  ) : (
                                    <span>{pick("the system Telegram Bot", "Bot Telegram của hệ thống")}</span>
                                  )}
                                  {pick(" before requesting the OTP code.", " trước khi bấm gửi mã OTP.")}
                                </div>

                                <div className="mt-2.5 flex flex-wrap gap-2">
                                  <a
                                    href="https://t.me/userinfobot"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sky-500/30 bg-white px-3 text-[12px] font-semibold text-sky-600 transition hover:bg-sky-50 dark:bg-white/[0.06] dark:text-sky-300 dark:hover:bg-white/10"
                                  >
                                    <Send className="size-3.5" />
                                    {pick("Get Chat ID (@userinfobot)", "Lấy Chat ID (@userinfobot)")}
                                  </a>
                                  {telegramBotUrl && (
                                    <a
                                      href={telegramBotUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-sky-500 px-3 text-[12px] font-semibold text-white transition hover:bg-sky-600"
                                    >
                                      <Send className="size-3.5" />
                                      {pick(
                                        `Open Linked Bot${telegramBotUsername ? ` (@${telegramBotUsername})` : ""}`,
                                        `Mở Bot liên kết${telegramBotUsername ? ` (@${telegramBotUsername})` : ""}`
                                      )}
                                    </a>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                                  Telegram Chat ID <span className="text-rose-500">*</span>
                                </label>
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={telegramChatId}
                                    onChange={(e) => setTelegramChatId(e.target.value.replace(/[^\d-]/g, ""))}
                                    placeholder="Ví dụ: 123456789"
                                    className={cn(inputCls, "font-mono")}
                                  />
                                  <button
                                    type="button"
                                    disabled={sendingTgOtp || !telegramChatId.trim()}
                                    onClick={handleSendTelegramOtp}
                                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-[12.5px] font-semibold text-white transition hover:bg-sky-600 disabled:opacity-55"
                                  >
                                    <Send className="size-3.5" />
                                    {sendingTgOtp ? "Đang gửi..." : "Gửi mã"}
                                  </button>
                                </div>
                              </div>

                              {telegramOtpSent && (
                                <div className="space-y-1">
                                  <label className="block text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                                    Mã OTP từ Telegram <span className="text-rose-500">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={6}
                                    inputMode="numeric"
                                    value={telegramOtpCode}
                                    onChange={(e) => setTelegramOtpCode(e.target.value.replace(/[^\d]/g, ""))}
                                    placeholder="Nhập mã 6 số nhận trên Telegram"
                                    className={cn(inputCls, "font-mono")}
                                  />
                                </div>
                              )}

                              <div className="flex justify-end border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
                                <button
                                  type="submit"
                                  disabled={saving2Fa || !telegramOtpSent || telegramOtpCode.length < 6}
                                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-55"
                                >
                                  <ShieldCheck className="size-4" />
                                  {saving2Fa ? "Đang bật..." : "Bật xác thực Telegram"}
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mã PIN thanh toán */}
                  {paymentPinRequired && (
                    <form
                      onSubmit={handleSavePin}
                      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]"
                    >
                      <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                        <h2 className="text-[14.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-white">
                          Mã PIN thanh toán
                        </h2>
                      </div>

                      <div className="space-y-4 p-5">
                        {user.has_payment_pin ? (
                          <div className="flex items-start gap-3 rounded-xl border border-dashed border-emerald-500/60 bg-emerald-500/10 p-3.5 text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="mt-0.5 size-5 shrink-0" />
                            <div>
                              <div className="text-[13.5px] font-bold">Mã PIN đã được đặt</div>
                              <p className="mt-0.5 text-[12px] opacity-90">
                                Mã PIN sẽ được yêu cầu khi rút tiền hoặc thanh toán đơn hàng lớn
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-3 rounded-xl border border-dashed border-amber-500/60 bg-amber-500/10 p-3.5 text-amber-700 dark:text-amber-300">
                            <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                            <div>
                              <div className="text-[13.5px] font-bold">Chưa đặt mã PIN</div>
                              <p className="mt-0.5 text-[12px] opacity-90">
                                Bạn cần đặt mã PIN để có thể đặt hàng và rút tiền
                              </p>
                            </div>
                          </div>
                        )}

                        {user.has_payment_pin && (
                          <div className="space-y-1">
                            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                              Mã PIN hiện tại <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="password"
                              required
                              maxLength={6}
                              inputMode="numeric"
                              value={currentPin}
                              onChange={(e) => setCurrentPin(e.target.value.replace(/[^\d]/g, ""))}
                              placeholder="Nhập mã PIN hiện tại (6 chữ số)"
                              className={cn(inputCls, "font-mono")}
                            />
                          </div>
                        )}

                        <div className="space-y-1">
                          <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                            Mã PIN mới <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={6}
                            inputMode="numeric"
                            value={newPin}
                            onChange={(e) => setNewPin(e.target.value.replace(/[^\d]/g, ""))}
                            placeholder="Nhập mã PIN mới (6 chữ số)"
                            className={cn(inputCls, "font-mono")}
                          />
                          <p className="text-[11.5px] text-slate-400">
                            Mã PIN phải có đúng 6 chữ số (0-9)
                          </p>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                            Xác nhận mã PIN mới <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={6}
                            inputMode="numeric"
                            value={confirmPin}
                            onChange={(e) => setConfirmPin(e.target.value.replace(/[^\d]/g, ""))}
                            placeholder="Nhập lại mã PIN mới"
                            className={cn(inputCls, "font-mono")}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end border-t border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
                        <button
                          type="submit"
                          disabled={savingPin}
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
                        >
                          <KeyRound className="size-4" />
                          {savingPin
                            ? "Đang lưu..."
                            : user.has_payment_pin
                              ? "Đổi mã PIN"
                              : "Đặt mã PIN"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: HOẠT ĐỘNG */}
            {activeTab === "activity" && (
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                  <h2 className="text-[14.5px] font-bold tracking-wide text-slate-900 uppercase dark:text-white">
                    Lịch sử hoạt động
                  </h2>
                </div>

                <div className="p-5">
                  {activities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-14 text-center">
                      <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/[0.05]">
                        <Activity className="size-7" />
                      </div>
                      <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
                        Chưa có hoạt động nào
                      </h3>
                      <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                        Lịch sử hoạt động của bạn sẽ hiển thị tại đây
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activities.map((act) => {
                        const accent = getActivityAccent(act.color)
                        return (
                          <div
                            key={act.id}
                            className="flex items-stretch gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]"
                          >
                            <div
                              style={{ width: 4 }}
                              className={cn("shrink-0 rounded-full", accent.bar)}
                            />
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={cn(
                                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                                      accent.iconBg
                                    )}
                                  >
                                    <Activity className="size-4" />
                                  </span>
                                  <div>
                                    <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                                      {act.type_label}
                                    </div>
                                    <div className="text-[12.5px] text-slate-500 dark:text-slate-400">
                                      {act.description}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 font-mono text-[11.5px] text-slate-400">
                                  <Clock className="size-3.5" />
                                  {formatDateTimeFull(act.created_at)}
                                </div>
                              </div>

                              {act.changes && Object.keys(act.changes).length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {Object.entries(act.changes).map(([field, ch]) => (
                                    <span
                                      key={field}
                                      className="inline-flex rounded-md bg-sky-500/12 px-2 py-0.5 text-[11.5px] font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                                    >
                                      {field}: {ch?.old || "—"} → {ch?.new || "—"}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div className="flex flex-wrap items-center gap-4 text-[12px] text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1 font-mono">
                                  <MapPin className="size-3.5" />
                                  {act.ip_address}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Monitor className="size-3.5" />
                                  {act.device_label}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Tắt 2FA */}
      <Modal
        open={disable2FaModalOpen}
        onCancel={() => {
          if (!saving2Fa) setDisable2FaModalOpen(false)
        }}
        centered
        mask={{ closable: !saving2Fa }}
        width={420}
        title={
          <span className="flex items-center gap-2 text-[15px] font-bold">
            <ShieldAlert className="size-4.5 text-rose-500" />
            Tắt xác thực 2 yếu tố
          </span>
        }
        footer={
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={saving2Fa}
              onClick={() => setDisable2FaModalOpen(false)}
              className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={saving2Fa}
              onClick={() => void handleDisable2FA()}
              className="inline-flex h-9 items-center rounded-xl bg-rose-600 px-4 text-[13px] font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {saving2Fa ? "Đang tắt..." : "Xác nhận tắt"}
            </button>
          </div>
        }
      >
        <div className="space-y-3 pt-2 text-[13px] text-slate-600 dark:text-slate-300">
          {user?.two_factor_method === "telegram" ? (
            <>
              <p>
                {pick(
                  "Click the button below to receive a confirmation OTP on Telegram (Chat ID: ",
                  "Bấm nút bên dưới để nhận mã OTP xác nhận về Telegram (Chat ID: "
                )}
                <strong className="font-mono">{user.telegram_chat_id || "—"}</strong>
                {pick("), then enter the code to disable 2FA.", "), sau đó nhập mã để tắt 2FA.")}
              </p>
              <button
                type="button"
                disabled={sendingTgOtp}
                onClick={handleSendDisableTelegramOtp}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-[12.5px] font-semibold text-white hover:bg-sky-600 disabled:opacity-55"
              >
                <Send className="size-3.5" />
                {sendingTgOtp ? "Đang gửi..." : "Gửi mã OTP về Telegram"}
              </button>
            </>
          ) : (
            <p>Nhập mã 6 số từ Google Authenticator (nếu có) để xác nhận tắt bảo mật 2FA.</p>
          )}
          <input
            type="text"
            maxLength={6}
            value={disable2FaCode}
            onChange={(e) => setDisable2FaCode(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="Mã 6 chữ số"
            className={cn(inputCls, "font-mono")}
          />
        </div>
      </Modal>
    </AppLayout>
  )
}
