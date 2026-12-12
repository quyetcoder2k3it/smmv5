"use client"

import * as React from "react"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { cn } from "@/lib/utils"

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "iconify-icon": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          icon?: string
          width?: string | number
          height?: string | number
        },
        HTMLElement
      >
    }
  }
}

export interface AdminAttributeTag {
  name: string
  icon?: string | null
  iconType?: string | null
  style?: string
  styleType?: string
  customColor?: string | null
}

// Exact color palette matching Laravel Admin (admin-services-index.css)
const ADMIN_STYLE_COLORS: Record<string, { main: string; outlineText: string }> = {
  primary: { main: "#4680ff", outlineText: "#4680ff" },
  blue: { main: "#4680ff", outlineText: "#4680ff" },
  success: { main: "#10b981", outlineText: "#059669" },
  green: { main: "#10b981", outlineText: "#059669" },
  danger: { main: "#ef4444", outlineText: "#dc2626" },
  red: { main: "#ef4444", outlineText: "#dc2626" },
  rose: { main: "#ef4444", outlineText: "#dc2626" },
  warning: { main: "#f59e0b", outlineText: "#d97706" },
  amber: { main: "#f59e0b", outlineText: "#d97706" },
  yellow: { main: "#f59e0b", outlineText: "#d97706" },
  info: { main: "#0ea5e9", outlineText: "#0284c7" },
  cyan: { main: "#0ea5e9", outlineText: "#0284c7" },
  secondary: { main: "#64748b", outlineText: "#475569" },
  dark: { main: "#334155", outlineText: "#334155" },
  purple: { main: "#8b5cf6", outlineText: "#7c3aed" },
  fuchsia: { main: "#8b5cf6", outlineText: "#7c3aed" },
  pink: { main: "#ec4899", outlineText: "#db2777" },
  teal: { main: "#14b8a6", outlineText: "#0d9488" },
  orange: { main: "#f97316", outlineText: "#ea580c" },
}

export function parseAdminAttributes(raw?: string | null): AdminAttributeTag[] {
  const str = (raw || "").trim()
  if (!str) return []
  try {
    const parsed = JSON.parse(str)
    if (Array.isArray(parsed)) {
      return parsed
        .map((x) =>
          typeof x === "string"
            ? { name: x.trim() }
            : {
                name: String(x?.name || x?.label || "").trim(),
                icon: x?.icon ? String(x.icon).trim() : null,
                iconType: x?.iconType ? String(x.iconType).trim() : null,
                style: x?.style ? String(x.style) : undefined,
                styleType: x?.styleType ? String(x.styleType) : undefined,
                customColor: x?.customColor ? String(x.customColor).trim() : null,
              }
        )
        .filter((x) => x.name !== "")
    }
  } catch {
    return str
      .split(/[,|;]/)
      .map((x) => ({ name: x.trim() }))
      .filter((x) => x.name !== "")
  }
  return []
}

function getTagInlineStyle(tag: AdminAttributeTag): React.CSSProperties {
  const isOutline = (tag.styleType || "solid").toLowerCase() === "outline"
  const hasCustomHex = Boolean(tag.customColor && /^#[0-9A-Fa-f]{3,8}$/.test(tag.customColor))

  if (hasCustomHex) {
    const c = tag.customColor!
    if (isOutline) {
      return {
        backgroundColor: "transparent",
        border: `1px dashed ${c}`,
        color: c,
      }
    }
    return {
      backgroundColor: c,
      border: `1px solid ${c}`,
      color: "#ffffff",
    }
  }

  const preset =
    ADMIN_STYLE_COLORS[(tag.style || "secondary").toLowerCase()] ||
    ADMIN_STYLE_COLORS.secondary

  if (isOutline) {
    return {
      backgroundColor: "transparent",
      border: `1px dashed ${preset.main}`,
      color: preset.outlineText,
    }
  }

  return {
    backgroundColor: preset.main,
    border: `1px solid ${preset.main}`,
    color: "#ffffff",
  }
}

function renderTagIcon(tag: AdminAttributeTag): React.ReactNode {
  const icon = (tag.icon || "").trim()
  if (!icon) return null

  const type = (tag.iconType || "").toLowerCase()

  if (type === "image" || /^https?:\/\//i.test(icon) || icon.startsWith("/")) {
    const src = getUploadThumbnailUrl(icon, 24, false)
    if (!src) return null
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className="size-3.5 shrink-0 object-contain" />
    )
  }

  if (type === "iconify" || icon.includes(":")) {
    return (
      <iconify-icon
        icon={icon}
        width={13}
        height={13}
        className="inline-block shrink-0 align-middle"
      />
    )
  }

  if (
    type === "tabler" ||
    type === "class" ||
    icon.startsWith("ti ") ||
    icon.startsWith("ti-") ||
    icon.startsWith("fa ") ||
    icon.startsWith("fas ") ||
    icon.startsWith("far ") ||
    icon.startsWith("fab ") ||
    icon.startsWith("bi ")
  ) {
    const cls = icon.startsWith("ti-") ? `ti ${icon}` : icon
    return <i className={cn(cls, "text-[12px] leading-none")} aria-hidden="true" />
  }

  return <span className="text-[11px] leading-none">{icon}</span>
}

export function AdminAttributeBadges({
  attributes,
  inline = false,
  className,
}: {
  attributes?: string | null
  inline?: boolean
  className?: string
}) {
  const tags = React.useMemo(() => parseAdminAttributes(attributes), [attributes])
  if (tags.length === 0) return null

  const items = tags.map((tag, i) => (
    <span
      key={`${tag.name}-${i}`}
      style={getTagInlineStyle(tag)}
      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] leading-tight font-semibold"
    >
      {renderTagIcon(tag)}
      <span>{tag.name}</span>
    </span>
  ))

  if (inline) {
    return <>{items}</>
  }

  return <div className={cn("flex flex-wrap items-center gap-1.5", className)}>{items}</div>
}
