export type SafeVideoEmbed =
  | { kind: "youtube"; videoId: string; src: string }
  | { kind: "iframe"; src: string }
  | { kind: "video"; src: string }

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{6,15}$/

function getIframeSource(value: string): string {
  const iframe = value.match(/<iframe\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/i)
  return iframe?.[2]?.trim() || value
}

export function parseSafeVideoEmbed(raw?: string | null): SafeVideoEmbed | null {
  const value = getIframeSource(String(raw || "").trim())
  if (!value) return null

  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (url.protocol !== "https:" || url.username || url.password) return null

  const host = url.hostname.toLowerCase()
  const youtubeHosts = new Set([
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "youtube-nocookie.com",
    "www.youtube-nocookie.com",
    "youtu.be",
    "www.youtu.be",
  ])
  if (youtubeHosts.has(host)) {
    const shortLinkId = host.endsWith("youtu.be")
      ? url.pathname.slice(1)
      : ""
    const pathId = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,15})$/)?.[1]
    const videoId =
      url.searchParams.get("v") ||
      pathId ||
      shortLinkId
    if (!videoId || !VIDEO_ID_PATTERN.test(videoId)) return null
    return {
      kind: "youtube",
      videoId,
      src: `https://www.youtube.com/embed/${videoId}`,
    }
  }

  if (host === "player.vimeo.com") {
    const videoId = url.pathname.match(/^\/video\/(\d+)\/?$/)?.[1]
    if (!videoId) return null
    return { kind: "iframe", src: `https://player.vimeo.com/video/${videoId}` }
  }

  if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) {
    return { kind: "video", src: url.toString() }
  }

  return null
}
