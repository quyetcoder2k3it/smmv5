"use client"

import { laravelApiFetch } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  LayoutGrid,
  PlusCircle,
  ClipboardList,
  Wallet,
  History,
  Package,
  ShoppingBag,
  RotateCcw,
  Bell,
  Share2,
  LifeBuoy,
  Gift,
  BookOpen,
  Globe,
  UserCircle,
  ShieldCheck,
  Code2,
  Crown,
  FileCheck2,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"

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
  { label: "Tạo đơn hàng mới", href: "/new", icon: PlusCircle },
  { label: "Lịch sử đơn hàng", href: "/orders", icon: ClipboardList },
  { label: "Lịch sử bảo hành", href: "/refills", icon: RotateCcw },
  { label: "Sản phẩm số", href: "/products", icon: Package },
  { label: "Đơn mua sản phẩm", href: "/products/orders", icon: ShoppingBag },
  { label: "Nạp tiền", href: "/recharge", icon: Wallet },
  { label: "Biến động số dư", href: "/transactions", icon: History },
]

const appsNavItems = [
  { label: "Cập nhật dịch vụ", href: "/service-update", icon: Bell },
  { label: "Tiếp thị liên kết", href: "/affiliate", icon: Share2 },
  { label: "Hỗ trợ Ticket", href: "/tickets", icon: LifeBuoy },
  { label: "Tin tức & Hướng dẫn", href: "/blog", icon: BookOpen },
  { label: "Tạo website con", href: "/create-website", icon: Globe },
  { label: "Tài liệu API", href: "/docs-api-v2", icon: Code2 },
  { label: "Cấp bậc & bảng giá", href: "/upgrade", icon: Crown },
  { label: "Điều khoản dịch vụ", href: "/rule", icon: FileCheck2 },
  { label: "Hồ sơ cá nhân", href: "/profile", icon: UserCircle },
  { label: "Quản trị Admin", href: "/admin", icon: ShieldCheck, badge: "Admin", adminOnly: true },
]

