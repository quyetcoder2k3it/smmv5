"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  Grid as LayoutGrid,
  CirclePlus as PlusCircle,
  ClipboardList,
  Filter as ListFilter,
  Wallet,
  History,
  Box as Package,
  BagShopping as ShoppingBag,
  RefreshAnticlockwise as RotateCcw,
  Bell,
  ShareRight as Share2,
  LifeRing as LifeBuoy,
  Gift,
  BookOpen,
  Globe,
  CircleUser as UserCircle,
  ShieldCheck,
  Code2,
  Crown,
  FileCheck as FileCheck2,
  Wrench,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Xmark as X,
} from "defeat-icons-react"
import { cn } from "@/lib/utils"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { useBranding } from "@/components/providers/branding-provider"
import { useI18n } from "@/components/providers/i18n-provider"

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  serviceCatalog: SidebarServiceCatalog
  serviceCatalogError: boolean
  onRetryServiceCatalog: () => void
}

interface PlatformItem {
  id: number
  name: string
  slug: string
  icon?: string
}

interface ServiceItem {
  id: number
  platform_id: number
  name: string
  slug: string
}

export interface SidebarServiceCatalog {
  platforms: PlatformItem[]
  services: ServiceItem[]
  userRole: string | null
}

const financeNavItems = [
  { label: "New Order", vi: "Tạo đơn hàng mới", href: "/new", icon: PlusCircle },
  { label: "Order History", vi: "Lịch sử đơn hàng", href: "/orders", icon: ClipboardList },
  { label: "Bulk Orders", vi: "Đặt đơn hàng loạt", href: "/orders/bulk", icon: ListFilter },
  { label: "Refill History", vi: "Lịch sử bảo hành", href: "/refills", icon: RotateCcw },
  { label: "Digital Products", vi: "Sản phẩm số", href: "/products", icon: Package },
  { label: "Product Orders", vi: "Đơn mua sản phẩm", href: "/products/orders", icon: ShoppingBag },
  { label: "Add Funds", vi: "Nạp tiền", href: "/recharge", icon: Wallet },
  { label: "Transactions", vi: "Biến động số dư", href: "/transactions", icon: History },
]

const appsNavItems = [
  { label: "Free Tools", vi: "Công cụ miễn phí", href: "/tools", icon: Wrench, badge: "Free" },
  { label: "Service Updates", vi: "Cập nhật dịch vụ", href: "/service-update", icon: Bell },
  { label: "Affiliate", vi: "Tiếp thị liên kết", href: "/affiliate", icon: Share2 },
  { label: "Support Tickets", vi: "Hỗ trợ Ticket", href: "/tickets", icon: LifeBuoy },
  { label: "Child Panel", vi: "Tạo website con", href: "/create-website", icon: Globe },
  { label: "API Docs", vi: "Tài liệu API", href: "/docs-api-v2", icon: Code2 },
  { label: "Tiers & Pricing", vi: "Cấp bậc & bảng giá", href: "/upgrade", icon: Crown },
  { label: "Terms of Service", vi: "Điều khoản dịch vụ", href: "/rule", icon: FileCheck2 },
  { label: "Profile", vi: "Hồ sơ cá nhân", href: "/profile", icon: UserCircle },
  { label: "Admin Panel", vi: "Quản trị Admin", href: "/admin", icon: ShieldCheck, badge: "Admin", adminOnly: true },
]

