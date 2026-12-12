export function getUploadThumbnailUrl(
  src: string | null | undefined,
  _size = 64,
  _crop = false
): string {
  if (!src) return ""
  const trimmed = src.trim()
  if (!trimmed) return ""
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed
  }
  const base = (
    process.env.NEXT_PUBLIC_LARAVEL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "")

  // Local Next.js public assets (e.g. /images/..., /pack/...)
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/pack/")) {
    return trimmed
  }

  // Laravel public/storage assets (with or without leading slash)
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`
  return `${base}${withSlash}`
}
