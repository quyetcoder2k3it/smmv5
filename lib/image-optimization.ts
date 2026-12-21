export function getUploadThumbnailUrl(
  src: string | null | undefined,
  _size = 64,
  _crop = false
): string {
  if (!src) return ""
  const trimmed = src.trim()
  if (!trimmed) return ""
  const base = (
    process.env.NEXT_PUBLIC_LARAVEL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.smmnew.top"
  ).replace(/\/+$/, "")

  if (trimmed.startsWith("data:")) {
    return trimmed
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const sourceUrl = new URL(trimmed)
      const backendUrl = new URL(base)
      const sourceIsLoopback = ["localhost", "127.0.0.1", "::1"].includes(
        sourceUrl.hostname
      )
      const sameBackendHost = sourceUrl.hostname === backendUrl.hostname

      // Laravel may generate an absolute URL from APP_URL (often localhost or
      // http behind a proxy). Keep the path, but use the browser-facing backend
      // origin configured for Next.js so uploaded avatars/logos remain reachable.
      if (
        sourceUrl.origin !== backendUrl.origin &&
        (sourceIsLoopback || sameBackendHost)
      ) {
        return `${base}${sourceUrl.pathname}${sourceUrl.search}${sourceUrl.hash}`
      }
    } catch {
      return trimmed
    }

    return trimmed
  }

  // Local Next.js public assets (e.g. /images/..., /pack/...)
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/pack/")) {
    return trimmed
  }

  // Laravel public/storage assets (with or without leading slash)
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`
  return `${base}${withSlash}`
}
