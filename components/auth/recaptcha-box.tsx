"use client"

import * as React from "react"
import { useTheme } from "@/components/theme-provider"

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void
      render: (
        container: HTMLElement,
        params: {
          sitekey: string
          theme?: "light" | "dark"
          callback?: (token: string) => void
          "expired-callback"?: () => void
          "error-callback"?: () => void
        }
      ) => number
      reset: (widgetId?: number) => void
    }
  }
}

interface RecaptchaBoxProps {
  siteKey: string
  onChange: (token: string) => void
  resetSignal?: number
}

export function RecaptchaBox({ siteKey, onChange, resetSignal = 0 }: RecaptchaBoxProps) {
  const { resolvedTheme } = useTheme()
  const containerRef = React.useRef<HTMLDivElement>(null)
  const widgetIdRef = React.useRef<number | null>(null)
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange

  React.useEffect(() => {
    if (!siteKey) return

    let cancelled = false

    function renderWidget() {
      if (cancelled || !containerRef.current || !window.grecaptcha) return
      window.grecaptcha.ready(() => {
        if (cancelled || !containerRef.current || !window.grecaptcha) return
        if (widgetIdRef.current !== null) return
        containerRef.current.innerHTML = ""
        widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
          sitekey: siteKey,
          theme: resolvedTheme === "dark" ? "dark" : "light",
          callback: (token: string) => onChangeRef.current(token),
          "expired-callback": () => onChangeRef.current(""),
          "error-callback": () => onChangeRef.current(""),
        })
      })
    }

    if (window.grecaptcha) {
      renderWidget()
    } else {
      const existing = document.getElementById("google-recaptcha-script") as HTMLScriptElement | null
      if (!existing) {
        const script = document.createElement("script")
        script.id = "google-recaptcha-script"
        script.src = "https://www.google.com/recaptcha/api.js?render=explicit"
        script.async = true
        script.defer = true
        script.onload = renderWidget
        document.head.appendChild(script)
      } else {
        const timer = window.setInterval(() => {
          if (window.grecaptcha) {
            window.clearInterval(timer)
            renderWidget()
          }
        }, 200)
        return () => {
          cancelled = true
          window.clearInterval(timer)
        }
      }
    }

    return () => {
      cancelled = true
    }
  }, [siteKey, resolvedTheme])

  React.useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.grecaptcha) {
      try {
        window.grecaptcha.reset(widgetIdRef.current)
      } catch {
        // ignore
      }
    }
  }, [resetSignal])

  if (!siteKey) return null

  return (
    <div className="flex justify-center py-1">
      <div ref={containerRef} />
    </div>
  )
}
