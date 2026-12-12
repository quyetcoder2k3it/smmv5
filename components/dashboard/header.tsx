"use client"

import { laravelApiFetch } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import { Drawer, Popover } from "antd"
import { Bell, Menu } from "lucide-react"
import { formatDateTime, type SessionUserSummary } from "@/lib/types"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { LocaleCurrencySwitcher } from "./locale-currency-switcher"
import { UserMenu } from "./user-menu"

interface HeaderProps {
  onOpenMobileMenu: () => void
  initialUser?: SessionUserSummary | null
}

interface NotificationItem {
  id: number
  title: string
  content: string
  created_at: string
}

export function Header({ onOpenMobileMenu, initialUser }: HeaderProps) {
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([])
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)")
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  React.useEffect(() => {
    laravelApiFetch("/dashboard")
      .then((r) => r.json())
      .then((d: { notifications?: NotificationItem[] }) => {
        setNotifications(d.notifications || [])
      })
      .catch(() => {})
  }, [])

  const notificationContent = (
    <div className={isMobile ? "w-full" : "w-[340px] max-w-[calc(100vw-36px)]"}>
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-white/[0.08]">
        <span className="text-[13.5px] font-bold text-slate-900 dark:text-slate-100">
          Thông báo hệ thống
        </span>
        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          {notifications.length} mới
        </span>
      </div>
      <div className="mt-2 max-h-[300px] divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
        {notifications.length > 0 ? (
          notifications.slice(0, 5).map((n) => (
            <div key={n.id} className="py-2.5 first:pt-1 last:pb-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[12.5px] font-semibold text-slate-800 dark:text-slate-100">
                  {n.title || "Quản trị viên"}
                </span>
                <span className="shrink-0 text-[10.5px] text-slate-400">
                  {n.created_at ? formatDateTime(n.created_at) : ""}
                </span>
              </div>
              <div
                className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(n.content) }}
              />
            </div>
          ))
        ) : (
          <div className="py-6 text-center text-[12.5px] text-slate-400">
            Chưa có thông báo mới nào.
          </div>
        )}
      </div>
      <div className="mt-2 border-t border-slate-100 pt-2 text-center dark:border-white/[0.08]">
        <Link
          href="/home"
          onClick={() => setNotifOpen(false)}
          className="text-[12px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Xem tất cả tại Trang chủ →
        </Link>
      </div>
    </div>
  )

  const bellButton = (
    <button
      type="button"
      onClick={isMobile ? () => setNotifOpen(true) : undefined}
      aria-label="Thông báo hệ thống"
      className="relative inline-flex size-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#15171c] dark:text-slate-400 dark:hover:bg-[#1b1c22] dark:hover:text-white"
    >
      <Bell className="size-4" />
      {notifications.length > 0 && (
        <span className="absolute top-2 right-2 size-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#15171c]" />
      )}
    </button>
  )

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-3 backdrop-blur-md transition-colors sm:px-6 dark:border-white/[0.08] dark:bg-[#0f1014]/90">
      {/* Left: Mobile Menu Toggle only */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden dark:border-white/10 dark:bg-[#15171c] dark:text-slate-300 dark:hover:bg-[#1b1c22]"
          aria-label="Mở menu điều hướng"
        >
          <Menu className="size-4" />
        </button>
      </div>

      {/* Right: Language/Currency Switcher + Notification Bell + UserMenu */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <LocaleCurrencySwitcher />

        {isMobile ? (
          <>
            {bellButton}
            <Drawer
              placement="bottom"
              open={notifOpen}
              onClose={() => setNotifOpen(false)}
              closable={false}
              styles={{
                wrapper: { height: "auto", maxHeight: "75vh" },
                body: { padding: "12px 16px 20px" },
                section: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
              }}
            >
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-white/15" />
              {notificationContent}
            </Drawer>
          </>
        ) : (
          <Popover
            content={notificationContent}
            trigger="click"
            placement="bottomRight"
            open={notifOpen}
            onOpenChange={setNotifOpen}
          >
            {bellButton}
          </Popover>
        )}

        <UserMenu initialUser={initialUser} />
      </div>
    </header>
  )
}
