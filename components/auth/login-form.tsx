"use client"

import { laravelApiFetch, setClientToken } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useNotify } from "@/components/providers/antd-provider"
import { RecaptchaBox } from "@/components/auth/recaptcha-box"

export default function LoginForm() {
  const router = useRouter()
  const messageApi = useNotify()
  const [identifier, setIdentifier] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [totpCode, setTotpCode] = React.useState("")
  const [requiresTwoFactor, setRequiresTwoFactor] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [recaptchaEnabled, setRecaptchaEnabled] = React.useState(false)
  const [recaptchaSiteKey, setRecaptchaSiteKey] = React.useState("")
  const [recaptchaToken, setRecaptchaToken] = React.useState("")
  const [captchaReset, setCaptchaReset] = React.useState(0)

  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    if (sp.get("installed") === "1") {
      const u = sp.get("username")
      if (u) setIdentifier(u)
      messageApi.success("Cài đặt thành công, vui lòng đăng nhập!")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    laravelApiFetch("/settings/public", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { security?: { recaptcha?: boolean; recaptcha_site_key?: string } }) => {
        if (d.security?.recaptcha && d.security.recaptcha_site_key) {
          setRecaptchaEnabled(true)
          setRecaptchaSiteKey(d.security.recaptcha_site_key)
        }
      })
      .catch(() => {})
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (recaptchaEnabled && !recaptchaToken) {
      messageApi.warning("Vui lòng tích vào ô xác minh Google reCAPTCHA.")
      return
    }
    setLoading(true)
    try {
      const res = await laravelApiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, totpCode, recaptchaToken }),
      })
      const data = (await res.json()) as {
        error?: string
        token?: string
        requiresTwoFactor?: boolean
      }
      if (!res.ok) {
        const needsTwoFactor = Boolean(data.requiresTwoFactor)
        setRequiresTwoFactor(needsTwoFactor)
        if (!needsTwoFactor) setTotpCode("")
        messageApi.error(data.error || "Đăng nhập thất bại.")
        if (recaptchaEnabled) {
          setRecaptchaToken("")
          setCaptchaReset((c) => c + 1)
        }
        return
      }
      if (data.token) setClientToken(data.token)
      messageApi.success("Đăng nhập thành công!")
      const sp = new URLSearchParams(window.location.search)
      const next = sp.get("next")
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/home"
      router.push(safeNext)
      router.refresh()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fcfcfc] px-4 py-12 dark:bg-[#0f1014]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-[#15171c]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-rose-500/10">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
              <path
                d="M3 22L8.5 6H12.5L14 13.5L15.5 6H19.5L25 22H20.8L17.5 11.8L15.6 22H12.4L10.5 11.8L7.2 22H3Z"
                fill="#F8285A"
              />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Đăng nhập SMMTOP
          </h1>
          <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
            Chưa có tài khoản?{" "}
            <Link
              href="/register"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
              Email hoặc Tên đăng nhập
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="user@smmtop.vn hoặc admin"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] text-slate-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] text-slate-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-100"
            />
          </div>

          {requiresTwoFactor && (
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                Mã xác thực 2FA
              </label>
              <input
                type="text"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Nhập mã 6 số"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] text-slate-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-100"
              />
            </div>
          )}

          {recaptchaEnabled && recaptchaSiteKey && (
            <RecaptchaBox
              siteKey={recaptchaSiteKey}
              onChange={setRecaptchaToken}
              resetSignal={captchaReset}
            />
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-10 w-full rounded-lg bg-blue-600 text-[13.5px] font-semibold text-white hover:bg-blue-700"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-[12px] text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-400">
          <div className="font-semibold text-slate-800 dark:text-slate-200">
            Tài khoản mẫu (sau khi import smmtop.sql):
          </div>
          <div className="mt-1 space-y-0.5">
            <div>
              Admin: <code className="font-mono">admin@smmtop.vn</code> /{" "}
              <code className="font-mono">admin123</code>
            </div>
            <div>
              User: <code className="font-mono">user@smmtop.vn</code> /{" "}
              <code className="font-mono">123456</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
