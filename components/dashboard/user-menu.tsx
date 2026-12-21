"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTheme } from "@/components/theme-provider"
import {
  IdCard,
  CircleUser,
  Settings,
  MessageSquareCode,
  Globe,
  Moon,
  ChevronRight,
  Check,
  LogIn,
  Wallet,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import {
  formatVnd,
  type SessionUser,
  type SessionUserSummary,
} from "@/lib/types"
import { useCurrency } from "@/components/providers/currency-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import type { AppLocale } from "@/lib/i18n/dictionaries"
import { laravelApiFetch, setClientToken } from "@/lib/api-client"

interface LanguageOption {
  code: AppLocale
  label: string
  flag: React.ReactNode
}

function UsFlagIcon() {
  return (
    <svg className="size-4 shrink-0 rounded-full" viewBox="0 0 24 24">
      <clipPath id="us-flag-clip">
        <circle cx="12" cy="12" r="12" />
      </clipPath>
      <g clipPath="url(#us-flag-clip)">
        <rect width="24" height="24" fill="#ffffff" />
        <rect y="0" width="24" height="2.4" fill="#d80027" />
        <rect y="4.8" width="24" height="2.4" fill="#d80027" />
        <rect y="9.6" width="24" height="2.4" fill="#d80027" />
        <rect y="14.4" width="24" height="2.4" fill="#d80027" />
        <rect y="19.2" width="24" height="2.4" fill="#d80027" />
        <rect width="12" height="12" fill="#2e52b2" />
      </g>
    </svg>
  )
}

function VnFlagIcon() {
  return (
    <svg className="size-4 shrink-0 rounded-full" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="12" fill="#da251d" />
      <path
        d="M12 6.5l1.45 4.46h4.69l-3.8 2.76 1.45 4.46L12 15.42l-3.79 2.76 1.45-4.46-3.8-2.76h4.69L12 6.5z"
        fill="#ffde00"
      />
    </svg>
  )
}

function CountryFlagImg({ code, alt }: { code: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      alt={alt}
      className="size-4 shrink-0 rounded-full object-cover ring-1 ring-black/10"
    />
  )
}

const languages: LanguageOption[] = [
  { code: "en", label: "English", flag: <UsFlagIcon /> },
  { code: "vi", label: "Tiếng Việt", flag: <VnFlagIcon /> },
  { code: "zh", label: "中文 (简体)", flag: <CountryFlagImg code="cn" alt="Chinese" /> },
  { code: "th", label: "ภาษาไทย", flag: <CountryFlagImg code="th" alt="Thai" /> },
  { code: "hi", label: "हिन्दी", flag: <CountryFlagImg code="in" alt="Hindi" /> },
  { code: "ar", label: "العربية", flag: <CountryFlagImg code="sa" alt="Arabic" /> },
]

const accountSubItems = [
  { key: "user.profile_security" as const, href: "/profile" },
  { key: "user.add_funds" as const, href: "/recharge" },
  { key: "user.transactions" as const, href: "/transactions" },
  { key: "user.affiliate" as const, href: "/affiliate" },
  { key: "user.child_panel" as const, href: "/child-sites" },
]

function UserAvatar({
  name = "Cody Fisher",
  src,
  size = "md",
}: {
  name?: string
  src?: string | null
  size?: "sm" | "md"
}) {
  const avatarUrl =
    getUploadThumbnailUrl(
      src ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f172a&color=ffffff&bold=true&size=128`,
      size === "sm" ? 48 : 64,
      false
    ) || undefined

  return (
    <img
      src={avatarUrl}
      alt={name}
      width={size === "sm" ? 36 : 40}
      height={size === "sm" ? 36 : 40}
      loading="lazy"
      decoding="async"
      className={cn(
        "shrink-0 rounded-full border-2 border-emerald-500 object-cover shadow-xs",
        size === "sm" ? "size-9" : "size-10"
      )}
    />
  )
}

export function UserMenu({
  initialUser,
}: {
  initialUser?: SessionUserSummary | null
}) {
  const router = useRouter()
  useCurrency()
  const { locale, setLocale, t } = useI18n()
  const [open, setOpen] = React.useState(false)
  const [accountOpen, setAccountOpen] = React.useState(false)
  const [langOpen, setLangOpen] = React.useState(false)
  const selectedLang = React.useMemo(
    () => languages.find((l) => l.code === locale) || languages[0],
    [locale]
  )
  const [user, setUser] = React.useState<SessionUserSummary | null>(
    initialUser ?? null
  )
  const [userResolved, setUserResolved] = React.useState(
    initialUser !== undefined
  )
  const [defaultAvatar, setDefaultAvatar] = React.useState<string | null>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    laravelApiFetch("/auth/me")
      .then((r) => {
        if (!r.ok) throw new Error("Unable to load session")
        return r.json()
      })
      .then((d: { user?: SessionUser | null }) => setUser(d.user ?? null))
      .catch(() => {
        if (initialUser === undefined) setUser(null)
      })
      .finally(() => setUserResolved(true))

    const loadBranding = () => {
      laravelApiFetch("/settings/public", { cache: "no-store" })
        .then((r) => r.json())
        .then((d: { branding?: { avatar_user?: string | null } }) => {
          setDefaultAvatar(d.branding?.avatar_user || null)
        })
        .catch(() => {})
    }
    const handleProfileUpdated = (event: Event) => {
      const { name, avatar_url } = (
        event as CustomEvent<Pick<SessionUserSummary, "name" | "avatar_url">>
      ).detail
      setUser((current) =>
        current ? { ...current, name, avatar_url } : current
      )
    }

    loadBranding()
    window.addEventListener("app:branding-updated", loadBranding)
    window.addEventListener("app:user-profile-updated", handleProfileUpdated)
    return () => {
      window.removeEventListener("app:branding-updated", loadBranding)
      window.removeEventListener("app:user-profile-updated", handleProfileUpdated)
    }
  }, [initialUser])

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
        setAccountOpen(false)
        setLangOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        setAccountOpen(false)
        setLangOpen(false)
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleKeyDown)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  async function handleLogout() {
    await laravelApiFetch("/auth/logout", { method: "POST" }).catch(() => {})
    setClientToken(null)
    setUser(null)
    setOpen(false)
    router.push("/login")
    router.refresh()
  }

  const isDark = mounted && resolvedTheme === "dark"
  const displayName =
    user?.name ||
    (userResolved ? t("user.guest_name") : t("user.loading_account"))
  const displayEmail = user?.email || (userResolved ? t("user.sign_in_prompt") : " ")
  const roleLabel =
    user?.role === "admin"
      ? t("common.admin")
      : user?.role === "agency"
        ? t("common.agency")
        : user
          ? "Pro"
          : userResolved
            ? t("common.guest")
            : "..."
  const avatarName = user?.name || (userResolved ? "Guest" : "Loading")

  return (
    <div ref={containerRef} className="relative ml-1 flex items-center gap-2">
      {user && (
        <Link
          href="/recharge"
          className="hidden items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-700 sm:inline-flex dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400"
        >
          <Wallet className="size-3.5" />
          <span>{formatVnd(user.balance)}</span>
        </Link>
      )}

      {/* Avatar Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open user menu"
        className="rounded-full transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
      >
        <UserAvatar
          name={avatarName}
          src={user?.avatar_url || defaultAvatar}
          size="sm"
        />
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div
          role="menu"
          className="absolute top-12 right-0 z-50 w-[275px] rounded-xl border border-slate-200/90 bg-white shadow-lg ring-1 ring-black/[0.03] dark:border-white/10 dark:bg-[#1b1c22] dark:ring-white/[0.04]"
        >
          {/* User Info Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 dark:border-white/[0.08]">
            <div className="flex min-w-0 items-center gap-3">
              <UserAvatar
                name={avatarName}
                src={user?.avatar_url || defaultAvatar}
                size="md"
              />
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-semibold text-slate-900 dark:text-slate-100">
                  {displayName}
                </div>
                <div className="truncate text-[12px] text-slate-500 dark:text-slate-400">
                  {displayEmail}
                </div>
              </div>
            </div>

            <span className="shrink-0 rounded-md border border-blue-200/80 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-400">
              {roleLabel}
            </span>
          </div>

          {/* Menu Items */}
          <div className="space-y-0.5 p-2 text-[13px] font-medium text-slate-700 dark:text-slate-200">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-100/80 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <IdCard className="size-4 text-slate-400" />
              <span>{t("user.my_profile")}</span>
            </Link>

            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-100/80 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <CircleUser className="size-4 text-slate-400" />
              <span>{t("user.my_orders")}</span>
            </Link>

            {/* My Account with nested submenu */}
            <div className="relative">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountOpen((prev) => !prev)
                  setLangOpen(false)
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-100/80 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-white",
                  accountOpen &&
                    "bg-slate-100/90 text-slate-900 dark:bg-white/[0.08] dark:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Settings className="size-4 text-slate-400" />
                  <span>{t("user.account")}</span>
                </span>
                <ChevronRight
                  className={cn(
                    "size-4 text-slate-400 transition-transform",
                    accountOpen && "rotate-90"
                  )}
                />
              </button>

              {accountOpen && (
                <div className="mt-1 ml-6 space-y-0.5 border-l border-slate-200 pl-3 text-[12.5px] font-normal text-slate-600 dark:border-white/10 dark:text-slate-400">
                  {accountSubItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block w-full rounded-md px-2 py-1.5 text-left transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    >
                      {t(item.key)}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/tickets"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-100/80 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <MessageSquareCode className="size-4 text-slate-400" />
              <span>{t("user.support_tickets")}</span>
            </Link>

            {/* Language Selector */}
            <div className="relative">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setLangOpen((prev) => !prev)
                  setAccountOpen(false)
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-100/80 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <Globe className="size-4 text-slate-400" />
                  <span>{t("user.language")}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[12px] font-medium text-slate-700 shadow-2xs dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                  <span>{selectedLang.label}</span>
                  {selectedLang.flag}
                </span>
              </button>

              {langOpen && (
                <div className="mt-1 space-y-0.5 rounded-lg border border-slate-100 bg-slate-50/80 p-1 dark:border-white/[0.08] dark:bg-white/[0.04]">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLocale(lang.code)
                        setLangOpen(false)
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[12.5px] text-slate-700 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                    >
                      <span className="flex items-center gap-2">
                        {lang.flag}
                        <span>{lang.label}</span>
                      </span>
                      {selectedLang.code === lang.code && (
                        <Check className="size-3.5 text-blue-600 dark:text-blue-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer: Dark Mode Toggle & Log out / Log in */}
          <div className="space-y-3 border-t border-slate-100 px-4 py-3.5 dark:border-white/[0.08]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-[13px] font-medium text-slate-700 dark:text-slate-200">
                <Moon className="size-4 text-slate-400" />
                <span>{t("user.dark_mode")}</span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label="Toggle dark mode"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                  isDark ? "bg-blue-600" : "bg-slate-200 dark:bg-white/15"
                )}
              >
                <span
                  className={cn(
                    "inline-block size-3.5 transform rounded-full bg-white shadow-xs transition-transform",
                    isDark ? "translate-x-[18px]" : "translate-x-[3px]"
                  )}
                />
              </button>
            </div>

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 text-center text-[13px] font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
              >
                {t("user.sign_out")}
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <LogIn className="size-4" />
                <span>{t("user.sign_in")}</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
