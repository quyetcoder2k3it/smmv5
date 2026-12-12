import * as React from "react"
import Link from "next/link"

export interface PlatformStat {
  slug: string
  name: string
  orderCount: number
  totalQty: number
  totalSpent: number
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k"
  return String(n)
}

function getPlatformIcon(slug: string): React.ReactNode {
  switch (slug) {
    case "facebook":
      return (
        <div className="flex size-8 items-center justify-center rounded-md bg-[#1877F2] text-white shadow-xs">
          <svg className="size-4.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
          </svg>
        </div>
      )
    case "youtube":
      return (
        <div className="flex size-8 items-center justify-center rounded-md bg-[#FF0000] text-white shadow-xs">
          <svg className="size-4.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418c-.86.23-1.538.908-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814c.23.86.908 1.538 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.505 2.505 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" />
          </svg>
        </div>
      )
    case "instagram":
      return (
        <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white shadow-xs">
          <svg
            className="size-4.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
        </div>
      )
    default:
      return (
        <div className="flex size-8 items-center justify-center rounded-md bg-slate-950 text-white shadow-xs dark:bg-white/10">
          <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
          </svg>
        </div>
      )
  }
}

export function SocialStats({ items = [] }: { items?: PlatformStat[] }) {
  const list: PlatformStat[] =
    items.length > 0
      ? items.slice(0, 4)
      : [
          { slug: "facebook", name: "Facebook", orderCount: 0, totalQty: 0, totalSpent: 0 },
          { slug: "youtube", name: "YouTube", orderCount: 0, totalQty: 0, totalSpent: 0 },
          { slug: "instagram", name: "Instagram", orderCount: 0, totalQty: 0, totalSpent: 0 },
          { slug: "tiktok", name: "TikTok", orderCount: 0, totalQty: 0, totalSpent: 0 },
        ]

  return (
    <div className="grid grid-cols-2 gap-5">
      {list.map((stat) => (
        <Link
          key={stat.slug}
          href={`/services?platform=${stat.slug}`}
          className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:border-blue-400 hover:shadow-xs dark:border-white/[0.08] dark:bg-[#15171c] dark:hover:border-blue-500/50"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 -right-3 size-24 opacity-40 dark:opacity-15"
            style={{
              backgroundImage:
                "radial-gradient(circle, #cbd5e1 1px, transparent 1px)",
              backgroundSize: "10px 10px",
            }}
          />

          <div className="relative z-10 flex items-center justify-between">
            {getPlatformIcon(stat.slug)}
            <span className="text-[11px] font-medium text-slate-400">
              {stat.orderCount} đơn
            </span>
          </div>

          <div className="relative z-10 mt-6">
            <div className="text-[28px] leading-tight font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {formatCompact(stat.totalQty)}
            </div>
            <div className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
              {stat.name} tương tác
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
