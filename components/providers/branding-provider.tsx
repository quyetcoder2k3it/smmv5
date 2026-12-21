"use client"

import * as React from "react"
import { laravelApiFetch } from "@/lib/api-client"

export interface SiteBranding {
  siteName: string
  logo: string | null
  favicon: string | null
  hasProducts: boolean
  childPanelEnabled: boolean
}

const DEFAULT_BRANDING: SiteBranding = {
  siteName: "SMMV5",
  logo: null,
  favicon: null,
  hasProducts: false,
  childPanelEnabled: false,
}

const BrandingContext = React.createContext<SiteBranding>(DEFAULT_BRANDING)

export function BrandingProvider({
  children,
  initialBranding,
}: {
  children: React.ReactNode
  initialBranding?: Partial<SiteBranding>
}) {
  const [branding, setBranding] = React.useState<SiteBranding>(() => ({
    siteName: initialBranding?.siteName || DEFAULT_BRANDING.siteName,
    logo: initialBranding?.logo || null,
    favicon: initialBranding?.favicon || null,
    hasProducts: Boolean(initialBranding?.hasProducts),
    childPanelEnabled: Boolean(initialBranding?.childPanelEnabled),
  }))

  React.useEffect(() => {
    const loadBranding = () => {
      laravelApiFetch("/settings/public", { cache: "no-store" })
        .then((r) => r.json())
        .then(
          (d: {
            branding?: {
              site_name?: string | null
              logo?: string | null
              logo_dark?: string | null
              favicon?: string | null
            }
            features?: {
              has_products?: boolean
              child_panel_enabled?: boolean
            }
          }) => {
            setBranding((prev) => ({
              siteName: d.branding?.site_name || prev.siteName,
              logo: d.branding?.logo_dark || d.branding?.logo || prev.logo,
              favicon: d.branding?.favicon || prev.favicon,
              hasProducts:
                d.features?.has_products !== undefined
                  ? Boolean(d.features.has_products)
                  : prev.hasProducts,
              childPanelEnabled:
                d.features?.child_panel_enabled !== undefined
                  ? Boolean(d.features.child_panel_enabled)
                  : prev.childPanelEnabled,
            }))
          }
        )
        .catch(() => {})
    }

    loadBranding()
    window.addEventListener("app:branding-updated", loadBranding)
    return () => window.removeEventListener("app:branding-updated", loadBranding)
  }, [])

  return (
    <BrandingContext.Provider value={branding}>{children}</BrandingContext.Provider>
  )
}

export function useBranding(): SiteBranding {
  return React.useContext(BrandingContext)
}
