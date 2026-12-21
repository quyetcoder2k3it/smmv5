"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Spin } from "antd"
import {
  AlertCircle,
  Award,
  Eye,
  EyeOff,
  Globe,
  Info,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Settings,
  User,
  UserCircle,
} from "lucide-react"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface InstallStatus {
  installed: boolean
  redirect?: string | null
  error?: string | null
  main_site_domain: string
  current_domain: string
  is_child: boolean
}

export default function InstallPage() {
  const router = useRouter()
  const notify = useNotify()

  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [status, setStatus] = React.useState<InstallStatus>({
    installed: false,
    error: null,
    main_site_domain: "",
    current_domain: "",
    is_child: false,
  })
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({})
  const [showPassword, setShowPassword] = React.useState(false)

  const [activationKey, setActivationKey] = React.useState("")
  const [name, setName] = React.useState("Quản Trị Viên")
  const [username, setUsername] = React.useState("admin")
  const [email, setEmail] = React.useState("admin@gmail.com")
  const [phone, setPhone] = React.useState("")
  const [password, setPassword] = React.useState("")

  React.useEffect(() => {
    let active = true
    const hostFallback =
      typeof window !== "undefined" ? window.location.hostname.replace(/^www\./i, "") : ""

    laravelApiFetch("/install/status")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<InstallStatus> & {
          error?: string | null
        }
        if (!active) return
        if (data.installed) {
          router.replace(data.redirect || "/login")
          return
        }
        setStatus({
          installed: Boolean(data.installed),
          redirect: data.redirect ?? null,
          error: data.error ?? null,
          main_site_domain: data.main_site_domain || "",
          current_domain: data.current_domain || hostFallback,
          is_child: Boolean(data.is_child),
        })
      })
      .catch(() => {
        if (!active) return
        setStatus((prev) => ({
          ...prev,
          current_domain: hostFallback,
          error: "Không thể kết nối tới máy chủ để kiểm tra trạng thái cài đặt.",
        }))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    setFieldErrors({})
    setSubmitting(true)

    try {
      const payload: Record<string, string> = {
        name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      }
      if (status.is_child) {
        payload.activation_key = activationKey.trim()
      }

      const res = await laravelApiFetch("/install", {
        method: "POST",
        body: JSON.stringify(payload),
      })
      const data = (await res.json().catch(() => ({}))) as {
        status?: string
        message?: string
        error?: string
        redirect?: string
        errors?: Record<string, string[]>
      }

      if (!res.ok) {
        if (data.errors) {
          setFieldErrors(data.errors)
        }
        const msg =
          data.message ||
          data.error ||
          (data.errors ? Object.values(data.errors).flat()[0] : "") ||
          "Cài đặt thất bại, vui lòng kiểm tra lại thông tin."
        setSubmitError(msg)
        notify.error(msg)
        if (res.status === 403 && data.redirect) {
          window.setTimeout(() => router.replace(data.redirect!), 1500)
        }
        return
      }

      notify.success(data.message || "Cài đặt website thành công! Vui lòng đăng nhập.")
      router.replace(data.redirect || "/login")
    } catch {
      const msg = "Lỗi kết nối máy chủ."
      setSubmitError(msg)
      notify.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F7FA] px-4 py-10 dark:bg-[#0D1117]">
      <div className="w-full max-w-[480px] rounded-2xl border border-[#E5E9F0] bg-white p-6 shadow-lg sm:p-8 dark:border-[#2A3441] dark:bg-[#161B22]">
        {loading ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">
            <Spin size="large" />
            <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
              Đang kiểm tra trạng thái cài đặt...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="text-center">
              <h1 className="text-[18px] font-bold tracking-wide text-[#1D2630] uppercase dark:text-white">
                Cấu Hình Trang Web
              </h1>
              <p className="mt-1 text-[13.5px] text-[#5B6B79] dark:text-[#8996A4]">
                Chào mừng ADMIN, hãy cấu hình trang web của bạn.
              </p>
            </div>

            {/* Mode / Error Alert */}
            {status.error ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{status.error}</span>
              </div>
            ) : status.is_child ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
                <div className="flex items-center gap-1.5 text-[13.5px] font-bold">
                  <Info className="size-4 shrink-0" />
                  Cài đặt Website Con
                </div>
                <p className="mt-0.5 text-[12.5px] opacity-90">
                  Website này đang chạy dưới dạng website con.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
                <div className="flex items-center gap-1.5 text-[13.5px] font-bold">
                  <Award className="size-4 shrink-0" />
                  Cài đặt Website Chính
                </div>
                <p className="mt-0.5 text-[12.5px] opacity-90">
                  Bạn đang cài đặt website chính cho hệ thống.
                </p>
              </div>
            )}

            {submitError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Tên miền hiện tại */}
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1D2630] dark:text-slate-200">
                Tên miền hiện tại
              </label>
              <div className="flex overflow-hidden rounded-xl border border-[#DBE0E5] bg-[#F3F5F7] dark:border-[#303B47] dark:bg-[#0D1117]">
                <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#DBE0E5] text-[#4680FF] dark:border-[#303B47]">
                  <Globe className="size-4.5" />
                </span>
                <input
                  type="text"
                  value={status.current_domain}
                  readOnly
                  disabled
                  className="h-12 w-full bg-transparent px-3.5 text-[14px] font-bold text-[#1D2630] outline-none dark:text-white"
                />
              </div>
            </div>

            {/* Mã kích hoạt (chỉ khi site con) */}
            {status.is_child && (
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1D2630] dark:text-slate-200">
                  Mã kích hoạt (Activation Key) <span className="text-rose-500">*</span>
                </label>
                <div className="flex overflow-hidden rounded-xl border border-[#DBE0E5] bg-white focus-within:border-[#4680FF] focus-within:ring-2 focus-within:ring-[#4680FF]/15 dark:border-[#303B47] dark:bg-[#0D1117]">
                  <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#DBE0E5] text-amber-500 dark:border-[#303B47]">
                    <KeyRound className="size-4.5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={activationKey}
                    onChange={(e) => setActivationKey(e.target.value)}
                    placeholder="Nhập API Key của bạn từ website mẹ"
                    className="h-12 w-full bg-transparent px-3.5 text-[14px] text-[#1D2630] outline-none dark:text-white"
                  />
                </div>
                <p className="mt-1 text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                  Lấy mã này tại trang <strong>Tạo Website Riêng</strong> trên website chính.
                </p>
                {fieldErrors.activation_key?.[0] && (
                  <p className="mt-1 text-[12px] text-rose-500">{fieldErrors.activation_key[0]}</p>
                )}
              </div>
            )}

            {/* Họ và tên */}
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1D2630] dark:text-slate-200">
                Họ và tên <span className="text-rose-500">*</span>
              </label>
              <div className="flex overflow-hidden rounded-xl border border-[#DBE0E5] bg-white focus-within:border-[#4680FF] focus-within:ring-2 focus-within:ring-[#4680FF]/15 dark:border-[#303B47] dark:bg-[#0D1117]">
                <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#DBE0E5] text-[#5B6B79] dark:border-[#303B47]">
                  <UserCircle className="size-4.5" />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="h-12 w-full bg-transparent px-3.5 text-[14px] text-[#1D2630] outline-none dark:text-white"
                />
              </div>
              {fieldErrors.name?.[0] && (
                <p className="mt-1 text-[12px] text-rose-500">{fieldErrors.name[0]}</p>
              )}
            </div>

            {/* Tên đăng nhập */}
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1D2630] dark:text-slate-200">
                Tên đăng nhập <span className="text-rose-500">*</span>
              </label>
              <div className="flex overflow-hidden rounded-xl border border-[#DBE0E5] bg-white focus-within:border-[#4680FF] focus-within:ring-2 focus-within:ring-[#4680FF]/15 dark:border-[#303B47] dark:bg-[#0D1117]">
                <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#DBE0E5] text-[#5B6B79] dark:border-[#303B47]">
                  <User className="size-4.5" />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="h-12 w-full bg-transparent px-3.5 text-[14px] text-[#1D2630] outline-none dark:text-white"
                />
              </div>
              <p className="mt-1 text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                Chỉ được chứa chữ cái, số và dấu gạch dưới
              </p>
              {fieldErrors.username?.[0] && (
                <p className="mt-1 text-[12px] text-rose-500">{fieldErrors.username[0]}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1D2630] dark:text-slate-200">
                Email <span className="text-rose-500">*</span>
              </label>
              <div className="flex overflow-hidden rounded-xl border border-[#DBE0E5] bg-white focus-within:border-[#4680FF] focus-within:ring-2 focus-within:ring-[#4680FF]/15 dark:border-[#303B47] dark:bg-[#0D1117]">
                <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#DBE0E5] text-[#5B6B79] dark:border-[#303B47]">
                  <Mail className="size-4.5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="h-12 w-full bg-transparent px-3.5 text-[14px] text-[#1D2630] outline-none dark:text-white"
                />
              </div>
              {fieldErrors.email?.[0] && (
                <p className="mt-1 text-[12px] text-rose-500">{fieldErrors.email[0]}</p>
              )}
            </div>

            {/* Số điện thoại */}
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1D2630] dark:text-slate-200">
                Số điện thoại <span className="text-rose-500">*</span>
              </label>
              <div className="flex overflow-hidden rounded-xl border border-[#DBE0E5] bg-white focus-within:border-[#4680FF] focus-within:ring-2 focus-within:ring-[#4680FF]/15 dark:border-[#303B47] dark:bg-[#0D1117]">
                <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#DBE0E5] text-[#5B6B79] dark:border-[#303B47]">
                  <Phone className="size-4.5" />
                </span>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0123456789"
                  className="h-12 w-full bg-transparent px-3.5 text-[14px] text-[#1D2630] outline-none dark:text-white"
                />
              </div>
              {fieldErrors.phone?.[0] && (
                <p className="mt-1 text-[12px] text-rose-500">{fieldErrors.phone[0]}</p>
              )}
            </div>

            {/* Mật khẩu */}
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1D2630] dark:text-slate-200">
                Mật khẩu <span className="text-rose-500">*</span>
              </label>
              <div className="flex overflow-hidden rounded-xl border border-[#DBE0E5] bg-white focus-within:border-[#4680FF] focus-within:ring-2 focus-within:ring-[#4680FF]/15 dark:border-[#303B47] dark:bg-[#0D1117]">
                <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#DBE0E5] text-[#5B6B79] dark:border-[#303B47]">
                  <Lock className="size-4.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="**********"
                  className="h-12 w-full bg-transparent px-3.5 text-[14px] text-[#1D2630] outline-none dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="flex w-11 shrink-0 items-center justify-center text-[#5B6B79] hover:text-[#1D2630] dark:hover:text-white"
                  aria-label="Hiện/ẩn mật khẩu"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <p className="mt-1 text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                Phải bao gồm chữ in hoa, chữ thường, số và ký tự đặc biệt (@$!%*?&)
              </p>
              {fieldErrors.password?.[0] && (
                <p className="mt-1 text-[12px] text-rose-500">{fieldErrors.password[0]}</p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || Boolean(status.error)}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#4680FF] px-5 text-[14.5px] font-semibold text-white shadow-sm transition hover:bg-[#3568D9] disabled:opacity-60"
              >
                <Settings className={`size-4.5 ${submitting ? "animate-spin" : ""}`} />
                {submitting ? "Đang cài đặt..." : "Bắt Đầu"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
