"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button, Modal } from "antd"
import { AlertTriangle, Bell, ShieldCheck, Wrench } from "lucide-react"
import { Sidebar, type SidebarServiceCatalog } from "./sidebar"
import { Header } from "./header"
import { SupportWidget } from "./support-widget"
import { SiteFooter } from "@/components/site-footer"
import { useCurrency } from "@/components/providers/currency-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import { laravelApiFetch, peekLaravelApiCache } from "@/lib/api-client"
import { sanitizeHtml } from "@/lib/sanitize-html"
import type { SessionUserSummary } from "@/lib/types"

export function AppLayout({
  children,
  initialUser,
}: {
  children: React.ReactNode
  initialUser?: SessionUserSummary | null
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const { activeCurrency } = useCurrency()
  const { t } = useI18n()
  const pathname = usePathname()
  const normalizedPathname = pathname.replace(/\/+$/, "")
  const hasCustomNoticeModal =
    normalizedPathname === "/new" || /^\/service\/[^/]+$/.test(normalizedPathname)

  const [maintenanceMode, setMaintenanceMode] = React.useState(false)
  const [isAdmin, setIsAdmin] = React.useState(initialUser?.role === "admin")
  const [siteName, setSiteName] = React.useState("SMMV5")
  const [supportTelegram, setSupportTelegram] = React.useState<string | null>(null)
  const [supportZalo, setSupportZalo] = React.useState<string | null>(null)
  const [supportPopupEnabled, setSupportPopupEnabled] = React.useState(true)
  const [mobileFooterEnabled, setMobileFooterEnabled] = React.useState(true)
  const [modalNotification, setModalNotification] = React.useState("")
  const [notificationModalOpen, setNotificationModalOpen] = React.useState(false)
  const initialServiceCatalog = React.useMemo(
    () => peekLaravelApiCache<Partial<SidebarServiceCatalog>>("/services"),
    []
  )
  const [serviceCatalog, setServiceCatalog] = React.useState<SidebarServiceCatalog>(() => ({
    platforms: initialServiceCatalog?.platforms || [],
    services: initialServiceCatalog?.services || [],
    userRole: initialServiceCatalog?.userRole || null,
  }))
  const [serviceCatalogError, setServiceCatalogError] = React.useState(false)
  const [serviceCatalogRetry, setServiceCatalogRetry] = React.useState(0)

  const retryServiceCatalog = React.useCallback(() => {
    setServiceCatalogError(false)
    setServiceCatalogRetry((attempt) => attempt + 1)
  }, [])

  function dismissNotificationModal() {
    setNotificationModalOpen(false)
    window.sessionStorage.setItem("client:modal-notification", modalNotification)
  }

  React.useEffect(() => {
    let cancelled = false
    Promise.all([
      laravelApiFetch("/settings/public")
        .then((r) => r.json())
        .catch(() => ({})),
      laravelApiFetch("/auth/me")
        .then((r) => r.json())
        .catch(() => ({})),
    ]).then(([pub, me]) => {
      if (cancelled) return
      const sec = (pub as { security?: { maintenance_mode?: boolean } })?.security
      const contact = (pub as {
        contact?: { site_name?: string; support_telegram?: string; support_zalo?: string }
      })?.contact
      const features = (pub as {
        features?: { support_popup_enabled?: boolean; mobile_footer_enabled?: boolean }
      })?.features
      const notifications = (pub as {
        notifications?: {
          alert?: { enabled?: boolean; content?: string }
          modal?: { enabled?: boolean; content?: string }
        }
      })?.notifications
      const role = (me as { user?: { role?: string } | null })?.user?.role

      setMaintenanceMode(Boolean(sec?.maintenance_mode))
      setIsAdmin(role === "admin")
      if (contact?.site_name) setSiteName(contact.site_name)
      setSupportTelegram(contact?.support_telegram || null)
      setSupportZalo(contact?.support_zalo || null)
      setSupportPopupEnabled(features?.support_popup_enabled ?? true)
      setMobileFooterEnabled(features?.mobile_footer_enabled ?? true)

      const modalContent = notifications?.modal?.enabled
        ? String(notifications.modal.content || "").trim()
        : ""
      setModalNotification(modalContent)
      if (modalContent && !hasCustomNoticeModal) {
        const seenContent = window.sessionStorage.getItem("client:modal-notification")
        if (seenContent !== modalContent) setNotificationModalOpen(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [hasCustomNoticeModal])

  React.useEffect(() => {
    let cancelled = false
    const cached = peekLaravelApiCache<Partial<SidebarServiceCatalog>>("/services", true)
    if (cached?.platforms?.length) {
      setServiceCatalog({
        platforms: cached.platforms || [],
        services: cached.services || [],
        userRole: cached.userRole || null,
      })
      setServiceCatalogError(false)
      if (serviceCatalogRetry === 0) {
        return
      }
    }

    laravelApiFetch("/services")
      .then(async (r) => {
        if (!r.ok) throw new Error(`Service catalog request failed: ${r.status}`)
        return (await r.json()) as Partial<SidebarServiceCatalog>
      })
      .then((data: Partial<SidebarServiceCatalog>) => {
        if (cancelled) return
        setServiceCatalog({
          platforms: data.platforms || [],
          services: data.services || [],
          userRole: data.userRole || null,
        })
        setServiceCatalogError(false)
      })
      .catch(() => {
        if (!cancelled) setServiceCatalogError(true)
      })

    return () => {
      cancelled = true
    }
  }, [serviceCatalogRetry])

  // Block non-admin visitors when Maintenance Mode is enabled in /admin/settings
  if (maintenanceMode && !isAdmin) {
    const tgHref = supportTelegram
      ? supportTelegram.startsWith("http")
        ? supportTelegram
        : `https://t.me/${supportTelegram.replace(/^@/, "")}`
      : null
    const zaloHref = supportZalo
      ? supportZalo.startsWith("http")
        ? supportZalo
        : `https://zalo.me/${supportZalo.replace(/\s+/g, "")}`
      : null

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fcfcfc] px-4 py-12 text-slate-900 dark:bg-[#0f1014] dark:text-slate-100">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-lg dark:border-white/10 dark:bg-[#15171c]">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400">
            <Wrench className="size-8" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11.5px] font-bold tracking-wide text-amber-700 uppercase dark:bg-amber-500/15 dark:text-amber-300">
            <AlertTriangle className="size-3.5" />
            Đang bảo trì hệ thống
          </span>
          <h1 className="mt-3 text-[22px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            {siteName} đang nâng cấp định kỳ
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            Hệ thống tạm ngừng truy cập trong ít phút để nâng cấp tốc độ và bảo mật. Dữ liệu và số dư tài khoản của bạn hoàn toàn an toàn. Vui lòng quay lại sau!
          </p>

          {(tgHref || zaloHref) && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {tgHref && (
                <a
                  href={tgHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#229ED9] px-4 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Liên hệ Telegram
                </a>
              )}
              {zaloHref && (
                <a
                  href={zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0068FF] px-4 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Liên hệ Zalo
                </a>
              )}
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-white/[0.08]">
            <Link
              href="/login?next=/admin/settings"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              <ShieldCheck className="size-4" />
              <span>Đăng nhập Quản trị viên</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#fcfcfc] text-slate-900 transition-colors dark:bg-[#0f1014] dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        serviceCatalog={serviceCatalog}
        serviceCatalogError={serviceCatalogError}
        onRetryServiceCatalog={retryServiceCatalog}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {maintenanceMode && isAdmin && (
          <div className="flex flex-wrap items-center justify-center gap-2 bg-amber-500 px-4 py-1.5 text-[12.5px] font-semibold text-white">
            <AlertTriangle className="size-4 shrink-0" />
            <span>Hệ thống đang bật Chế độ Bảo trì — Chỉ Quản trị viên có thể truy cập.</span>
            <Link
              href="/admin/system-settings#tab-security"
              className="rounded-md bg-white/20 px-2.5 py-0.5 text-[12px] font-bold underline-offset-2 hover:bg-white/30"
            >
              Tắt bảo trì
            </Link>
          </div>
        )}


        <Header
          initialUser={initialUser}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main
          key={activeCurrency.code}
          className="mx-auto w-full max-w-[1600px] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-7 lg:px-8"
        >
          {children}
        </main>
        <SiteFooter
          maxWidthClass="max-w-[1600px]"
          mobileEnabled={mobileFooterEnabled}
        />
      </div>

      {supportPopupEnabled && <SupportWidget />}

      <Modal
        open={notificationModalOpen && !hasCustomNoticeModal}
        onCancel={dismissNotificationModal}
        centered
        width={520}
        title={
          <div className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white">
            <Bell className="size-4 text-blue-600 dark:text-blue-400" />
            <span>{t("header.notice_from", { siteName })}</span>
          </div>
        }
        footer={
          <Button type="primary" onClick={dismissNotificationModal}>
            {t("common.got_it")}
          </Button>
        }
      >
        <div
          className="prose prose-sm max-h-[55vh] max-w-none overflow-y-auto py-2 text-[14px] leading-relaxed text-slate-700 prose-headings:text-slate-900 prose-a:text-blue-600 dark:prose-invert dark:text-slate-200 dark:prose-headings:text-white"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(modalNotification) }}
        />
      </Modal>
    </div>
  )
}
