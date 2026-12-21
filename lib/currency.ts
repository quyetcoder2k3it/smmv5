export interface ActiveCurrencyConfig {
  id?: number
  name: string
  code: string
  rate: number
  decimal_places: number
  separator: "comma" | "space" | "dot" | string
  symbol_left?: string | null
  symbol_right?: string | null
  status?: number
  is_default?: number
}

export const DEFAULT_VND_CURRENCY: ActiveCurrencyConfig = {
  name: "Việt Nam Đồng",
  code: "VND",
  rate: 1,
  decimal_places: 0,
  separator: "comma",
  symbol_left: null,
  symbol_right: " VND",
  status: 1,
  is_default: 1,
}

export const DEFAULT_LANGUAGE_CURRENCIES: ActiveCurrencyConfig[] = [
  DEFAULT_VND_CURRENCY,
  {
    name: "US Dollar",
    code: "USD",
    rate: 26000,
    decimal_places: 2,
    separator: "dot",
    symbol_left: "$",
    symbol_right: "",
    status: 1,
    is_default: 0,
  },
  {
    name: "Chinese Yuan",
    code: "CNY",
    rate: 3600,
    decimal_places: 2,
    separator: "dot",
    symbol_left: "¥",
    symbol_right: "",
    status: 1,
    is_default: 0,
  },
  {
    name: "Thai Baht",
    code: "THB",
    rate: 760,
    decimal_places: 2,
    separator: "dot",
    symbol_left: "฿",
    symbol_right: "",
    status: 1,
    is_default: 0,
  },
  {
    name: "Indian Rupee",
    code: "INR",
    rate: 305,
    decimal_places: 2,
    separator: "dot",
    symbol_left: "₹",
    symbol_right: "",
    status: 1,
    is_default: 0,
  },
  {
    name: "Saudi Riyal",
    code: "SAR",
    rate: 6930,
    decimal_places: 2,
    separator: "dot",
    symbol_left: "",
    symbol_right: " SAR",
    status: 1,
    is_default: 0,
  },
]

let globalActiveCurrency: ActiveCurrencyConfig = DEFAULT_VND_CURRENCY

export function setGlobalActiveCurrency(cfg: ActiveCurrencyConfig) {
  globalActiveCurrency = cfg || DEFAULT_VND_CURRENCY
}

export function getGlobalActiveCurrency(): ActiveCurrencyConfig {
  return globalActiveCurrency
}

export function formatNumberWithSeparator(
  value: number,
  decimals: number,
  separator: string,
  trimTrailingZeros = false
): string {
  // dot   -> decimal ".", thousands "," (VD: 1,250.00 / $0.08)
  // comma -> decimal ",", thousands "." (VD: 1.250,00 / 100.000đ)
  // space -> decimal ".", thousands " " (VD: 1 250.00)
  const decimalSep = separator === "comma" ? "," : "."
  const thousandSep = separator === "comma" ? "." : separator === "space" ? " " : ","

  const isNeg = value < 0
  const abs = Math.abs(value)
  const fixed = abs.toFixed(decimals)
  const [intRaw, decRaw] = fixed.split(".")
  const intFormatted = intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep)

  let decPart = decRaw || ""
  if (trimTrailingZeros && decPart) {
    decPart = decPart.replace(/0+$/, "")
  }

  const combined = decPart ? `${intFormatted}${decimalSep}${decPart}` : intFormatted
  return isNeg ? `-${combined}` : combined
}

/**
 * Convert an amount stored in VND to the active Admin-configured currency and format it.
 * Strictly honors Admin settings: rate, decimal_places, separator, symbol_left, symbol_right.
 */
export function formatCurrencyAmount(
  amountInVnd: number | string | null | undefined,
  options?: {
    unitPrice?: boolean
    currency?: ActiveCurrencyConfig
  }
): string {
  const cfg = options?.currency || globalActiveCurrency || DEFAULT_VND_CURRENCY
  const numVnd = Number(amountInVnd || 0)
  if (!Number.isFinite(numVnd)) return `${cfg.symbol_left || ""}0${cfg.symbol_right || ""}`

  const rate = Number(cfg.rate || 1)
  const safeRate = rate > 0 ? rate : 1
  const converted = numVnd / safeRate

  let decimals = Math.max(0, Math.min(10, Number(cfg.decimal_places ?? 0)))
  let trimZeros = false

  if (options?.unitPrice) {
    if (decimals === 0) {
      // E.g. VND (decimal_places = 0): keep up to 3-4 trimmed decimals for fractional unit prices (1.995 -> 1,995đ, 2.28 -> 2,28đ, 3 -> 3đ)
      if (converted > 0 && converted % 1 !== 0) {
        decimals = converted < 0.01 ? 4 : 3
        trimZeros = true
      }
    } else if (converted > 0 && converted < Math.pow(10, -decimals)) {
      // Prevent tiny non-zero prices from displaying as $0.00
      decimals = Math.min(6, Math.max(decimals + 2, 4))
      trimZeros = true
    }
  } else if (decimals === 0 && converted > 0 && converted % 1 !== 0) {
    // Preserve exact fractional VND totals like 199.5đ instead of rounding to 200đ
    decimals = 2
    trimZeros = true
  } else if (converted > 0 && converted < Math.pow(10, -decimals) && decimals > 0) {
    decimals = Math.min(6, decimals + 2)
    trimZeros = true
  }

  const formatted = formatNumberWithSeparator(
    decimals === 0 ? Math.round(converted) : converted,
    decimals,
    cfg.separator || "dot",
    trimZeros
  )

  const symbolRight = (cfg.symbol_right || "").replace(/₫|Vnđ/gi, " VND")
  return `${cfg.symbol_left || ""}${formatted}${symbolRight}`
}

/**
 * Formats a per-1-interaction server price cleanly:
 * - For low-value currencies like VND (rate <= 10): displays per 1 with exact decimals (e.g. "1,995đ/1", "1,68đ/1", "3đ/1")
 * - For high-value currencies like USD/EUR (rate > 10): displays per 1K (e.g. "$0.58/1K", "$0.066/1K")
 *   so there are never ugly leading zeros like "$0.00058/1" and never loses precision.
 */
export function formatServerRateWithSuffix(
  pricePerOneInVnd: number | string | null | undefined,
  currency?: ActiveCurrencyConfig
): { text: string; perThousand: boolean } {
  const cfg = currency || globalActiveCurrency || DEFAULT_VND_CURRENCY
  const numVnd = Number(pricePerOneInVnd || 0)
  const rate = Number(cfg.rate || 1)

  if (rate > 10) {
    const per1kText = formatCurrencyAmount(numVnd * 1000, { unitPrice: true, currency: cfg })
    return { text: per1kText, perThousand: true }
  }

  const per1Text = formatCurrencyAmount(numVnd, { unitPrice: true, currency: cfg })
  return { text: per1Text, perThousand: false }
}
