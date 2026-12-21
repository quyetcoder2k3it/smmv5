"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Globe2,
  KeyRound,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  User,
  UserCircle,
  UserPlus,
  Users,
  Zap,
} from "lucide-react"
import { RecaptchaBox } from "@/components/auth/recaptcha-box"
import { useNotify } from "@/components/providers/antd-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import { laravelApiFetch, setClientToken } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"

type AuthTemplateId =
  | "default"
  | "glass"
  | "minimal"
  | "cyber"
  | "aurora"
  | "executive"
  | "sunset"
  | "obsidian"

function normalizeAuthTemplate(raw?: string | null): AuthTemplateId {
  const v = (raw || "").trim().toLowerCase()
  if (
    v === "glass" ||
    v === "minimal" ||
    v === "cyber" ||
    v === "aurora" ||
    v === "executive" ||
    v === "sunset" ||
    v === "obsidian"
  ) {
    return v
  }
  return "default"
}

interface AuthSplitViewProps {
  initialMode?: "login" | "register"
  initialAuthTemplate?: string
  initialSiteTitle?: string
  initialLogo?: string
}

export function AuthSplitView({
  initialMode = "login",
  initialAuthTemplate = "default",
  initialSiteTitle = "SMMV5",
  initialLogo = "",
}: AuthSplitViewProps) {
  const router = useRouter()
  const messageApi = useNotify()
  const { t } = useI18n()

  const [isSignUp, setIsSignUp] = React.useState(initialMode === "register")
  const [authTemplate, setAuthTemplate] = React.useState<AuthTemplateId>(() =>
    normalizeAuthTemplate(initialAuthTemplate)
  )
  const [siteTitle, setSiteTitle] = React.useState(initialSiteTitle || "SMMV5")
  const [logo, setLogo] = React.useState(initialLogo || "")
  const [recaptchaEnabled, setRecaptchaEnabled] = React.useState(false)
  const [recaptchaSiteKey, setRecaptchaSiteKey] = React.useState("")
  const [recaptchaToken, setRecaptchaToken] = React.useState("")
  const [captchaReset, setCaptchaReset] = React.useState(0)

  // Login state
  const [loginIdentifier, setLoginIdentifier] = React.useState("")
  const [loginPassword, setLoginPassword] = React.useState("")
  const [showLoginPass, setShowLoginPass] = React.useState(false)
  const [totpCode, setTotpCode] = React.useState("")
  const [requiresTwoFactor, setRequiresTwoFactor] = React.useState(false)
  const [rememberMe, setRememberMe] = React.useState(true)
  const [loginLoading, setLoginLoading] = React.useState(false)
  const [loginError, setLoginError] = React.useState("")
  const [loginSuccess, setLoginSuccess] = React.useState("")

  // Register state
  const [regName, setRegName] = React.useState("")
  const [regUsername, setRegUsername] = React.useState("")
  const [regPhone, setRegPhone] = React.useState("")
  const [regEmail, setRegEmail] = React.useState("")
  const [regPassword, setRegPassword] = React.useState("")
  const [showRegPass, setShowRegPass] = React.useState(false)
  const [regRefCode, setRegRefCode] = React.useState("")
  const [regLoading, setRegLoading] = React.useState(false)
  const [regError, setRegError] = React.useState("")

  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    const ref = sp.get("ref")
    if (ref) setRegRefCode(ref)
    if (sp.get("installed") === "1") {
      const u = sp.get("username")
      if (u) setLoginIdentifier(u)
      setLoginSuccess("Installation completed successfully. Please sign in!")
      messageApi.success("Installation completed successfully. Please sign in!")
    }

    laravelApiFetch("/settings/public", { cache: "no-store" })
      .then((r) => r.json())
      .then(
        (d: {
          branding?: {
            site_name?: string | null
            logo?: string | null
            logo_dark?: string | null
            auth_template?: string | null
          }
          security?: { recaptcha?: boolean; recaptcha_site_key?: string }
        }) => {
          if (d.branding?.site_name) setSiteTitle(d.branding.site_name)
          if (d.branding?.auth_template) {
            setAuthTemplate(normalizeAuthTemplate(d.branding.auth_template))
          }
          const resolvedLogo = d.branding?.logo_dark || d.branding?.logo || ""
          if (resolvedLogo) setLogo(resolvedLogo)
          if (d.security?.recaptcha && d.security.recaptcha_site_key) {
            setRecaptchaEnabled(true)
            setRecaptchaSiteKey(d.security.recaptcha_site_key)
          }
        }
      )
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    const handlePopState = () => {
      setIsSignUp(window.location.pathname.includes("register"))
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  function switchToRegister() {
    setIsSignUp(true)
    setLoginError("")
    setRegError("")
    window.history.pushState(null, "", "/register")
    document.title = `Create Account - ${siteTitle}`
  }

  function switchToLogin() {
    setIsSignUp(false)
    setLoginError("")
    setRegError("")
    window.history.pushState(null, "", "/login")
    document.title = `Sign In - ${siteTitle}`
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoginError("")
    if (!loginIdentifier.trim()) {
      messageApi.warning("Please enter your username or email.")
      return
    }
    if (!loginPassword) {
      messageApi.warning("Please enter your password.")
      return
    }
    if (requiresTwoFactor && !totpCode.trim()) {
      messageApi.warning("Please enter your 2FA verification code.")
      return
    }
    if (recaptchaEnabled && !recaptchaToken) {
      messageApi.warning("Please complete the Google reCAPTCHA verification.")
      return
    }

    setLoginLoading(true)
    try {
      const res = await laravelApiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
          totpCode: totpCode.trim(),
          remember: rememberMe,
          recaptchaToken,
        }),
      })
      const data = (await res.json()) as {
        error?: string
        message?: string
        token?: string
        requiresTwoFactor?: boolean
        requires_2fa?: boolean
        two_factor_method?: string
      }
      if (data.requires_2fa || data.requiresTwoFactor) {
        setRequiresTwoFactor(true)
        const msg =
          data.message ||
          (data.two_factor_method === "telegram"
            ? "A 6-digit OTP has been sent to your Telegram. Please enter it to sign in."
            : "Please enter your 2FA code from Google Authenticator.")
        setLoginError("")
        setLoginSuccess(msg)
        messageApi.info(msg)
        return
      }
      if (!res.ok) {
        const needs2FA = Boolean(data.requiresTwoFactor || data.requires_2fa)
        setRequiresTwoFactor(needs2FA)
        if (!needs2FA) setTotpCode("")
        const msg = data.error || "Sign in failed."
        setLoginError(msg)
        messageApi.error(msg)
        if (recaptchaEnabled) {
          setRecaptchaToken("")
          setCaptchaReset((c) => c + 1)
        }
        return
      }
      if (data.token) setClientToken(data.token)
      messageApi.success("Signed in successfully!")
      const sp = new URLSearchParams(window.location.search)
      const next = sp.get("next")
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/home"
      router.push(safeNext)
      router.refresh()
    } catch {
      const msg = "Unable to connect to the server."
      setLoginError(msg)
      messageApi.error(msg)
    } finally {
      setLoginLoading(false)
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setRegError("")
    const name = regName.trim()
    const username = regUsername.trim().toLowerCase()
    const email = regEmail.trim().toLowerCase()
    const phone = regPhone.trim()

    if (!name) {
      messageApi.warning("Please enter your full name.")
      return
    }
    if (!username) {
      messageApi.warning("Please enter a username.")
      return
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      const msg = "Username may only contain letters, numbers, and underscores (_)."
      setRegError(msg)
      messageApi.error(msg)
      return
    }
    if (username.length < 3) {
      const msg = "Username must be at least 3 characters."
      setRegError(msg)
      messageApi.error(msg)
      return
    }
    if (!email) {
      messageApi.warning("Please enter your email address.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      messageApi.warning("Please enter a valid email address.")
      return
    }
    if (!phone) {
      messageApi.warning("Please enter your phone number.")
      return
    }
    if (!regPassword) {
      messageApi.warning("Please enter a password.")
      return
    }
    if (regPassword.length < 6) {
      const msg = "Password must be at least 6 characters."
      setRegError(msg)
      messageApi.error(msg)
      return
    }
    if (recaptchaEnabled && !recaptchaToken) {
      messageApi.warning("Please complete the Google reCAPTCHA verification.")
      return
    }

    setRegLoading(true)
    try {
      const res = await laravelApiFetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username,
          email,
          phone,
          password: regPassword,
          refCode: regRefCode.trim(),
          recaptchaToken,
        }),
      })
      const data = (await res.json()) as { error?: string; token?: string }
      if (!res.ok) {
        const msg = data.error || "Registration failed."
        setRegError(msg)
        messageApi.error(msg)
        if (recaptchaEnabled) {
          setRecaptchaToken("")
          setCaptchaReset((c) => c + 1)
        }
        return
      }
      if (data.token) setClientToken(data.token)
      messageApi.success("Account created successfully!")
      router.push("/home")
      router.refresh()
    } catch {
      const msg = "Unable to connect to the server."
      setRegError(msg)
      messageApi.error(msg)
    } finally {
      setRegLoading(false)
    }
  }

  const logoUrl = getUploadThumbnailUrl(logo, 180, false)
  const isDarkTheme =
    authTemplate === "glass" || authTemplate === "cyber" || authTemplate === "obsidian"

  // Shared theme-aware styling tokens for the form
  const labelCls =
    authTemplate === "obsidian"
      ? "mb-1.5 block text-[0.83rem] font-semibold tracking-wide text-amber-100/80"
      : isDarkTheme
        ? "mb-1.5 block text-[0.85rem] font-semibold text-slate-300"
        : "mb-1.5 block text-[0.875rem] font-semibold text-[#475569]"

  const inputWrapCls =
    authTemplate === "cyber"
      ? "flex h-[48px] items-center overflow-hidden rounded-xl border border-cyan-500/25 bg-[#0c1222]/90 transition focus-within:border-cyan-400 focus-within:ring-4 focus-within:ring-cyan-400/15"
      : authTemplate === "glass"
        ? "flex h-[48px] items-center overflow-hidden rounded-xl border border-white/15 bg-white/[0.06] transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/20"
        : authTemplate === "obsidian"
          ? "flex h-[48px] items-center overflow-hidden rounded-xl border border-amber-400/20 bg-zinc-900/90 transition focus-within:border-amber-400/70 focus-within:ring-4 focus-within:ring-amber-400/15"
          : authTemplate === "minimal"
            ? "flex h-[46px] items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50/60 transition focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10"
            : authTemplate === "aurora"
              ? "flex h-[48px] items-center overflow-hidden rounded-xl border border-indigo-200/80 bg-white/80 transition focus-within:border-fuchsia-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-fuchsia-500/15"
              : authTemplate === "executive"
                ? "flex h-[48px] items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 transition focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/15"
                : authTemplate === "sunset"
                  ? "flex h-[48px] items-center overflow-hidden rounded-xl border border-orange-200/80 bg-orange-50/30 transition focus-within:border-rose-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-rose-500/15"
                  : "flex h-[50px] items-center overflow-hidden rounded-xl border-[1.5px] border-[#e2e8f0] bg-white transition focus-within:border-[#6366f1] focus-within:ring-4 focus-within:ring-[#6366f1]/10"

  const inputCls = isDarkTheme
    ? "h-full w-full bg-transparent px-3 text-[0.93rem] text-white outline-none placeholder:text-slate-500"
    : "h-full w-full bg-transparent px-3 text-[0.95rem] text-[#0f172a] outline-none placeholder:text-[#94a3b8]"

  const iconCls =
    authTemplate === "obsidian"
      ? "flex items-center pl-3.5 pr-1 text-amber-400/70"
      : isDarkTheme
        ? "flex items-center pl-3.5 pr-1 text-slate-400"
        : "flex items-center pl-4 pr-1 text-[#94a3b8]"

  const hintCls = isDarkTheme
    ? "mt-1 text-[0.78rem] text-slate-400"
    : "mt-1 text-[0.8rem] text-[#64748b]"

  const primaryBtnCls =
    authTemplate === "cyber"
      ? "flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-[0.98rem] font-bold text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.35)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60"
      : authTemplate === "glass"
        ? "flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 text-[0.98rem] font-bold text-white shadow-[0_10px_28px_rgba(124,58,237,0.38)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60"
        : authTemplate === "obsidian"
          ? "flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-[0.98rem] font-extrabold text-zinc-950 shadow-[0_10px_30px_rgba(245,158,11,0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60"
          : authTemplate === "minimal"
            ? "flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-[0.95rem] font-bold text-white shadow-sm transition duration-200 hover:bg-emerald-600 disabled:opacity-60"
            : authTemplate === "aurora"
              ? "flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-[0.98rem] font-bold text-white shadow-[0_10px_28px_rgba(147,51,234,0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60"
              : authTemplate === "executive"
                ? "flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-[0.98rem] font-bold text-white shadow-[0_8px_24px_rgba(16,185,129,0.28)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60"
                : authTemplate === "sunset"
                  ? "flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-pink-600 text-[0.98rem] font-bold text-white shadow-[0_10px_28px_rgba(244,63,94,0.32)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60"
                  : "flex h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B6EEF] to-[#2563EB] text-[1rem] font-bold text-white shadow-[0_8px_20px_rgba(11,110,239,0.28)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(11,110,239,0.38)] hover:brightness-105 disabled:opacity-60"

  const accentLinkCls =
    authTemplate === "cyber"
      ? "font-semibold text-cyan-400 hover:text-cyan-300 hover:underline"
      : authTemplate === "glass"
        ? "font-semibold text-violet-300 hover:text-violet-200 hover:underline"
        : authTemplate === "obsidian"
          ? "font-semibold text-amber-400 hover:text-amber-300 hover:underline"
          : authTemplate === "minimal" || authTemplate === "executive"
            ? "font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
            : authTemplate === "aurora"
              ? "font-semibold text-purple-600 hover:text-purple-700 hover:underline"
              : authTemplate === "sunset"
                ? "font-semibold text-rose-600 hover:text-rose-700 hover:underline"
                : "font-semibold text-[#6366f1] hover:text-[#4f46e5] hover:underline"

  const formContent = !isSignUp ? (
    <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
      {loginSuccess && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-[13px] text-emerald-600 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>{loginSuccess}</span>
        </div>
      )}
      {loginError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-500">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{loginError}</span>
        </div>
      )}

      <div>
        <label className={labelCls}>{t("auth.username_or_email")}</label>
        <div className={inputWrapCls}>
          <span className={iconCls}>
            <UserCircle className="size-5" />
          </span>
          <input
            type="text"
            value={loginIdentifier}
            onChange={(e) => setLoginIdentifier(e.target.value)}
            placeholder={t("auth.username_or_email_ph")}
            required
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>{t("auth.password")}</label>
        <div className={inputWrapCls}>
          <span className={iconCls}>
            <KeyRound className="size-5" />
          </span>
          <input
            type={showLoginPass ? "text" : "password"}
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            placeholder={t("auth.password_ph")}
            required
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => setShowLoginPass((v) => !v)}
            className={isDarkTheme ? "px-3.5 text-slate-400 hover:text-white" : "px-3.5 text-[#94a3b8] hover:text-[#475569]"}
            aria-label="Toggle password visibility"
          >
            {showLoginPass ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
          </button>
        </div>
      </div>

      {requiresTwoFactor && (
        <div>
          <label className={labelCls}>{t("auth.two_fa_code")}</label>
          <div className={inputWrapCls}>
            <span className={iconCls}>
              <ShieldCheck className="size-5 text-indigo-400" />
            </span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
              placeholder={t("auth.two_fa_ph")}
              required
              className={`${inputCls} font-mono tracking-widest`}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-1 pb-1">
        <label className={`flex cursor-pointer items-center gap-2 text-[0.88rem] ${isDarkTheme ? "text-slate-300" : "text-[#64748b]"}`}>
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="size-4 rounded border-slate-400 accent-blue-600"
          />
          {t("auth.remember_me")}
        </label>
        <button
          type="button"
          onClick={() => messageApi.info(t("auth.forgot_password_info"))}
          className={`text-[0.88rem] ${accentLinkCls}`}
        >
          {t("auth.forgot_password")}
        </button>
      </div>

      {recaptchaEnabled && recaptchaSiteKey && (
        <div className="pb-1">
          <RecaptchaBox
            siteKey={recaptchaSiteKey}
            resetSignal={captchaReset}
            onChange={setRecaptchaToken}
          />
        </div>
      )}

      <button type="submit" disabled={loginLoading} className={primaryBtnCls}>
        <span>{loginLoading ? t("auth.signing_in") : t("auth.sign_in")}</span>
        <LogIn className="size-5" />
      </button>

      <div className="pt-3 text-center text-[0.92rem]">
        <span className={isDarkTheme ? "text-slate-400" : "text-[#64748b]"}>
          {t("auth.no_account")}{" "}
        </span>
        <button type="button" onClick={switchToRegister} className={accentLinkCls}>
          {t("auth.sign_up_now")}
        </button>
      </div>
    </form>
  ) : (
    <form onSubmit={handleRegisterSubmit} noValidate className="space-y-3.5">
      {regError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-500">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{regError}</span>
        </div>
      )}

      <div>
        <label className={labelCls}>{t("auth.full_name")}</label>
        <div className={inputWrapCls}>
          <span className={iconCls}>
            <User className="size-5" />
          </span>
          <input
            type="text"
            value={regName}
            onChange={(e) => setRegName(e.target.value)}
            placeholder={t("auth.full_name_ph")}
            required
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>{t("auth.username")}</label>
        <div className={inputWrapCls}>
          <span className={iconCls}>
            <UserCircle className="size-5" />
          </span>
          <input
            type="text"
            value={regUsername}
            onChange={(e) => setRegUsername(e.target.value)}
            placeholder={t("auth.username_ph")}
            required
            className={inputCls}
          />
        </div>
        <p className={hintCls}>{t("auth.username_hint")}</p>
      </div>

      <div>
        <label className={labelCls}>{t("auth.email")}</label>
        <div className={inputWrapCls}>
          <span className={iconCls}>
            <Mail className="size-5" />
          </span>
          <input
            type="email"
            value={regEmail}
            onChange={(e) => setRegEmail(e.target.value)}
            placeholder="example@gmail.com"
            required
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>{t("auth.phone")}</label>
        <div className={inputWrapCls}>
          <span className={iconCls}>
            <Phone className="size-5" />
          </span>
          <input
            type="text"
            value={regPhone}
            onChange={(e) => setRegPhone(e.target.value)}
            placeholder="+1 234 567 890"
            required
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>{t("auth.password")}</label>
        <div className={inputWrapCls}>
          <span className={iconCls}>
            <KeyRound className="size-5" />
          </span>
          <input
            type={showRegPass ? "text" : "password"}
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            placeholder={t("auth.password_create_ph")}
            required
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => setShowRegPass((v) => !v)}
            className={isDarkTheme ? "px-3.5 text-slate-400 hover:text-white" : "px-3.5 text-[#94a3b8] hover:text-[#475569]"}
            aria-label="Toggle password visibility"
          >
            {showRegPass ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
          </button>
        </div>
        <p className={hintCls}>{t("auth.password_hint")}</p>
      </div>

      {recaptchaEnabled && recaptchaSiteKey && (
        <div className="pt-1">
          <RecaptchaBox
            siteKey={recaptchaSiteKey}
            resetSignal={captchaReset}
            onChange={setRecaptchaToken}
          />
        </div>
      )}

      <button type="submit" disabled={regLoading} className={`mt-2 ${primaryBtnCls}`}>
        <span>{regLoading ? t("auth.creating_account") : t("auth.sign_up")}</span>
        <UserPlus className="size-5" />
      </button>

      <div className="pt-3 text-center text-[0.92rem]">
        <span className={isDarkTheme ? "text-slate-400" : "text-[#64748b]"}>
          {t("auth.have_account")}{" "}
        </span>
        <button type="button" onClick={switchToLogin} className={accentLinkCls}>
          {t("auth.sign_in_now")}
        </button>
      </div>
    </form>
  )

  // =========================================================================
  // TEMPLATE 2: DARK AURORA GLASS ("glass")
  // =========================================================================
  if (authTemplate === "glass") {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#07080f] px-4 py-10 text-white">
        {/* Aurora Ambient Glows */}
        <div className="pointer-events-none absolute -top-32 left-1/4 size-[480px] rounded-full bg-violet-600/25 blur-[130px]" />
        <div className="pointer-events-none absolute -bottom-32 right-1/4 size-[460px] rounded-full bg-indigo-500/20 blur-[130px]" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 size-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-[110px]" />

        <div className="relative z-10 w-full max-w-[440px]">
          <Link href="/" className="mb-6 flex items-center justify-center gap-2.5">
            {logoUrl ? (
              <img src={logoUrl} alt={siteTitle} className="h-10 max-w-[200px] object-contain" />
            ) : (
              <span className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2 text-[17px] font-extrabold tracking-wide text-white backdrop-blur-md">
                <Sparkles className="size-4 text-violet-400" />
                {siteTitle}
              </span>
            )}
          </Link>

          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:p-8">
            <div className="mb-6 text-center">
              <h1 className="text-[1.75rem] font-extrabold tracking-tight text-white">
                {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
              </h1>
              <p className="mt-1.5 text-[0.9rem] text-slate-400">
                {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
              </p>
            </div>
            {formContent}
          </div>

          <div className="mt-6 flex items-center justify-center gap-6 text-[12px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5 text-violet-400" /> 10,000+ {t("auth.members")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="size-3.5 text-amber-400" /> {t("auth.orders_count")}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // TEMPLATE 3: MINIMAL CLEAN SAAS ("minimal")
  // =========================================================================
  if (authTemplate === "minimal") {
    return (
      <div
        className="flex min-h-screen w-full items-center justify-center bg-[#f8fafc] px-4 py-10"
        style={{
          backgroundImage:
            "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-6 flex items-center justify-center">
            {logoUrl ? (
              <img src={logoUrl} alt={siteTitle} className="h-9 max-w-[190px] object-contain" />
            ) : (
              <span className="text-[22px] font-black tracking-tight text-slate-900">
                {siteTitle}
              </span>
            )}
          </Link>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-[0_12px_36px_rgba(15,23,42,0.06)] sm:p-8">
            {/* Segmented Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={switchToLogin}
                className={`rounded-lg py-2 text-[13px] font-bold transition ${
                  !isSignUp
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t("auth.sign_in")}
              </button>
              <button
                type="button"
                onClick={switchToRegister}
                className={`rounded-lg py-2 text-[13px] font-bold transition ${
                  isSignUp
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t("auth.sign_up")}
              </button>
            </div>

            <div className="mb-5">
              <h1 className="text-[1.4rem] font-extrabold tracking-tight text-slate-900">
                {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
              </h1>
              <p className="mt-1 text-[0.88rem] text-slate-500">
                {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
              </p>
            </div>

            {formContent}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // TEMPLATE 4: CYBER NEON SPLIT ("cyber")
  // =========================================================================
  if (authTemplate === "cyber") {
    return (
      <div className="flex min-h-screen w-full bg-[#060913] text-white">
        {/* Left Cyber Showcase */}
        <div
          className="relative hidden flex-[1.25] flex-col justify-between overflow-hidden border-r border-cyan-500/15 bg-[#070b18] p-10 lg:flex"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(6,182,212,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.06) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        >
          <div className="pointer-events-none absolute -top-24 -left-24 size-[420px] rounded-full bg-cyan-500/15 blur-[110px]" />
          <div className="pointer-events-none absolute -right-24 -bottom-24 size-[420px] rounded-full bg-blue-600/20 blur-[110px]" />

          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              {logoUrl ? (
                <img src={logoUrl} alt={siteTitle} className="h-9 max-w-[180px] object-contain" />
              ) : (
                <span className="inline-flex items-center gap-2 font-mono text-[18px] font-black tracking-wider text-cyan-400">
                  <Terminal className="size-5" />
                  {siteTitle}
                </span>
              )}
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
              <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
              SYSTEM ONLINE · 99.98%
            </span>
          </div>

          <div className="relative z-10 my-auto py-8">
            <div className="mb-5 overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-900/60 p-3 shadow-[0_0_50px_rgba(6,182,212,0.12)]">
              <img
                src="/assets/images/1234.png"
                alt="Cyber SMM Dashboard"
                className="mx-auto max-h-[380px] w-full object-contain"
              />
            </div>
            <h2 className="bg-gradient-to-r from-cyan-300 via-sky-200 to-blue-400 bg-clip-text text-[2rem] leading-tight font-black tracking-tight text-transparent">
              {isSignUp ? t("auth.hero_title_register") : t("auth.hero_title_login")}
            </h2>
            <p className="mt-2.5 max-w-[480px] text-[0.95rem] leading-relaxed text-slate-400">
              {isSignUp ? t("auth.hero_desc_register") : t("auth.hero_desc_login")}
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] px-4 py-3">
              <div className="font-mono text-[11px] text-cyan-300/80 uppercase">{t("auth.members")}</div>
              <div className="mt-0.5 font-mono text-[20px] font-black text-white">10,000+</div>
            </div>
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.05] px-4 py-3">
              <div className="font-mono text-[11px] text-blue-300/80 uppercase">{t("auth.completed")}</div>
              <div className="mt-0.5 font-mono text-[20px] font-black text-cyan-300">{t("auth.orders_count")}</div>
            </div>
          </div>
        </div>

        {/* Right Cyber Form */}
        <div className="relative flex flex-1 items-center justify-center px-5 py-10">
          <div className="w-full max-w-[410px] rounded-2xl border border-white/10 bg-[#0b1020]/90 p-7 shadow-2xl sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
            <div className="mb-7 text-center lg:text-left">
              <h1 className="text-[1.8rem] font-extrabold tracking-tight text-white">
                {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
              </h1>
              <p className="mt-1.5 text-[0.92rem] text-slate-400">
                {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
              </p>
            </div>
            {formContent}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // TEMPLATE 5: SOFT PASTEL MESH ("aurora")
  // =========================================================================
  if (authTemplate === "aurora") {
    return (
      <div
        className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-10"
        style={{
          background:
            "radial-gradient(at 15% 15%, #e0e7ff 0px, transparent 50%), radial-gradient(at 85% 20%, #fce7f3 0px, transparent 50%), radial-gradient(at 75% 85%, #cffafe 0px, transparent 50%), radial-gradient(at 15% 85%, #ede9fe 0px, transparent 50%), #f8fafc",
        }}
      >
        <div className="relative z-10 w-full max-w-[445px]">
          <Link href="/" className="mb-6 flex items-center justify-center">
            {logoUrl ? (
              <img src={logoUrl} alt={siteTitle} className="h-10 max-w-[200px] object-contain" />
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-[17px] font-extrabold text-slate-900 shadow-xs ring-1 ring-indigo-200/70 backdrop-blur-md">
                <Sparkles className="size-4 text-purple-600" />
                {siteTitle}
              </span>
            )}
          </Link>

          <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-[0_24px_60px_rgba(99,102,241,0.14)] backdrop-blur-xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            <div className="p-7 sm:p-8">
              <div className="mb-6 grid grid-cols-2 rounded-full bg-indigo-50/90 p-1">
                <button
                  type="button"
                  onClick={switchToLogin}
                  className={`rounded-full py-2 text-[13px] font-bold transition ${
                    !isSignUp
                      ? "bg-white text-purple-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {t("auth.sign_in")}
                </button>
                <button
                  type="button"
                  onClick={switchToRegister}
                  className={`rounded-full py-2 text-[13px] font-bold transition ${
                    isSignUp
                      ? "bg-white text-purple-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {t("auth.sign_up")}
                </button>
              </div>

              <div className="mb-5 text-center">
                <h1 className="text-[1.6rem] font-extrabold tracking-tight text-slate-900">
                  {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
                </h1>
                <p className="mt-1 text-[0.88rem] text-slate-500">
                  {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
                </p>
              </div>
              {formContent}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[12px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 shadow-2xs ring-1 ring-slate-200/70">
              <Users className="size-3.5 text-indigo-500" /> 10,000+ {t("auth.members")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 shadow-2xs ring-1 ring-slate-200/70">
              <Zap className="size-3.5 text-pink-500" /> {t("auth.orders_count")}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // TEMPLATE 6: EXECUTIVE BENTO ("executive")
  // =========================================================================
  if (authTemplate === "executive") {
    return (
      <div className="flex min-h-screen w-full bg-[#f1f5f9]">
        {/* Left Corporate Bento Panel */}
        <div className="relative hidden flex-[1.2] flex-col justify-between overflow-hidden bg-[#0B1120] p-10 text-white lg:flex">
          <div className="pointer-events-none absolute -top-28 -right-28 size-[420px] rounded-full bg-emerald-500/15 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-28 -left-28 size-[380px] rounded-full bg-teal-500/10 blur-[110px]" />

          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              {logoUrl ? (
                <img src={logoUrl} alt={siteTitle} className="h-9 max-w-[180px] object-contain" />
              ) : (
                <span className="text-[20px] font-extrabold tracking-tight text-white">
                  {siteTitle}
                </span>
              )}
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11.5px] font-semibold text-emerald-300">
              <ShieldCheck className="size-3.5" /> Enterprise SMM Platform
            </span>
          </div>

          <div className="relative z-10 my-auto max-w-[520px] py-8">
            <h2 className="text-[2.15rem] leading-tight font-extrabold tracking-tight text-white">
              {isSignUp ? t("auth.hero_title_register") : t("auth.hero_title_login")}
            </h2>
            <p className="mt-3 text-[0.96rem] leading-relaxed text-slate-400">
              {isSignUp ? t("auth.hero_desc_register") : t("auth.hero_desc_login")}
            </p>

            {/* 2x2 Bento Metrics */}
            <div className="mt-8 grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <TrendingUp className="size-4.5" />
                </div>
                <div className="mt-3 text-[22px] font-extrabold text-white">99.98%</div>
                <div className="text-[12px] text-slate-400">API Uptime &amp; Auto Sync</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                <div className="flex size-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
                  <Users className="size-4.5" />
                </div>
                <div className="mt-3 text-[22px] font-extrabold text-white">10,000+</div>
                <div className="text-[12px] text-slate-400">{t("auth.members")}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                <div className="flex size-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <Globe2 className="size-4.5" />
                </div>
                <div className="mt-3 text-[22px] font-extrabold text-white">25+</div>
                <div className="text-[12px] text-slate-400">Global Social Platforms</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Award className="size-4.5" />
                </div>
                <div className="mt-3 text-[22px] font-extrabold text-white">{t("auth.orders_count")}</div>
                <div className="text-[12px] text-slate-400">{t("auth.completed")}</div>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-[12px] text-slate-500">
            © {new Date().getFullYear()} {siteTitle}. Automated 24/7 Social Media Growth.
          </div>
        </div>

        {/* Right Crisp Form */}
        <div className="flex flex-1 items-center justify-center px-5 py-10">
          <div className="w-full max-w-[430px] rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_20px_50px_rgba(15,23,42,0.07)] sm:p-9">
            <div className="mb-6">
              <div className="mb-3 flex lg:hidden">
                {logoUrl ? (
                  <img src={logoUrl} alt={siteTitle} className="h-8 max-w-[160px] object-contain" />
                ) : (
                  <span className="text-[18px] font-extrabold text-slate-900">{siteTitle}</span>
                )}
              </div>
              <h1 className="text-[1.7rem] font-extrabold tracking-tight text-slate-900">
                {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
              </h1>
              <p className="mt-1 text-[0.9rem] text-slate-500">
                {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
              </p>
            </div>
            {formContent}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // TEMPLATE 7: SUNSET WARM ("sunset")
  // =========================================================================
  if (authTemplate === "sunset") {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFF7ED] via-[#FFF1F2] to-[#FEF2F2] px-4 py-10">
        <div className="pointer-events-none absolute -top-32 -left-20 size-[420px] rounded-full bg-orange-400/20 blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 -bottom-32 size-[440px] rounded-full bg-rose-400/20 blur-[110px]" />

        <div className="relative z-10 grid w-full max-w-[940px] overflow-hidden rounded-[28px] border border-orange-200/70 bg-white shadow-[0_28px_70px_rgba(244,63,94,0.13)] lg:grid-cols-12">
          {/* Left Warm Gradient Hero */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-500 via-rose-500 to-pink-600 p-9 text-white lg:col-span-5 lg:flex">
            <div className="pointer-events-none absolute -right-16 -bottom-16 size-56 rounded-full bg-yellow-300/25 blur-3xl" />

            <div>
              <Link href="/" className="inline-flex items-center gap-2">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={siteTitle}
                    className="h-11 max-w-[200px] object-contain drop-shadow-sm"
                  />
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-1.5 text-[16px] font-extrabold backdrop-blur-sm">
                    <Flame className="size-4 text-amber-200" />
                    {siteTitle}
                  </span>
                )}
              </Link>
            </div>

            <div className="my-auto py-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11.5px] font-bold backdrop-blur-sm">
                <Zap className="size-3.5 text-amber-200" /> Fast Delivery · 24/7 Auto
              </span>
              <h2 className="mt-4 text-[1.9rem] leading-tight font-extrabold">
                {isSignUp ? t("auth.hero_title_register") : t("auth.hero_title_login")}
              </h2>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-rose-100">
                {isSignUp ? t("auth.hero_desc_register") : t("auth.hero_desc_login")}
              </p>
            </div>

            <div className="space-y-2.5 rounded-2xl bg-black/15 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-rose-100">{t("auth.members")}</span>
                <span className="font-extrabold text-white">10,000+</span>
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-rose-100">{t("auth.completed")}</span>
                <span className="font-extrabold text-amber-200">{t("auth.orders_count")}</span>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="p-7 sm:p-10 lg:col-span-7">
            <div className="mb-6">
              <div className="mb-3 flex lg:hidden">
                {logoUrl ? (
                  <img src={logoUrl} alt={siteTitle} className="h-8 max-w-[160px] object-contain" />
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[18px] font-extrabold text-rose-600">
                    <Flame className="size-5" /> {siteTitle}
                  </span>
                )}
              </div>
              <h1 className="text-[1.7rem] font-extrabold tracking-tight text-slate-900">
                {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
              </h1>
              <p className="mt-1 text-[0.9rem] text-slate-500">
                {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
              </p>
            </div>
            {formContent}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // TEMPLATE 8: OBSIDIAN GOLD ("obsidian")
  // =========================================================================
  if (authTemplate === "obsidian") {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#09090B] px-4 py-10 text-white">
        <div className="pointer-events-none absolute -top-40 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-amber-500/12 blur-[140px]" />
        <div className="pointer-events-none absolute -bottom-32 right-1/4 size-[360px] rounded-full bg-yellow-600/10 blur-[120px]" />

        <div className="relative z-10 w-full max-w-[440px]">
          <Link href="/" className="mb-6 flex items-center justify-center">
            {logoUrl ? (
              <img src={logoUrl} alt={siteTitle} className="h-10 max-w-[200px] object-contain" />
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-2 text-[16px] font-extrabold tracking-widest text-amber-300 uppercase">
                <Crown className="size-4 text-amber-400" />
                {siteTitle}
              </span>
            )}
          </Link>

          <div className="rounded-3xl border border-amber-400/20 bg-zinc-950/90 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-8">
            <div className="mb-6 text-center">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                <Crown className="size-3" /> VIP Access
              </div>
              <h1 className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-[1.75rem] font-extrabold tracking-tight text-transparent">
                {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
              </h1>
              <p className="mt-1.5 text-[0.88rem] text-zinc-400">
                {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
              </p>
            </div>
            {formContent}
          </div>

          <div className="mt-6 flex items-center justify-center gap-6 text-[12px] text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-amber-400/80" /> Encrypted 256-bit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="size-3.5 text-amber-400/80" /> {t("auth.orders_count")}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // TEMPLATE 1: SPLIT MODERN ("default")
  // =========================================================================
  return (
    <div className="flex min-h-screen w-full bg-[#f1f5f9] lg:bg-white">
      {/* Left Visual Banner */}
      <div className="relative hidden flex-[1.4] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0F76F9] via-[#0B6EEF] to-[#0758CC] px-6 py-8 text-white lg:flex">
        <div className="pointer-events-none absolute -top-24 -left-24 size-[420px] rounded-full bg-white/10 blur-[80px]" />
        <div className="pointer-events-none absolute -right-24 -bottom-28 size-[460px] rounded-full bg-sky-300/15 blur-[90px]" />

        <div className="relative z-10 flex w-full max-w-[820px] flex-col items-center text-center">
          <div className="mb-4 flex items-center justify-center gap-2.5">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={siteTitle}
                className="h-10 max-w-[200px] object-contain drop-shadow-sm"
              />
            ) : (
              <span className="rounded-xl bg-white/15 px-4 py-1.5 text-[18px] font-extrabold tracking-wide text-white ring-1 ring-white/25 backdrop-blur-sm">
                {siteTitle}
              </span>
            )}
          </div>

          <div className="mb-5 w-full max-w-[780px]">
            <img
              src="/assets/images/1234.png"
              alt="Professional SMM Panel"
              className="mx-auto max-h-[540px] w-full object-contain drop-shadow-[0_24px_45px_rgba(3,40,115,0.35)]"
            />
          </div>

          <h2 className="mb-3 text-[2rem] leading-tight font-extrabold tracking-tight text-white">
            {isSignUp ? t("auth.hero_title_register") : t("auth.hero_title_login")}
          </h2>
          <p className="mb-7 max-w-[460px] text-[0.98rem] leading-relaxed text-blue-100">
            {isSignUp ? t("auth.hero_desc_register") : t("auth.hero_desc_login")}
          </p>

          <div className="grid w-full max-w-[460px] grid-cols-2 gap-4 text-left">
            <div className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                <Users className="size-5" />
              </div>
              <div>
                <div className="text-[12px] text-blue-100">{t("auth.members")}</div>
                <div className="text-[18px] font-extrabold text-white">10,000+</div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FDE047]">
                <Zap className="size-5" />
              </div>
              <div>
                <div className="text-[12px] text-blue-100">{t("auth.completed")}</div>
                <div className="text-[18px] font-extrabold text-white">{t("auth.orders_count")}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="relative z-10 flex flex-1 items-center justify-center overflow-y-auto px-5 py-8 lg:bg-white lg:p-10">
        <div className="w-full max-w-[400px] rounded-3xl bg-white px-7 py-9 shadow-[0_20px_50px_rgba(0,0,0,0.05)] lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-[1.85rem] font-extrabold tracking-[-0.5px] text-[#0f172a]">
              {isSignUp ? t("auth.sign_up") : t("auth.sign_in")}
            </h1>
            <p className="text-[0.95rem] text-[#64748b]">
              {isSignUp ? t("auth.sign_up_subtitle") : t("auth.sign_in_subtitle")}
            </p>
          </div>
          {formContent}
        </div>
      </div>
    </div>
  )
}
