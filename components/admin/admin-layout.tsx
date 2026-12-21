"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "@/components/theme-provider"
import { Spin } from "antd"
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Award,
  Ban,
  BookOpen,
  Boxes,
  Building2,
  Code2,
  Coins,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FolderKanban,
  FolderOpen,
  Globe,
  Headphones,
  Landmark,
  LayoutDashboard,
  ListTree,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  Package,
  RefreshCw,
  Send,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Sun,
  Ticket,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  WalletCards,
  X,
} from "lucide-react"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { cn } from "@/lib/utils"

interface AdminUser {
  id: number
  name: string
  username: string
  email: string
  role: string
  avatar_url?: string | null
}

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  external?: boolean
  badge?: string
}

interface NavGroup {
  caption: string
  items: NavItem[]
}

export function AdminLayout({
  title,
  breadcrumb,
  children,
}: {
  title?: string
  breadcrumb?: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(true)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const [authLoading, setAuthLoading] = React.useState(true)
  const [user, setUser] = React.useState<AdminUser | null>(null)
  const [siteName, setSiteName] = React.useState("SMMV5")
  const [brandLogo, setBrandLogo] = React.useState<string | null>(null)

  React.useEffect(() => {
    setMounted(true)
    Promise.all([
      laravelApiFetch("/auth/me").then((r) => r.json()).catch(() => ({})),
      laravelApiFetch("/settings/public").then((r) => r.json()).catch(() => ({})),
    ])
      .then(([me, pub]) => {
        if (me?.user) setUser(me.user)
        if (pub?.branding?.site_name) setSiteName(pub.branding.site_name)
        const logo = pub?.branding?.logo || pub?.branding?.logo_dark || null
        if (logo) setBrandLogo(getUploadThumbnailUrl(logo, 200, false))
      })
      .finally(() => setAuthLoading(false))
  }, [])

  const navGroups: NavGroup[] = React.useMemo(
    () => [
      {
        caption: "DASHBOARD",
        items: [
          { label: "Thống kê", href: "/admin", icon: LayoutDashboard },
          { label: "Quản lý thành viên", href: "/admin/users", icon: Users },
          { label: "Cộng trừ tiền thành viên", href: "/admin/users/add-balance", icon: Wallet },
        ],
      },
      {
        caption: "DỊCH VỤ",
        items: [
          { label: "Nhà cung cấp", href: "/admin/providers", icon: Building2 },
          { label: "Nền tảng", href: "/admin/platforms", icon: Monitor },
          { label: "Danh mục", href: "/admin/categories", icon: FolderKanban },
          { label: "Dịch vụ", href: "/admin/services", icon: Boxes },
          { label: "Cập nhật dịch vụ", href: "/admin/service-update", icon: RefreshCw },
          { label: "Cấp bậc", href: "/admin/levels", icon: Award },
        ],
      },
      {
        caption: "ĐƠN HÀNG",
        items: [
          { label: "Lịch sử đơn hàng", href: "/admin/orders", icon: ShoppingCart },
          { label: "Bảo hành dịch vụ", href: "/admin/refills", icon: ShieldCheck },
        ],
      },
      {
        caption: "SẢN PHẨM",
        items: [
          { label: "Danh mục sản phẩm", href: "/admin/product-categories", icon: FolderOpen },
          { label: "Sản phẩm", href: "/admin/products", icon: Package },
          { label: "Đơn hàng sản phẩm", href: "/admin/product-orders", icon: ShoppingBag },
        ],
      },
      {
        caption: "TÀI CHÍNH",
        items: [
          { label: "Tiền tệ", href: "/admin/currencies", icon: Coins },
          { label: "Ngân hàng", href: "/admin/banks", icon: Landmark },
          { label: "Nạp thẻ cào", href: "/admin/card-sources", icon: CreditCard },
          { label: "Cấu hình nạp tiền", href: "/admin/deposit-configs", icon: Sliders },
          { label: "Mốc nạp tiền", href: "/admin/deposit-milestones", icon: TrendingUp },
          { label: "Lịch sử nạp tiền", href: "/admin/deposits", icon: WalletCards },
          { label: "Lịch sử nạp thẻ cào", href: "/admin/deposits/cards", icon: CreditCard },
        ],
      },
      {
        caption: "TIẾP THỊ",
        items: [
          { label: "Affiliate", href: "/admin/affiliate", icon: UserPlus },
          { label: "Blog / Bài viết", href: "/admin/blog-posts", icon: BookOpen },
        ],
      },
      {
        caption: "HỖ TRỢ",
        items: [
          { label: "Bộ Phận Hỗ Trợ", href: "/admin/support-departments", icon: Headphones },
          { label: "Vấn Đề Hỗ Trợ", href: "/admin/support-issues", icon: AlertCircle },
          { label: "Quản Lý Tickets", href: "/admin/tickets", icon: Ticket },
        ],
      },
      {
        caption: "NHẬT KÝ",
        items: [
          { label: "Nhật ký Bot Telegram", href: "/admin/telegram-logs", icon: Send },
          { label: "Nhật ký Bot Zalo", href: "/admin/zalo-logs", icon: MessageCircle },
          { label: "Nhật ký hoạt động", href: "/admin/activity-logs", icon: Activity },
          { label: "Thành viên đồng ý điều khoản", href: "/admin/terms-acceptances", icon: FileCheck2 },
          { label: "Biến động số dư", href: "/admin/cashflows", icon: Wallet },
        ],
      },
      {
        caption: "CẤU HÌNH",
        items: [
          { label: "Quản lý Menu", href: "/admin/menus", icon: ListTree },
          { label: "Child Panel", href: "/admin/child-panel", icon: Server },
          { label: "Ngôn ngữ", href: "/admin/languages", icon: Globe },
        ],
      },
      {
        caption: "BẢO MẬT",
        items: [
          { label: "IP bị chặn", href: "/admin/blocked-ips", icon: Ban },
          { label: "Cài đặt hệ thống", href: "/admin/system-settings", icon: Settings },
        ],
      },
      {
        caption: "CÔNG CỤ",
        items: [
          { label: "API Tool", href: "/admin/api-tool", icon: Code2 },
        ],
      },
    ],
    []
  )

  const isDark = mounted && resolvedTheme === "dark"

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] dark:bg-[#131920]">
        <Spin size="large" />
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] p-6 dark:bg-[#131920]">
        <div className="w-full max-w-md rounded-2xl border border-[#DBE0E5] bg-white p-8 text-center shadow-sm dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#DC2626]/12 text-[#DC2626]">
            <ShieldAlert className="size-7" />
          </div>
          <h1 className="text-[18px] font-bold text-[#1D2630] dark:text-[#F8F9FA]">
            Không có quyền truy cập
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#5B6B79] dark:text-[#8996A4]">
            Khu vực này chỉ dành cho tài khoản Quản trị viên (Admin).
          </p>
          <Link
            href="/home"
            className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-5 text-[13.5px] font-semibold text-white shadow-xs transition hover:bg-[#376DFF]"
          >
            <ArrowLeft className="size-4" />
            Quay về trang chủ
          </Link>
        </div>
      </div>
    )
  }

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#F8F9FA] text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
      {/* Brand Header (Able Pro 74px height) */}
      <div
        style={{ height: 74 }}
        className="flex shrink-0 items-center justify-between px-5"
      >
        <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
          {brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brandLogo}
              alt={siteName}
              className="h-9 max-w-[140px] object-contain"
            />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#4680FF] text-[15px] font-extrabold text-white shadow-xs">
              A
            </span>
          )}
        
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[#5B6B79] hover:bg-black/5 lg:hidden dark:text-[#8996A4] dark:hover:bg-white/10"
        >
          <X className="size-4.5" />
        </button>
      </div>

      {/* Navigation Groups (Able Pro style) */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3.5 py-2">
        {navGroups.map((group) => (
          <div key={group.caption} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-bold tracking-wider text-[#5B6B79]/80 uppercase dark:text-[#8996A4]/80">
              {group.caption}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon
              const active = !item.external && pathname === item.href
              const cls = cn(
                "flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-[#E9F0FF] font-semibold text-[#4680FF] dark:bg-[#4680FF]/18 dark:text-[#7EA6FF]"
                  : "text-[#3E4853] hover:bg-[#F3F5F7] hover:text-[#1D2630] dark:text-[#BEC8D0] dark:hover:bg-white/[0.05] dark:hover:text-white"
              )

              if (item.external) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className={cls}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="size-4.5 shrink-0 opacity-80" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ExternalLink className="size-3.5 shrink-0 opacity-45" />
                  </a>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cls}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={cn(
                        "size-4.5 shrink-0",
                        active ? "text-[#4680FF] dark:text-[#7EA6FF]" : "opacity-80"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded-md bg-[#4680FF] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Client Switch Card */}
      <div className="border-t border-dashed border-[#DBE0E5] p-3.5 dark:border-[#3E4853]">
        <Link
          href="/home"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DBE0E5] bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#1D2630] shadow-2xs transition hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:bg-[#1D2630] dark:text-[#F8F9FA]"
        >
          <ArrowLeft className="size-4" />
          Về giao diện khách hàng
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1D2630] dark:bg-[#131920] dark:text-[#F8F9FA]">
      {/* Desktop Drawer (Able Pro 280px dashed border) */}
      <aside
        style={{ width: drawerOpen ? 280 : 0 }}
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden overflow-hidden border-r border-dashed border-[#DBE0E5] transition-all duration-200 lg:block dark:border-[#3E4853]",
          !drawerOpen && "border-r-0"
        )}
      >
        <div style={{ width: 280 }} className="h-full">
          {sidebarBody}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div style={{ width: 280 }} className="relative z-10 h-full shadow-xl">
            {sidebarBody}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div
        style={{ paddingLeft: drawerOpen ? undefined : 0 }}
        className={cn(
          "flex min-h-screen flex-col transition-all duration-200",
          drawerOpen ? "lg:pl-[280px]" : "lg:pl-0"
        )}
      >
        {/* Sticky Translucent Header (Able Pro 74px) */}
        <header
          style={{ height: 74 }}
          className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-transparent bg-[#F8F9FA]/85 px-4 backdrop-blur-md sm:px-6 dark:bg-[#131920]/85"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                  setMobileOpen(true)
                } else {
                  setDrawerOpen((v) => !v)
                }
              }}
              className="flex size-10 items-center justify-center rounded-xl bg-[#F3F5F7] text-[#3E4853] transition hover:bg-[#E9F0FF] hover:text-[#4680FF] dark:bg-[#1D2630] dark:text-[#BEC8D0] dark:hover:bg-[#4680FF]/20 dark:hover:text-[#7EA6FF]"
              aria-label="Toggle sidebar"
            >
              <Menu className="size-5" />
            </button>

            {title && (
              <div className="hidden sm:block">
                <h1 className="text-[16px] leading-tight font-bold text-[#1D2630] dark:text-white">
                  {title}
                </h1>
                {breadcrumb && (
                  <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">{breadcrumb}</p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
           

            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="flex size-10 items-center justify-center rounded-xl bg-[#F3F5F7] text-[#3E4853] transition hover:bg-[#E9F0FF] hover:text-[#4680FF] dark:bg-[#1D2630] dark:text-[#BEC8D0]"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </button>

            <div className="flex items-center gap-2.5 rounded-xl border border-[#DBE0E5] bg-white px-2.5 py-1.5 dark:border-[#3E4853] dark:bg-[#1D2630]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  user.avatar_url ||
                  `https://ui-avatars.com/api/?background=4680FF&color=ffffff&name=${encodeURIComponent(user.name)}`
                }
                alt={user.name}
                className="size-7 rounded-full object-cover"
              />
              <div className="hidden pr-1 text-left md:block">
                <div className="text-[12.5px] leading-tight font-bold text-[#1D2630] dark:text-white">
                  {user.name}
                </div>
                <div className="text-[11px] leading-tight text-[#5B6B79] dark:text-[#8996A4]">
                  @{user.username}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-2 pb-8 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  )
}
