"use client"

export const AUTH_COOKIE_NAME = "smmv5_token"

const CACHEABLE_GET_PATHS = new Set([
  "/api/v2/settings/public",
  "/api/v2/currencies",
  "/api/v2/services",
  "/api/v2/auth/me",
  "/api/v2/dashboard",
])
const SERVICE_CATALOG_CACHE_TTL_MS = 5 * 60 * 1000

interface CachedEntry {
  expiresAt: number
  status: number
  contentType: string
  bodyText: string
}

const getCache = new Map<string, CachedEntry>()
const inFlight = new Map<string, Promise<CachedEntry>>()

export function clearLaravelApiCache(): void {
  getCache.clear()
  inFlight.clear()
}

export function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_LARAVEL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "")
}

export function getClientToken(): string | null {
  if (typeof document === "undefined") return null
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${AUTH_COOKIE_NAME}=`))
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null
}

export function setClientToken(token: string | null): void {
  clearLaravelApiCache()
  if (typeof document === "undefined") return
  if (!token) {
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`
    return
  }
  const maxAge = 60 * 60 * 24 * 7 // 7 days
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`
}

function buildResponseFromCache(entry: CachedEntry): Response {
  return new Response(entry.bodyText, {
    status: entry.status,
    headers: { "Content-Type": entry.contentType },
  })
}

/**
 * Direct fetch to Laravel Backend API (no Next.js API proxy needed).
 * Deduplicates simultaneous GET calls to shared endpoints (/settings/public, /auth/me, /services, /currencies, /dashboard).
 */
export async function laravelApiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const base = getApiBaseUrl()
  let cleanPath = path.startsWith("/") ? path : `/${path}`

  if (!cleanPath.startsWith("/api/")) {
    cleanPath = `/api/v2${cleanPath}`
  }

  const method = (init.method || "GET").toUpperCase()
  const pathOnly = cleanPath.split("?")[0]
  const token = getClientToken()

  if (method !== "GET" && method !== "HEAD") {
    clearLaravelApiCache()
  }

  const shouldDedupe = method === "GET" && CACHEABLE_GET_PATHS.has(pathOnly)
  const cacheKey = `${cleanPath}::${token || "guest"}`

  if (shouldDedupe) {
    const cached = getCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) {
      return buildResponseFromCache(cached)
    }

    const pending = inFlight.get(cacheKey)
    if (pending) {
      const entry = await pending
      return buildResponseFromCache(entry)
    }
  }

  const headers = new Headers(init.headers || {})
  headers.set("Accept", "application/json")
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`)
  }
  if (typeof window !== "undefined" && !headers.has("X-Site-Domain")) {
    headers.set("X-Site-Domain", window.location.hostname.replace(/^www\./i, ""))
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const doFetch = async (): Promise<Response> =>
    fetch(`${base}${cleanPath}`, {
      ...init,
      headers,
      cache: init.cache ?? "no-store",
    })

  if (!shouldDedupe) {
    return doFetch()
  }

  const promise = doFetch()
    .then(async (res) => {
      const bodyText = await res.text()
      let cacheTtlMs = res.ok ? 8000 : 1000
      if (res.ok && pathOnly === "/api/v2/services") {
        cacheTtlMs = SERVICE_CATALOG_CACHE_TTL_MS
      }
      const entry: CachedEntry = {
        expiresAt: Date.now() + cacheTtlMs,
        status: res.status,
        contentType: res.headers.get("content-type") || "application/json",
        bodyText,
      }
      if (res.ok) {
        getCache.set(cacheKey, entry)
      }
      return entry
    })
    .finally(() => {
      inFlight.delete(cacheKey)
    })

  inFlight.set(cacheKey, promise)
  const entry = await promise
  return buildResponseFromCache(entry)
}

export async function laravelApiJson<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const res = await laravelApiFetch(path, init)
  const text = await res.text()
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { error: text || `HTTP ${res.status}` }
  }
  return { ok: res.ok, status: res.status, data: data as T }
}
