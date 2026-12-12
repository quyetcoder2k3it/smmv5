import { cookies, headers } from "next/headers"

export const AUTH_COOKIE_NAME = "smmv5_token"

export function getLaravelBaseUrl(): string {
  return (
    process.env.LARAVEL_API_URL ||
    process.env.NEXT_PUBLIC_LARAVEL_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "")
}

export async function getRequestHostDomain(): Promise<string> {
  try {
    const h = await headers()
    const raw = h.get("x-forwarded-host") || h.get("host") || "localhost"
    return raw.split(",")[0].trim().replace(/:\d+$/, "").replace(/^www\./i, "").toLowerCase()
  } catch {
    return "localhost"
  }
}

export async function getAuthTokenFromCookies(): Promise<string | null> {
  try {
    const store = await cookies()
    return store.get(AUTH_COOKIE_NAME)?.value || null
  } catch {
    return null
  }
}

export async function laravelFetch<T = unknown>(
  path: string,
  options: RequestInit & { token?: string | null; domain?: string } = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const baseUrl = getLaravelBaseUrl()
  const cleanPath = path.startsWith("/") ? path : `/${path}`
  const url = `${baseUrl}${cleanPath}`

  const token = options.token !== undefined ? options.token : await getAuthTokenFromCookies()
  const domain = options.domain || (await getRequestHostDomain())

  const reqHeaders = new Headers(options.headers || {})
  reqHeaders.set("Accept", "application/json")
  reqHeaders.set("X-Site-Domain", domain)
  if (token) {
    reqHeaders.set("Authorization", `Bearer ${token}`)
  }
  if (options.body && !(options.body instanceof FormData) && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json")
  }

  const res = await fetch(url, {
    ...options,
    headers: reqHeaders,
    cache: "no-store",
    signal: options.signal || AbortSignal.timeout(5000),
  })

  let data: unknown = null
  const text = await res.text()
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { error: text || `HTTP ${res.status}` }
  }

  return {
    ok: res.ok,
    status: res.status,
    data: data as T,
  }
}
