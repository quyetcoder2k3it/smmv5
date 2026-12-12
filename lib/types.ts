import { formatCurrencyAmount, formatServerRateWithSuffix } from "./currency"

export interface SessionUser {
  id: number
  name: string
  username: string
  email: string
  role: "user" | "ctv" | "agency" | "distributor" | "admin"
  level?: string
  level_display_name?: string
  balance: number
  total_deposited: number
  total_spent: number
  affiliate_balance: number
  referral_code: string
  api_token: string
  avatar_url?: string | null
  status: "active" | "banned"
  created_at: string
}

export type SessionUserSummary = Pick<
  SessionUser,
  | "name"
  | "username"
  | "email"
  | "role"
  | "level"
  | "level_display_name"
  | "balance"
  | "total_deposited"
  | "avatar_url"
>

/**
 * Formats an amount stored in VND using the currently active Admin-configured currency.
 */
export function formatVnd(amount: number | string | null | undefined): string {
  return formatCurrencyAmount(amount)
}

/**
 * Formats a small unit price (e.g. price per 1 interaction) using the active currency,
 * automatically preserving enough decimal precision when converted to USD/EUR/etc.
 */
export function formatUnitPrice(amount: number | string | null | undefined): string {
  return formatCurrencyAmount(amount, { unitPrice: true })
}

/**
 * Formats a server price with "/1" for VND or "/1K" for USD/EUR/etc. (no ugly leading zeros).
 */
export function formatServerPriceBadge(amount: number | string | null | undefined): string {
  return formatServerRateWithSuffix(amount).text
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "-"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString("vi-VN", {
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}
