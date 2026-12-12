"use client"

import * as React from "react"
import { Drawer, Popover } from "antd"
import { CheckCircle2, CircleDollarSign, Languages, Search, X } from "lucide-react"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { cn } from "@/lib/utils"

interface LanguageOption {
  code: string
  country: string
  name: string
  label: string
}

interface CurrencyOption {
  code: string
  country: string
  symbol: string
  name: string
}

const LANGUAGES: LanguageOption[] = [
  { code: "vi", country: "vn", name: "Tiếng Việt", label: "Vietnamese" },
  { code: "en", country: "us", name: "English", label: "English" },
  { code: "zh-CN", country: "cn", name: "中文 (简体)", label: "Chinese" },
  { code: "zh-TW", country: "tw", name: "中文 (繁體)", label: "Traditional Chinese" },
  { code: "ja", country: "jp", name: "日本語", label: "Japanese" },
  { code: "ko", country: "kr", name: "한국어", label: "Korean" },
  { code: "th", country: "th", name: "ไทย", label: "Thai" },
  { code: "id", country: "id", name: "Bahasa Indonesia", label: "Indonesian" },
  { code: "ms", country: "my", name: "Bahasa Melayu", label: "Malay" },
  { code: "fr", country: "fr", name: "Français", label: "French" },
  { code: "de", country: "de", name: "Deutsch", label: "German" },
  { code: "es", country: "es", name: "Español", label: "Spanish" },
  { code: "pt", country: "br", name: "Português", label: "Portuguese" },
  { code: "ru", country: "ru", name: "Русский", label: "Russian" },
  { code: "it", country: "it", name: "Italiano", label: "Italian" },
  { code: "ar", country: "sa", name: "العربية", label: "Arabic" },
  { code: "hi", country: "in", name: "हिन्दी", label: "Hindi" },
  { code: "tr", country: "tr", name: "Türkçe", label: "Turkish" },
  { code: "uk", country: "ua", name: "Українська", label: "Ukrainian" },
  { code: "ur", country: "pk", name: "اردو", label: "Urdu" },
  { code: "uz", country: "uz", name: "O'zbekcha", label: "Uzbek" },
  { code: "cy", country: "gb", name: "Cymraeg", label: "Welsh" },
  { code: "xh", country: "za", name: "isiXhosa", label: "Xhosa" },
  { code: "yi", country: "il", name: "ייִדיש", label: "Yiddish" },
  { code: "yo", country: "ng", name: "Yorùbá", label: "Yoruba" },
  { code: "km", country: "kh", name: "ភាសាខ្មែរ", label: "Khmer" },
  { code: "lo", country: "la", name: "ລາວ", label: "Lao" },
  { code: "tl", country: "ph", name: "Filipino", label: "Filipino" },
  { code: "pl", country: "pl", name: "Polski", label: "Polish" },
  { code: "nl", country: "nl", name: "Nederlands", label: "Dutch" },
]

const CURRENCY_COUNTRY_MAP: Record<string, string> = {
  VND: "vn",
  USD: "us",
  EUR: "eu",
  CNY: "cn",
  JPY: "jp",
  KRW: "kr",
  THB: "th",
  GBP: "gb",
  RUB: "ru",
  IDR: "id",
  SGD: "sg",
  AUD: "au",
  CAD: "ca",
  MYR: "my",
  PHP: "ph",
  INR: "in",
  KHR: "kh",
  LAK: "la",
  USDT: "us",
}

const DEFAULT_CURRENCIES: CurrencyOption[] = [
  { code: "VND", country: "vn", symbol: "VND", name: "Việt Nam Đồng" },
  { code: "USD", country: "us", symbol: "$", name: "US Dollar" },
  { code: "EUR", country: "eu", symbol: "€", name: "Euro" },
  { code: "CNY", country: "cn", symbol: "¥", name: "Chinese Yuan" },
  { code: "JPY", country: "jp", symbol: "¥", name: "Japanese Yen" },
  { code: "KRW", country: "kr", symbol: "₩", name: "Korean Won" },
  { code: "THB", country: "th", symbol: "฿", name: "Thai Baht" },
  { code: "GBP", country: "gb", symbol: "£", name: "British Pound" },
  { code: "RUB", country: "ru", symbol: "₽", name: "Russian Ruble" },
  { code: "IDR", country: "id", symbol: "Rp", name: "Indonesian Rupiah" },
  { code: "SGD", country: "sg", symbol: "S$", name: "Singapore Dollar" },
]

