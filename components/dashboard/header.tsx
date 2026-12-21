"use client"

import * as React from "react"
import { Menu, Moon, Sun } from "lucide-react"
import type { SessionUserSummary } from "@/lib/types"
import { useI18n } from "@/components/providers/i18n-provider"
import { useTheme } from "@/components/theme-provider"
import { LocaleCurrencySwitcher } from "./locale-currency-switcher"
import { UserMenu } from "./user-menu"

interface HeaderProps {
  onOpenMobileMenu: () => void
  initialUser?: SessionUserSummary | null
}

export function Header({ onOpenMobileMenu, initialUser }: HeaderProps) {
  const { t, pick } = useI18n()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-3 backdrop-blur-md transition-colors sm:px-6 dark:border-white/[0.08] dark:bg-[#0f1014]/90">
      <div className="flex items-center">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden dark:border-white/10 dark:bg-[#15171c] dark:text-slate-300 dark:hover:bg-[#1b1c22]"
          aria-label={t("header.open_menu")}
        >
          <Menu className="size-4" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <LocaleCurrencySwitcher />

        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          title={
            isDark
              ? pick("Switch to Light Mode", "Chuyển sang chế độ sáng")
              : pick("Switch to Dark Mode", "Chuyển sang chế độ tối")
          }
          aria-label={
            isDark
              ? pick("Switch to Light Mode", "Chuyển sang chế độ sáng")
              : pick("Switch to Dark Mode", "Chuyển sang chế độ tối")
          }
          className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#15171c] dark:text-amber-400 dark:hover:bg-[#1b1c22] dark:hover:text-amber-300"
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>

        <UserMenu initialUser={initialUser} />
      </div>
    </header>
  )
}
