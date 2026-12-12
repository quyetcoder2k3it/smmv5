import Link from "next/link"
import { Bell } from "lucide-react"
import { formatDateTime } from "@/lib/types"

export interface NotificationItem {
  id: number
  title: string
  content: string
  type: string
  created_at: string
}

export function ConnectBanner({
  siteName = "SMMTOP",
  notifications = [],
  supportTelegram,
}: {
  siteName?: string
  notifications?: NotificationItem[]
  supportTelegram?: string | null
}) {
  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs transition-colors dark:border-white/[0.08] dark:bg-[#15171c]">
      <div className="relative flex flex-1 flex-col justify-between gap-6 overflow-hidden p-7 sm:flex-row sm:items-start sm:p-8">
        {/* Left Copy */}
        <div className="relative z-10 max-w-sm">
          <div className="mb-4 flex items-center -space-x-2">
            {[
              { name: "Admin Top", bg: "0284c7" },
              { name: "Support 247", bg: "d97706" },
              { name: "Agency Pro", bg: "475569" },
            ].map((member) => (
              <img
                key={member.name}
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=${member.bg}&color=ffffff&bold=true&size=128`}
                alt={member.name}
                className="size-9 rounded-full border-2 border-white object-cover shadow-2xs dark:border-[#15171c]"
              />
            ))}
            <div className="flex size-9 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-xs font-bold text-white shadow-2xs dark:border-[#15171c]">
              24/7
            </div>
          </div>

          <h2 className="text-[20px] leading-snug font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Hệ thống tăng tương tác
            <br />
            tự động{" "}
            <Link
              href="/services"
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              {siteName} Network
            </Link>
          </h2>

          <p className="mt-2.5 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
            Cung cấp dịch vụ Facebook, TikTok, Instagram, YouTube và tài nguyên số tự động.
            {supportTelegram ? ` Hỗ trợ Telegram: ${supportTelegram}` : ""}
          </p>
        </div>

        {/* Right Live Notifications Box from MySQL */}
        <div className="relative z-10 w-full flex-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <div className="mb-2.5 flex items-center gap-2 text-[12.5px] font-semibold text-slate-800 dark:text-slate-100">
            <Bell className="size-4 text-blue-600 dark:text-blue-400" />
            <span>Thông báo hệ thống mới nhất</span>
          </div>

          {notifications.length === 0 ? (
            <div className="py-4 text-[12.5px] text-slate-400">
              Chưa có thông báo mới từ quản trị viên.
            </div>
          ) : (
            <div className="space-y-2.5">
              {notifications.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg border border-slate-200/70 bg-white p-2.5 text-[12px] dark:border-white/[0.06] dark:bg-[#1b1c22]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {n.title}
                    </span>
                    <span className="shrink-0 text-[10.5px] text-slate-400">
                      {formatDateTime(n.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    {n.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Quick Links */}
      <div className="flex flex-wrap items-center justify-center gap-6 border-t border-slate-100 py-3.5 text-center dark:border-white/[0.08]">
        <Link
          href="/services"
          className="border-b border-dashed border-blue-500 pb-0.5 text-[13px] font-medium text-blue-600 hover:text-blue-700 dark:border-blue-400 dark:text-blue-400"
        >
          Tạo đơn ngay
        </Link>
        <Link
          href="/docs-api-v2"
          className="text-[13px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          Tài liệu API v2
        </Link>
        <Link
          href="/upgrade"
          className="text-[13px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          Nâng cấp Đại lý
        </Link>
      </div>
    </div>
  )
}
