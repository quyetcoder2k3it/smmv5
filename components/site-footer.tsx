
"use client"

import * as React from "react"
import { laravelApiFetch } from "@/lib/api-client"
import { normalizeHttpsUrl } from "@/lib/safe-url"

type FooterBranding = {
  site_name?: string | null
  footer_text?: string | null
  system_version?: string | null
  developer_name?: string | null
  developer_url?: string | null
}

export function SiteFooter({
  maxWidthClass = "max-w-[1320px]",
  mobileEnabled = true,
}: {
  maxWidthClass?: string
  mobileEnabled?: boolean
}) {
  const [branding, setBranding] = React.useState<FooterBranding>({})

  React.useEffect(() => {
    const load = () => {
      laravelApiFetch("/settings/public", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (d.branding) setBranding(d.branding)
        })
        .catch(() => {})
    }

    load()
    window.addEventListener("app:branding-updated", load)

    return () => window.removeEventListener("app:branding-updated", load)
  }, [])

  const siteName = branding.site_name?.trim() || ""
const footerText = `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`

  const version = branding.system_version?.replace(/^v/i, "").trim()
  const developer = branding.developer_name?.trim()
  const developerUrl = normalizeHttpsUrl(branding.developer_url)

  return (
    <footer className={`mt-auto border-t border-slate-200/80 bg-white/70 px-4 py-4 text-[12.5px] text-slate-500 backdrop-blur-xs sm:px-8 dark:border-white/[0.07] dark:bg-[#15171c]/70 dark:text-slate-400 ${mobileEnabled ? "" : "hidden sm:block"}`}>
      <div className={`mx-auto flex w-full ${maxWidthClass} flex-col items-center justify-between gap-2 sm:flex-row`}>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span className="font-medium text-slate-600 dark:text-slate-300">
            {footerText}
          </span>

          {version && (
            <span className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
              v{version}
            </span>
          )}
        </div>

        {developer && (
          <div className="flex items-center gap-1.5">
            <span>Phát triển bởi</span>
            {developerUrl ? (
              <a href={developerUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-blue-600 hover:underline dark:text-blue-400">
                {developer}
              </a>
            ) : (
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {developer}
              </span>
            )}
          </div>
        )}
      </div>
    </footer>
  )
}
