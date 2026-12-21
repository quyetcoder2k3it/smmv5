"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
  DEFAULT_LOCALE,
  isRtlLocale,
  normalizeLocale,
  translateKey,
  type AppLocale,
  type TranslationKey,
} from "@/lib/i18n/dictionaries"
import { translateEnToExtra, translatePhraseForLocale } from "@/lib/i18n/multi-lang-phrases"

interface I18nContextValue {
  locale: AppLocale
  isVi: boolean
  setLocale: (next: AppLocale) => void
  t: (key: TranslationKey, params?: Record<string, string | number>) => string
  pick: (en: string, vi: string) => string
}

const I18nContext = React.createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  isVi: false,
  setLocale: () => {},
  t: (key, params) => translateKey(DEFAULT_LOCALE, key, params),
  pick: (en) => en,
})

function clearLegacyGoogleTranslateCookies() {
  if (typeof document === "undefined") return
  const host = window.location.hostname
  document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
  if (host) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${host};`
    if (host.includes(".")) {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${host};`
    }
  }
}

function persistLocaleCookie(locale: AppLocale) {
  if (typeof document === "undefined") return
  document.cookie = `app_lang=${locale}; path=/; max-age=31536000; SameSite=Lax`
}

export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: React.ReactNode
  initialLocale?: AppLocale
}) {
  const pathname = usePathname()
  const [locale, setLocaleState] = React.useState<AppLocale>(initialLocale)
  const originalTextMapRef = React.useRef<WeakMap<Text, string>>(new WeakMap())
  const originalPlaceholderMapRef = React.useRef<WeakMap<Element, string>>(new WeakMap())

  React.useEffect(() => {
    if (typeof window === "undefined") return
    const isAdminPath = () => window.location.pathname.startsWith("/admin")

    document.documentElement.lang = isAdminPath() ? "vi" : locale
    document.documentElement.dir = isAdminPath()
      ? "ltr"
      : isRtlLocale(locale)
        ? "rtl"
        : "ltr"

    const processElement = (root: Node) => {
      if (isAdminPath()) return
      const textMap = originalTextMapRef.current
      const phMap = originalPlaceholderMapRef.current

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let current = walker.nextNode() as Text | null
      while (current) {
        const parentTag = current.parentElement?.tagName
        if (parentTag !== "SCRIPT" && parentTag !== "STYLE" && parentTag !== "CODE" && parentTag !== "PRE") {
          const val = current.nodeValue || ""
          if (locale !== "vi") {
            const source = textMap.get(current) ?? val
            const translated = translatePhraseForLocale(source, locale)
            if (translated) {
              if (!textMap.has(current)) textMap.set(current, source)
              if (val !== translated) current.nodeValue = translated
            } else if (textMap.has(current)) {
              const orig = textMap.get(current)!
              if (val !== orig) current.nodeValue = orig
            }
          } else if (textMap.has(current)) {
            const orig = textMap.get(current)!
            if (val !== orig) current.nodeValue = orig
          }
        }
        current = walker.nextNode() as Text | null
      }

      if (root instanceof Element || root instanceof Document) {
        const inputs = root.querySelectorAll("input[placeholder], textarea[placeholder]")
        inputs.forEach((el) => {
          const curPh = el.getAttribute("placeholder") || ""
          if (locale !== "vi") {
            const source = phMap.get(el) ?? curPh
            const translated = translatePhraseForLocale(source, locale)
            if (translated) {
              if (!phMap.has(el)) phMap.set(el, source)
              if (curPh !== translated) el.setAttribute("placeholder", translated)
            } else if (phMap.has(el)) {
              const orig = phMap.get(el)!
              if (curPh !== orig) el.setAttribute("placeholder", orig)
            }
          } else if (phMap.has(el)) {
            const orig = phMap.get(el)!
            if (curPh !== orig) el.setAttribute("placeholder", orig)
          }
        })
      }
    }

    let isApplying = false
    const runProcess = () => {
      if (isApplying) return
      isApplying = true
      try {
        processElement(document.body)
      } finally {
        isApplying = false
      }
    }

    let rafId = window.requestAnimationFrame(() => {
      rafId = 0
      runProcess()
    })

    if (locale === "vi") {
      return () => {
        if (rafId) window.cancelAnimationFrame(rafId)
      }
    }

    const observer = new MutationObserver(() => {
      if (isApplying || rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        runProcess()
      })
    })
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    return () => {
      observer.disconnect()
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [locale, pathname])

  React.useEffect(() => {
    clearLegacyGoogleTranslateCookies()
    const saved = localStorage.getItem("app_lang")
    if (saved) {
      const normalized = normalizeLocale(saved)
      setLocaleState(normalized)
      persistLocaleCookie(normalized)
      document.documentElement.lang = normalized
    } else {
      localStorage.setItem("app_lang", initialLocale)
      persistLocaleCookie(initialLocale)
      document.documentElement.lang = initialLocale
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "app_lang" && e.newValue) {
        const normalized = normalizeLocale(e.newValue)
        setLocaleState(normalized)
        document.documentElement.lang = normalized
      }
    }
    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  }, [initialLocale])

  const setLocale = React.useCallback((next: AppLocale) => {
    const normalized = normalizeLocale(next)
    setLocaleState(normalized)
    if (typeof window !== "undefined") {
      localStorage.setItem("app_lang", normalized)
      persistLocaleCookie(normalized)
      clearLegacyGoogleTranslateCookies()
      document.documentElement.lang = normalized
      window.dispatchEvent(new CustomEvent("app:locale-changed", { detail: normalized }))
    }
  }, [])

  const t = React.useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translateKey(locale, key, params),
    [locale]
  )

  const pick = React.useCallback(
    (en: string, vi: string) => {
      if (locale === "vi") return vi
      if (locale === "en") return en
      return translateEnToExtra(en, locale) ?? en
    },
    [locale]
  )

  const value = React.useMemo<I18nContextValue>(
    () => ({
      locale,
      isVi: locale === "vi",
      setLocale,
      t,
      pick,
    }),
    [locale, setLocale, t, pick]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  return React.useContext(I18nContext)
}