function SidebarInner({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  serviceCatalog,
  serviceCatalogError,
  onRetryServiceCatalog,
}: SidebarProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const pathParts = pathname.split("/").filter(Boolean)
  const activePlatformSlug =
    pathParts[0] === "service" && pathParts[1]
      ? pathParts[1]
      : searchParams.get("platform")
  const activeServiceSlug =
    pathParts[0] === "service" && pathParts[2]
      ? pathParts[2]
      : searchParams.get("service")

  const { platforms, services, userRole } = serviceCatalog
  const [openPlatformIds, setOpenPlatformIds] = React.useState<number[]>([])
  const {
    logo: brandLogo,
    favicon: brandFavicon,
    siteName,
    hasProducts,
    childPanelEnabled,
  } = useBranding()
  const { t, pick } = useI18n()

  function togglePlatform(id: number) {
    setOpenPlatformIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0d0e12] text-[#9a9cae] select-none">
      {/* Brand Logo */}
      <div className="flex h-[86px] shrink-0 items-center justify-between px-2.5">
        <Link
          href="/home"
          onClick={onCloseMobile}
          className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden"
        >
          {collapsed ? (
            brandFavicon || brandLogo ? (
              <img
                src={getUploadThumbnailUrl(
                  brandFavicon || brandLogo,
                  brandFavicon ? 48 : 128
                ) || ""}
                alt={siteName}
                className="size-9 shrink-0 rounded object-contain"
              />
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0"
              >
                <path
                  d="M3 22L8.5 6H12.5L14 13.5L15.5 6H19.5L25 22H20.8L17.5 11.8L15.6 22H12.4L10.5 11.8L7.2 22H3Z"
                  fill="#F8285A"
                />
              </svg>
            )
          ) : brandLogo ? (
            <img
              src={getUploadThumbnailUrl(brandLogo, 360, false)}
              alt={siteName}
              className="h-[68px] w-full max-w-[244px] object-contain object-left"
            />
          ) : (
            <span className="truncate text-[18px] font-extrabold tracking-tight text-white">
              {siteName}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1 text-[#9a9cae] hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-scroll flex-1 space-y-5 overflow-y-auto px-3 py-3 text-[13px]">
        {/* Dashboard */}
        <div>
          <Link
            href="/home"
            onClick={onCloseMobile}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium transition-colors",
              pathname === "/home" || pathname === "/"
                ? "bg-white/[0.08] text-white"
                : "text-[#c4c6d4] hover:bg-white/[0.04] hover:text-white"
            )}
          >
            <LayoutGrid className="size-4 shrink-0 text-[#7d8299]" />
            {!collapsed && <span>{t("nav.dashboard")}</span>}
          </Link>
        </div>

        

        {/* ORDERS & BILLING */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-[#787c99] uppercase">
              {t("nav.section_orders")}
            </div>
          )}

          {financeNavItems
            .filter((item) => {
              if (item.href === "/products" || item.href === "/products/orders") {
                return hasProducts
              }
              return true
            })
            .map((item) => {
            const Icon = item.icon
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium transition-colors",
                  active
                    ? "bg-white/[0.08] text-white"
                    : "text-[#c4c6d4] hover:bg-white/[0.04] hover:text-white"
                )}
              >
                <Icon className="size-[18px] shrink-0 text-[#7d8299]" />
                {!collapsed && <span>{pick(item.label, item.vi)}</span>}
              </Link>
            )
          })}
        </div>

        
    
        {/* TOOLS & MANAGEMENT */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-[#787c99] uppercase">
              {t("nav.section_tools")}
            </div>
          )}

          {appsNavItems
            .filter((item) => {
              if ("adminOnly" in item && item.adminOnly && userRole !== "admin") {
                return false
              }
              if (item.href === "/create-website" && !childPanelEnabled) {
                return false
              }
              return true
            })
            .map((item) => {
            const Icon = item.icon
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-2 font-medium transition-colors",
                  active
                    ? "bg-white/[0.08] text-white"
                    : "text-[#c4c6d4] hover:bg-white/[0.04] hover:text-white"
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="size-[18px] shrink-0 text-[#7d8299]" />
                  {!collapsed && <span className="truncate">{pick(item.label, item.vi)}</span>}
                </span>
                {!collapsed && item.badge && (
                  <span className="shrink-0 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-400">
                    {pick(item.badge, item.badge === "Free" ? "Miễn phí" : item.badge)}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )

  return (
    <>
      <aside
        className={cn(
          "relative hidden shrink-0 transition-all duration-200 lg:block dark:border-r dark:border-white/[0.08]",
          collapsed ? "w-[72px]" : "w-[260px]"
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="fixed top-4 z-30 hidden size-7 -translate-x-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:text-slate-800 lg:flex dark:border-white/10 dark:bg-[#1b1c22] dark:text-slate-300 dark:hover:text-white"
          style={{ left: collapsed ? 72 : 260 }}
        >
          {collapsed ? (
            <ArrowRight className="size-3.5" />
          ) : (
            <ArrowLeft className="size-3.5" />
          )}
        </button>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[260px] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}

export function Sidebar(props: SidebarProps) {
  return (
    <React.Suspense fallback={<aside className="hidden w-[260px] shrink-0 bg-[#0d0e12] lg:block" />}>
      <SidebarInner {...props} />
    </React.Suspense>
  )
}
