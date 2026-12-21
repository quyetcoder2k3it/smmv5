"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { ConfigProvider, Modal, message, theme as antdTheme } from "antd"
import enUS from "antd/locale/en_US"
import viVN from "antd/locale/vi_VN"
import zhCN from "antd/locale/zh_CN"
import thTH from "antd/locale/th_TH"
import hiIN from "antd/locale/hi_IN"
import arEG from "antd/locale/ar_EG"
import type { Locale } from "antd/es/locale"
import type { MessageInstance } from "antd/es/message/interface"
import type { HookAPI } from "antd/es/modal/useModal"
import { useTheme } from "@/components/theme-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import { isRtlLocale, type AppLocale } from "@/lib/i18n/dictionaries"

const ANTD_LOCALE_MAP: Record<AppLocale, Locale> = {
  en: enUS,
  vi: viVN,
  zh: zhCN,
  th: thTH,
  hi: hiIN,
  ar: arEG,
}

const AntdMessageContext = React.createContext<MessageInstance | null>(null)
const AntdModalContext = React.createContext<HookAPI | null>(null)

export function AntdProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = Boolean(pathname?.startsWith("/admin"))
  const { locale } = useI18n()
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [messageApi, messageContextHolder] = message.useMessage()
  const [modalApi, modalContextHolder] = Modal.useModal()

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"

  return (
    <ConfigProvider
      locale={isAdmin ? viVN : ANTD_LOCALE_MAP[locale] || enUS}
      direction={isAdmin ? "ltr" : isRtlLocale(locale) ? "rtl" : "ltr"}
      theme={{
        algorithm: isDark
          ? antdTheme.darkAlgorithm
          : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#2563eb",
          borderRadius: 10,
          fontFamily: "inherit",
          colorBgContainer: isDark ? "#15171c" : "#ffffff",
          colorBorderSecondary: isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0",
        },
        components: {
          Table: {
            headerBg: isDark ? "#1b1c22" : "#f8fafc",
            headerColor: isDark ? "#cbd5e1" : "#475569",
            headerBorderRadius: 12,
            rowHoverBg: isDark ? "rgba(255,255,255,0.03)" : "#f8fafc",
            borderColor: isDark ? "rgba(255,255,255,0.06)" : "#f1f5f9",
            cellPaddingBlock: 12,
            cellPaddingInline: 14,
            fontSize: 13,
          },
          Pagination: {
            itemActiveBg: isDark ? "#1e293b" : "#eff6ff",
            borderRadius: 8,
          },
        },
      }}
    >
      <AntdMessageContext.Provider value={messageApi}>
        <AntdModalContext.Provider value={modalApi}>
          {messageContextHolder}
          {modalContextHolder}
          {children}
        </AntdModalContext.Provider>
      </AntdMessageContext.Provider>
    </ConfigProvider>
  )
}

export function useNotify(): MessageInstance {
  const api = React.useContext(AntdMessageContext)
  if (!api) return message
  return api
}

export function useConfirmModal(): HookAPI | null {
  return React.useContext(AntdModalContext)
}