function setGoogleTranslateCookie(langCode: string) {
  if (typeof document === "undefined") return
  const host = window.location.hostname
  if (langCode === "vi") {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${host};`
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${host};`
  } else {
    const val = `/vi/${langCode}`
    document.cookie = `googtrans=${val}; path=/;`
    if (host.includes(".")) {
      document.cookie = `googtrans=${val}; path=/; domain=.${host};`
    }
  }
}

export function LocaleCurrencySwitcher() {
  const messageApi = useNotify()
  const { currencies: adminCurrencies, activeCurrency, setCurrencyCode } = useCurrency()
  const [open, setOpen] = React.useState(false)
  const [isMobile, setIsMobile] = React.useState(false)
  const [tab, setTab] = React.useState<"lang" | "currency">("lang")
  const [search, setSearch] = React.useState("")
  const [lang, setLang] = React.useState("vi")

  const currency = activeCurrency.code

  const currenciesList = React.useMemo<CurrencyOption[]>(() => {
    if (adminCurrencies && adminCurrencies.length > 0) {
      return adminCurrencies.map((c) => ({
        code: c.code,
        name: c.name,
        symbol: c.symbol_left || c.symbol_right || c.code,
        country: CURRENCY_COUNTRY_MAP[c.code.toUpperCase()] || "un",
      }))
    }
    return DEFAULT_CURRENCIES
  }, [adminCurrencies])

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)")
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  React.useEffect(() => {
    const savedLang = localStorage.getItem("app_lang") || "vi"
    setLang(savedLang)

    // Load Google Translate silently only if user has chosen a non-Vietnamese language
    if (savedLang !== "vi" && !document.getElementById("google-translate-script")) {
      const w = window as unknown as Record<string, unknown>
      w.googleTranslateElementInit = () => {
        const googleObj = w.google as
          | { translate?: { TranslateElement?: new (cfg: Record<string, unknown>, id: string) => void } }
          | undefined
        if (googleObj?.translate?.TranslateElement) {
          new googleObj.translate.TranslateElement(
            { pageLanguage: "vi", autoDisplay: false },
            "google_translate_hidden"
          )
        }
      }
      const script = document.createElement("script")
      script.id = "google-translate-script"
      script.src =
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
      script.async = true
      document.body.appendChild(script)
    }
  }, [])

  const activeLang = React.useMemo(
    () => LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0],
    [lang]
  )

  const filteredLanguages = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return LANGUAGES
    return LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.label.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    )
  }, [search])

  const filteredCurrencies = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return currenciesList
    return currenciesList.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    )
  }, [search, currenciesList])

  function handleSelectLang(item: LanguageOption) {
    setLang(item.code)
    localStorage.setItem("app_lang", item.code)
    setGoogleTranslateCookie(item.code)
    setOpen(false)
    messageApi.success(`Đã chuyển ngôn ngữ sang ${item.name}`)
    // Trigger Google Translate refresh cleanly
    window.location.reload()
  }

  function handleSelectCurrency(item: CurrencyOption) {
    setCurrencyCode(item.code)
    setOpen(false)
    messageApi.success(`Đã chuyển tiền tệ sang ${item.code}`)
  }

  const popoverContent = (
    <div className={cn(isMobile ? "w-full" : "w-[330px] max-w-[calc(100vw-36px)]")}>
      {/* 2 Tabs: Ngôn ngữ | Tiền tệ */}
      <div className="grid grid-cols-2 border-b border-slate-100 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => {
            setTab("lang")
            setSearch("")
          }}
          className={cn(
            "flex items-center justify-center gap-1.5 border-b-2 pb-2.5 text-[13px] font-semibold transition-colors",
            tab === "lang"
              ? "border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          )}
        >
          <Languages className="size-4" />
          <span>Ngôn ngữ</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("currency")
            setSearch("")
          }}
          className={cn(
            "flex items-center justify-center gap-1.5 border-b-2 pb-2.5 text-[13px] font-semibold transition-colors",
            tab === "currency"
              ? "border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          )}
        >
          <CircleDollarSign className="size-4" />
          <span>Tiền tệ</span>
        </button>
      </div>

      {/* Search Box */}
      <div className="mt-3 mb-2">
        <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 transition-all focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-white/10 dark:bg-[#1b1c22]">
          <Search className="size-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === "lang" ? "Tìm kiếm ngôn ngữ..." : "Tìm kiếm tiền tệ..."}
            className="w-full min-w-0 bg-transparent text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Options List */}
      <div className={cn("space-y-0.5 overflow-y-auto pr-0.5", isMobile ? "max-h-[52vh]" : "max-h-[300px]")}>
        {tab === "lang" ? (
          filteredLanguages.length > 0 ? (
            filteredLanguages.map((item) => {
              const selected = item.code === lang
              const shortCode = item.code.split("-")[0].toUpperCase()
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleSelectLang(item)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors",
                    selected
                      ? "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.04]"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://flagcdn.com/w40/${item.country}.png`}
                      alt={item.name}
                      className="size-6 shrink-0 rounded-full object-cover ring-1 ring-black/10"
                    />
                    <span
                      className={cn(
                        "truncate text-[13.5px]",
                        selected ? "font-bold" : "font-medium"
                      )}
                    >
                      {item.name}
                    </span>
                  </span>

                  <span className="ml-2 flex shrink-0 items-center gap-1.5">
                    <span
                      className={cn(
                        "font-mono text-[11.5px] font-semibold",
                        selected ? "text-blue-600 dark:text-blue-400" : "text-slate-400"
                      )}
                    >
                      {shortCode}
                    </span>
                    {selected && <CheckCircle2 className="size-4 text-blue-600 dark:text-blue-400" />}
                  </span>
                </button>
              )
            })
          ) : (
            <div className="py-8 text-center text-[12.5px] text-slate-400">
              Không tìm thấy ngôn ngữ phù hợp
            </div>
          )
        ) : filteredCurrencies.length > 0 ? (
          filteredCurrencies.map((item) => {
            const selected = item.code === currency
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelectCurrency(item)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors",
                  selected
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.04]"
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://flagcdn.com/w40/${item.country}.png`}
                    alt={item.code}
                    className="size-6 shrink-0 rounded-full object-cover ring-1 ring-black/10"
                  />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block truncate text-[13.5px]",
                        selected ? "font-bold" : "font-medium"
                      )}
                    >
                      {item.name}
                    </span>
                  </span>
                </span>

                <span className="ml-2 flex shrink-0 items-center gap-1.5">
                  <span
                    className={cn(
                      "font-mono text-[11.5px] font-semibold",
                      selected ? "text-blue-600 dark:text-blue-400" : "text-slate-400"
                    )}
                  >
                    {item.code} ({item.symbol})
                  </span>
                  {selected && <CheckCircle2 className="size-4 text-blue-600 dark:text-blue-400" />}
                </span>
              </button>
            )
          })
        ) : (
          <div className="py-8 text-center text-[12.5px] text-slate-400">
            Không tìm thấy tiền tệ phù hợp
          </div>
        )}
      </div>
    </div>
  )

  const triggerButton = (
    <button
      type="button"
      onClick={isMobile ? () => setOpen(true) : undefined}
      aria-label="Chọn ngôn ngữ & tiền tệ"
      title={`${activeLang.name} • ${currency}`}
      className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200/80 bg-white shadow-2xs transition-all hover:border-blue-300 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#15171c] dark:hover:border-white/20 dark:hover:bg-[#1b1c22]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://flagcdn.com/w40/${activeLang.country}.png`}
        alt={activeLang.name}
        className="size-5.5 rounded-full object-cover ring-1 ring-black/10"
      />
    </button>
  )

  return (
    <>
      <div id="google_translate_hidden" className="hidden" />
      {isMobile ? (
        <>
          {triggerButton}
          <Drawer
            placement="bottom"
            open={open}
            onClose={() => {
              setOpen(false)
              setSearch("")
            }}
            closable={false}
            size="default"
            styles={{
              wrapper: { height: "auto", maxHeight: "78vh" },
              body: { padding: "12px 16px 20px" },
              section: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
            }}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-white/15" />
            {popoverContent}
          </Drawer>
        </>
      ) : (
        <Popover
          content={popoverContent}
          trigger="click"
          placement="bottomRight"
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            if (!next) setSearch("")
          }}
        >
          {triggerButton}
        </Popover>
      )}
    </>
  )
}