function PlatformMiniIcon({ slug, icon }: { slug: string; icon?: string }) {
  if (icon && (icon.startsWith("/") || icon.startsWith("http"))) {
    return (
      <img
        src={getUploadThumbnailUrl(icon, 32, false)}
        alt={slug}
        width={20}
        height={20}
        loading="lazy"
        decoding="async"
        className="size-5 shrink-0 rounded-md object-contain"
      />
    )
  }
  if (slug === "facebook") {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#38bdf8] to-[#1877F2] text-white shadow-xs">
        <svg className="size-3.5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
      </span>
    )
  }
  if (slug === "tiktok") {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-black text-white ring-1 ring-white/15">
        <svg className="size-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      </span>
    )
  }
  if (slug === "instagram") {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white">
        <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect width="18" height="18" x="3" y="3" rx="5" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      </span>
    )
  }
  if (slug === "youtube") {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-[#FF0000] text-white">
        <svg className="size-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418c-.86.23-1.538.908-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814c.23.86.908 1.538 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.505 2.505 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" />
        </svg>
      </span>
    )
  }
  return (
    <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
      <Globe className="size-3" />
    </span>
  )
}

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
  const [brandLogo, setBrandLogo] = React.useState<string | null>(null)
  const [brandFavicon, setBrandFavicon] = React.useState<string | null>(null)
  const [siteName, setSiteName] = React.useState<string>("SMMNEW.TOP")
  const [hasProducts, setHasProducts] = React.useState<boolean>(false)
  const [childPanelEnabled, setChildPanelEnabled] = React.useState<boolean>(false)

  React.useEffect(() => {
    const loadBranding = () => {
      laravelApiFetch("/settings/public", { cache: "no-store" })
        .then((r) => r.json())
        .then(
          (d: {
            branding?: {
              site_name?: string
              logo?: string | null
              logo_dark?: string | null
              favicon?: string | null
            }
            features?: {
              has_products?: boolean
              child_panel_enabled?: boolean
            }
          }) => {
            if (d.branding?.site_name) setSiteName(d.branding.site_name)
            setBrandLogo(d.branding?.logo_dark || d.branding?.logo || null)
            setBrandFavicon(d.branding?.favicon || null)
            setHasProducts(Boolean(d.features?.has_products))
            setChildPanelEnabled(Boolean(d.features?.child_panel_enabled))
          }
        )
        .catch(() => {})
    }
    loadBranding()
    window.addEventListener("app:branding-updated", loadBranding)
    return () => window.removeEventListener("app:branding-updated", loadBranding)
  }, [])

  function togglePlatform(id: number) {
    setOpenPlatformIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0d0e12] text-[#9a9cae] select-none">
      {/* Brand Logo */}
      <div className="flex h-[76px] shrink-0 items-center justify-between px-3.5">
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
              src={getUploadThumbnailUrl(brandLogo, 256, false)}
              alt={siteName}
              className="h-14 w-full max-w-[230px] object-contain object-left"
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
            {!collapsed && <span>Dashboard</span>}
          </Link>
        </div>

        

        {/* TÀI CHÍNH & ĐƠN HÀNG */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-[#787c99] uppercase">
              ĐƠN HÀNG &amp; NẠP TIỀN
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
                <Icon className="size-4 shrink-0 text-[#7d8299]" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </div>

        {/* DỊCH VỤ MẠNG XÃ HỘI (Exact accordion style from screenshot) */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-[#787c99] uppercase">
             Dịch Vụ
            </div>
          )}

          {!collapsed && serviceCatalogError && platforms.length === 0 && (
            <div
              role="alert"
              className="rounded-lg bg-rose-500/10 px-2.5 py-2 text-[12px] text-rose-300"
            >
              <p>Không thể tải danh sách dịch vụ.</p>
              <button
                type="button"
                onClick={onRetryServiceCatalog}
                className="mt-1 font-semibold underline underline-offset-2 hover:text-white"
              >
                Thử lại
              </button>
            </div>
          )}

          {platforms.map((platform) => {
            const isOpen = openPlatformIds.includes(platform.id)
            const platformServices = services.filter(
              (s) => s.platform_id === platform.id
            )
            return (
              <div key={platform.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (!collapsed) togglePlatform(platform.id)
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] font-semibold transition-colors",
                    isOpen || activePlatformSlug === platform.slug
                      ? "text-white"
                      : "text-[#c4c6d4] hover:bg-white/[0.04] hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <PlatformMiniIcon slug={platform.slug} icon={platform.icon} />
                    {!collapsed && <span className="truncate">{platform.name}</span>}
                  </span>
                  {!collapsed &&
                    (isOpen ? (
                      <ChevronDown className="size-4 shrink-0 text-[#9a9cae]" />
                    ) : (
                      <ChevronRight className="size-4 shrink-0 text-[#5e6278]" />
                    ))}
                </button>

                {!collapsed && isOpen && platformServices.length > 0 && (
                  <div className="mt-1 space-y-1 pl-3">
                    {platformServices.map((svc) => {
                      const targetHref = `/service/${platform.slug}/${svc.slug}`
                      const isActive =
                        pathname === targetHref ||
                        (pathname === "/services" && activeServiceSlug === svc.slug)
                      return (
                        <Link
                          key={svc.id}
                          href={targetHref}
                          onClick={onCloseMobile}
                          className={cn(
                            "flex items-start gap-3 rounded-lg px-2 py-1.5 text-[13px] leading-snug transition-colors",
                            isActive
                              ? "font-semibold text-white"
                              : "text-[#9a9eb8] hover:text-white"
                          )}
                        >
                          <span className="mt-0.5 text-[#5e6278]">–</span>
                          <span>
                            {svc.name.toLowerCase().startsWith(platform.name.toLowerCase())
                              ? svc.name
                              : `${platform.name} ${svc.name}`}
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* TIỆN ÍCH & QUẢN LÝ */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-[#787c99] uppercase">
              TIỆN ÍCH &amp; QUẢN LÝ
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
                  <Icon className="size-4 shrink-0 text-[#7d8299]" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && (
                  <span className="shrink-0 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-400">
                    {item.badge}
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
