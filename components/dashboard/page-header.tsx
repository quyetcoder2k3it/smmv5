"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/components/providers/i18n-provider"

export function PageHeader({ siteName = "SMMTOP" }: { siteName?: string }) {
  const { t } = useI18n()

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {t("common.dashboard")} — {siteName}
        </h1>
        <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
          {t("page_header.subtitle")}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Link href="/recharge">
          <Button
            size="sm"
            className="h-9 rounded-lg bg-blue-600 px-4 text-[13px] font-medium text-white hover:bg-blue-700"
          >
            {t("nav.recharge")}
          </Button>
        </Link>
        <Link href="/profile">
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-lg border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-[#15171c] dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            {t("nav.profile")}
          </Button>
        </Link>
      </div>
    </div>
  )
}
