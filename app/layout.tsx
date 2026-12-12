import type { Metadata, Viewport } from "next"
import Script from "next/script"
import { Analytics } from "@vercel/analytics/next"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { AntdProvider } from "@/components/providers/antd-provider"
import { CurrencyProvider } from "@/components/providers/currency-provider"
import {
  buildJsonLdSchemas,
  buildRootMetadata,
  getSiteSeoConfig,
} from "@/lib/seo"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const dynamic = "force-dynamic"

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteSeoConfig()
  return buildRootMetadata(cfg)
}

function serializeJsonLd(value: unknown): string {
  return (JSON.stringify(value) ?? "null")
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029")
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cfg = await getSiteSeoConfig()
  const { allSchemas } = buildJsonLdSchemas(cfg)

  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <head>
        {cfg.hasCustomFavicon && (
          <>
            <link rel="icon" href={cfg.faviconUrl} />
            <link rel="shortcut icon" href={cfg.faviconUrl} />
            <link rel="apple-touch-icon" href={cfg.faviconUrl} />
          </>
        )}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.31.0/dist/tabler-icons.min.css"
        />
      </head>
      <body>
        <Script
          src="https://code.iconify.design/iconify-icon/2.1.0/iconify-icon.min.js"
          strategy="afterInteractive"
        />
        {allSchemas.map((schema, idx) => (
          <script
            key={idx}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
          />
        ))}
        <ThemeProvider>
          <AntdProvider>
            <CurrencyProvider>{children}</CurrencyProvider>
          </AntdProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
