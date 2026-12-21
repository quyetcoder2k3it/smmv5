"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

export type ThemeValue = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

interface ThemeContextValue {
  theme: ThemeValue
  resolvedTheme: ResolvedTheme
  systemTheme: ResolvedTheme
  setTheme: (next: ThemeValue | ((prev: ThemeValue) => ThemeValue)) => void
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "system",
  resolvedTheme: "light",
  systemTheme: "light",
  setTheme: () => {},
})

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function applyThemeClass(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(resolved)
  root.style.colorScheme = resolved
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
}: {
  children: React.ReactNode
  defaultTheme?: ThemeValue
}) {
  const pathname = usePathname()
  const isAdmin = Boolean(pathname?.startsWith("/admin"))
  const storageKey = isAdmin ? "admin_theme" : "client_theme"

  const [theme, setThemeState] = React.useState<ThemeValue>(defaultTheme)
  const [systemTheme, setSystemTheme] = React.useState<ResolvedTheme>("light")

  React.useEffect(() => {
    const sys = getSystemTheme()
    setSystemTheme(sys)

    const saved = (localStorage.getItem(storageKey) ||
      localStorage.getItem("theme")) as ThemeValue | null
    const initial: ThemeValue =
      saved === "light" || saved === "dark" || saved === "system" ? saved : defaultTheme
    setThemeState(initial)
    applyThemeClass(initial === "system" ? sys : initial)

    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onSystemChange = (e: MediaQueryListEvent) => {
      const nextSys: ResolvedTheme = e.matches ? "dark" : "light"
      setSystemTheme(nextSys)
      const current = (localStorage.getItem(storageKey) as ThemeValue | null) || defaultTheme
      if (current === "system") {
        applyThemeClass(nextSys)
      }
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key !== storageKey) return
      const nextVal = (e.newValue as ThemeValue | null) || defaultTheme
      if (nextVal === "light" || nextVal === "dark" || nextVal === "system") {
        setThemeState(nextVal)
        applyThemeClass(nextVal === "system" ? getSystemTheme() : nextVal)
      }
    }

    mq.addEventListener("change", onSystemChange)
    window.addEventListener("storage", onStorage)
    return () => {
      mq.removeEventListener("change", onSystemChange)
      window.removeEventListener("storage", onStorage)
    }
  }, [defaultTheme, storageKey])

  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme

  const setTheme = React.useCallback(
    (next: ThemeValue | ((prev: ThemeValue) => ThemeValue)) => {
      setThemeState((prev) => {
        const value = typeof next === "function" ? next(prev) : next
        if (typeof window !== "undefined") {
          localStorage.setItem(storageKey, value)
        }
        applyThemeClass(value === "system" ? getSystemTheme() : value)
        return value
      })
    },
    [storageKey]
  )

  const value = React.useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, systemTheme, setTheme }),
    [theme, resolvedTheme, systemTheme, setTheme]
  )

  return (
    <ThemeContext.Provider value={value}>
      <ThemeHotkey />
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return React.useContext(ThemeContext)
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (!event.key || event.key.toLowerCase() !== "d") return
      if (isTypingTarget(event.target)) return
      setTheme(resolvedTheme === "dark" ? "light" : "dark")
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [resolvedTheme, setTheme])

  return null
}
