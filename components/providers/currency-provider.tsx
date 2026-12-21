"use client"

import * as React from "react"
import {
  DEFAULT_LANGUAGE_CURRENCIES,
  DEFAULT_VND_CURRENCY,
  formatCurrencyAmount,
  setGlobalActiveCurrency,
  type ActiveCurrencyConfig,
} from "@/lib/currency"
import { laravelApiFetch } from "@/lib/api-client"

interface CurrencyContextValue {
  currencies: ActiveCurrencyConfig[]
  activeCurrency: ActiveCurrencyConfig
  version: number
  setCurrencyCode: (code: string) => void
  refreshCurrencies: (preferredCode?: string) => Promise<void>
  formatPrice: (amountInVnd: number | string | null | undefined) => string
  formatUnit: (amountInVnd: number | string | null | undefined) => string
}

const CurrencyContext = React.createContext<CurrencyContextValue>({
  currencies: DEFAULT_LANGUAGE_CURRENCIES,
  activeCurrency: DEFAULT_VND_CURRENCY,
  version: 0,
  setCurrencyCode: () => {},
  refreshCurrencies: async () => {},
  formatPrice: (a) => formatCurrencyAmount(a),
  formatUnit: (a) => formatCurrencyAmount(a, { unitPrice: true }),
})

function serializeCurrencyConfig(cfg: ActiveCurrencyConfig): string {
  return JSON.stringify({
    code: cfg.code,
    rate: Number(cfg.rate || 1),
    decimal_places: Number(cfg.decimal_places ?? 0),
    separator: cfg.separator || "dot",
    symbol_left: cfg.symbol_left || "",
    symbol_right: cfg.symbol_right || "",
    is_default: Number(cfg.is_default || 0),
  })
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currencies, setCurrencies] = React.useState<ActiveCurrencyConfig[]>(
    DEFAULT_LANGUAGE_CURRENCIES
  )
  const [activeCurrency, setActiveCurrency] =
    React.useState<ActiveCurrencyConfig>(DEFAULT_VND_CURRENCY)
  const [version, setVersion] = React.useState(0)
  const activeSignatureRef = React.useRef<string>(
    serializeCurrencyConfig(DEFAULT_VND_CURRENCY)
  )

  const applyCurrency = React.useCallback((cfg: ActiveCurrencyConfig) => {
    const nextSig = serializeCurrencyConfig(cfg)
    if (nextSig === activeSignatureRef.current) return
    activeSignatureRef.current = nextSig

    setGlobalActiveCurrency(cfg)
    setActiveCurrency(cfg)
    setVersion((v) => v + 1)
  }, [])

  const refreshCurrencies = React.useCallback(
    async (preferredCode?: string) => {
      try {
        const res = await laravelApiFetch("/currencies")
        const d = (await res.json()) as { currencies?: ActiveCurrencyConfig[] }
        const apiList = d.currencies && d.currencies.length > 0 ? d.currencies : []
        const seen = new Set(apiList.map((c) => c.code.toUpperCase()))
        const list: ActiveCurrencyConfig[] = [
          ...apiList,
          ...DEFAULT_LANGUAGE_CURRENCIES.filter((c) => !seen.has(c.code.toUpperCase())),
        ]
        setCurrencies(list)

        const savedCode =
          preferredCode ||
          (typeof window !== "undefined" ? localStorage.getItem("app_currency") : null)
        const matched =
          (savedCode &&
            list.find((c) => c.code.toUpperCase() === savedCode.toUpperCase())) ||
          list.find((c) => Number(c.is_default) === 1) ||
          list[0]

        if (matched) {
          if (preferredCode && typeof window !== "undefined") {
            localStorage.setItem("app_currency", matched.code)
          }
          applyCurrency(matched)
        }
      } catch {
        // ignore transient network errors
      }
    },
    [applyCurrency]
  )

  React.useEffect(() => {
    void refreshCurrencies()

    const handleSync = () => {
      void refreshCurrencies()
    }
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "app_currencies_updated_at" || e.key === "app_currency") {
        void refreshCurrencies()
      }
    }

    window.addEventListener("app:currencies-updated", handleSync)
    window.addEventListener("storage", handleStorage)
    return () => {
      window.removeEventListener("app:currencies-updated", handleSync)
      window.removeEventListener("storage", handleStorage)
    }
  }, [refreshCurrencies])

  const setCurrencyCode = React.useCallback(
    (code: string) => {
      const found = currencies.find((c) => c.code.toUpperCase() === code.toUpperCase())
      if (!found) return
      if (typeof window !== "undefined") {
        localStorage.setItem("app_currency", found.code)
      }
      applyCurrency(found)
    },
    [currencies, applyCurrency]
  )

  const value = React.useMemo<CurrencyContextValue>(
    () => ({
      currencies,
      activeCurrency,
      version,
      setCurrencyCode,
      refreshCurrencies,
      formatPrice: (a) => formatCurrencyAmount(a, { currency: activeCurrency }),
      formatUnit: (a) => formatCurrencyAmount(a, { unitPrice: true, currency: activeCurrency }),
    }),
    [currencies, activeCurrency, version, setCurrencyCode, refreshCurrencies]
  )

  return (
    <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
  )
}

export function useCurrency() {
  return React.useContext(CurrencyContext)
}
