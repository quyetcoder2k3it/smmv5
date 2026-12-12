"use client"

import { laravelApiFetch } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import {
  ExternalLink,
  Headphones,
  LifeBuoy,
  Mail,
  MessageCircle,
  PhoneCall,
  Send,
  Users,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface PublicContact {
  site_name?: string | null
  contact_email?: string | null
  facebook?: string | null
  support_zalo?: string | null
  support_telegram?: string | null
  phone?: string | null
  box_chat_zalo?: string | null
  box_chat_telegram?: string | null
  box_chat_discord?: string | null
  box_chat_tiktok?: string | null
}

interface ChannelItem {
  key: string
  label: string
  sub: string
  href: string
  badgeBg: string
  icon: React.ReactNode
}

function normalizeUrl(val: string, type: "url" | "telegram" | "zalo" | "phone"): string {
  const s = val.trim()
  if (!s) return ""
  if (type === "phone") {
    return `tel:${s.replace(/\s+/g, "")}`
  }
  if (s.startsWith("http://") || s.startsWith("https://")) return s
  if (type === "telegram") {
    return `https://t.me/${s.replace(/^@/, "")}`
  }
  if (type === "zalo") {
    return `https://zalo.me/${s.replace(/\s+/g, "")}`
  }
  return `https://${s}`
}

export function SupportWidget() {
  const [open, setOpen] = React.useState(false)
  const [contact, setContact] = React.useState<PublicContact>({})
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    laravelApiFetch("/settings/public", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { contact?: PublicContact }) => {
        if (d.contact) setContact(d.contact)
      })
      .catch(() => {})
  }, [])

  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleOutside)
    }
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [open])

  const channels = React.useMemo<ChannelItem[]>(() => {
    const list: ChannelItem[] = []

    if (contact.support_telegram?.trim()) {
      list.push({
        key: "telegram",
        label: "Telegram Hỗ Trợ",
        sub: contact.support_telegram.trim(),
        href: normalizeUrl(contact.support_telegram, "telegram"),
        badgeBg: "bg-[#229ED9]",
        icon: <Send className="size-4 text-white" />,
      })
    }

    if (contact.support_zalo?.trim()) {
      list.push({
        key: "zalo",
        label: "Zalo Hỗ Trợ",
        sub: contact.support_zalo.trim(),
        href: normalizeUrl(contact.support_zalo, "zalo"),
        badgeBg: "bg-[#0068FF]",
        icon: <MessageCircle className="size-4 text-white" />,
      })
    }

    const contactEmail = contact.contact_email?.trim()
    if (contactEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      list.push({
        key: "contact_email",
        label: "Liên Hệ Chúng Tôi",
        sub: contactEmail,
        href: `mailto:${contactEmail}`,
        badgeBg: "bg-violet-600",
        icon: <Mail className="size-4 text-white" />,
      })
    }

    if (contact.facebook?.trim()) {
      list.push({
        key: "facebook",
        label: "Facebook Admin",
        sub: "Nhắn tin qua Facebook",
        href: normalizeUrl(contact.facebook, "url"),
        badgeBg: "bg-[#1877F2]",
        icon: (
          <svg className="size-4 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
          </svg>
        ),
      })
    }

    if (contact.phone?.trim()) {
      list.push({
        key: "phone",
        label: "Hotline",
        sub: contact.phone.trim(),
        href: normalizeUrl(contact.phone, "phone"),
        badgeBg: "bg-emerald-600",
        icon: <PhoneCall className="size-4 text-white" />,
      })
    }

    if (contact.box_chat_zalo?.trim()) {
      list.push({
        key: "box_zalo",
        label: "Nhóm Box Chat Zalo",
        sub: "Cộng đồng & Thông báo",
        href: normalizeUrl(contact.box_chat_zalo, "url"),
        badgeBg: "bg-sky-500",
        icon: <Users className="size-4 text-white" />,
      })
    }

    if (contact.box_chat_telegram?.trim()) {
      list.push({
        key: "box_telegram",
        label: "Nhóm Telegram",
        sub: "Cập nhật dịch vụ mới",
        href: normalizeUrl(contact.box_chat_telegram, "telegram"),
        badgeBg: "bg-cyan-600",
        icon: <Send className="size-4 text-white" />,
      })
    }

    if (contact.box_chat_discord?.trim()) {
      list.push({
        key: "box_discord",
        label: "Cộng đồng Discord",
        sub: "Tham gia máy chủ Discord",
        href: normalizeUrl(contact.box_chat_discord, "url"),
        badgeBg: "bg-[#5865F2]",
        icon: <MessageCircle className="size-4 text-white" />,
      })
    }

    if (contact.box_chat_tiktok?.trim()) {
      list.push({
        key: "box_tiktok",
        label: "Kênh TikTok",
        sub: "Video hướng dẫn & tin tức",
        href: normalizeUrl(contact.box_chat_tiktok, "url"),
        badgeBg: "bg-slate-900",
        icon: (
          <svg className="size-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
          </svg>
        ),
      })
    }

    return list
  }, [contact])

  return (
    <div ref={containerRef} className="fixed right-5 bottom-5 z-40 flex flex-col items-end">
      {/* Support Popover Card */}
      {open && (
        <div className="mb-3 w-76 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl transition-all dark:border-white/10 dark:bg-[#15171c]">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-white/15">
                <Headphones className="size-4.5 text-white" />
              </div>
              <div>
                <div className="text-[13.5px] font-bold leading-tight">
                  Hỗ trợ khách hàng
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-blue-100">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  <span>Trực tuyến 24/7</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              aria-label="Đóng"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Channels List */}
          <div className="max-h-80 space-y-1.5 overflow-y-auto p-2.5">
            {channels.map((ch) => (
              <a
                key={ch.key}
                href={ch.href}
                target={
                  ch.key === "phone" || ch.key === "contact_email"
                    ? undefined
                    : "_blank"
                }
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-100/80 dark:hover:bg-white/[0.06]"
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl shadow-xs",
                    ch.badgeBg
                  )}
                >
                  {ch.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-slate-800 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                    {ch.label}
                  </div>
                  <div className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                    {ch.sub}
                  </div>
                </div>
                <ExternalLink className="size-3.5 shrink-0 text-slate-300 transition-colors group-hover:text-blue-500 dark:text-slate-600" />
              </a>
            ))}

            {/* Built-in Ticket Support Link */}
            <Link
              href="/tickets"
              onClick={() => setOpen(false)}
              className="group flex items-center gap-3 rounded-xl border border-dashed border-slate-200 px-3 py-2.5 transition-colors hover:border-blue-400 hover:bg-blue-50/50 dark:border-white/10 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 shadow-xs">
                <LifeBuoy className="size-4 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-slate-800 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                  Gửi Ticket Hỗ Trợ
                </div>
                <div className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                  Báo lỗi đơn hàng &amp; nạp tiền
                </div>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Hỗ trợ khách hàng"
        className="group relative flex size-13 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 transition-transform hover:scale-105 active:scale-95"
      >
        {!open && (
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-blue-500/35" />
        )}
        {open ? <X className="size-5" /> : <Headphones className="size-5.5" />}
      </button>
    </div>
  )
}
