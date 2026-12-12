"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { Copy, Info, AlertTriangle, Upload, X, Image as ImageIcon } from "lucide-react"

export interface SiteSettings {
  id: number
  main_site: boolean
  domain: string
  // SEO & Thông tin
  site_name: string
  seo_title: string
  site_author: string
  custom_auth_template: string
  site_description: string
  site_keywords: string
  custom_script_header: string
  custom_script_body: string
  custom_script_footer: string
  // Hình ảnh
  logo_url: string | null
  banner_url: string | null
  favicon_url: string | null
  // Social SEO
  og_title: string
  og_description: string
  og_image_url: string | null
  twitter_card: string
  twitter_title: string
  twitter_description: string
  twitter_image_url: string | null
  // Contact
  admin_name: string
  admin_email: string
  admin_phone: string
  admin_facebook: string
  admin_zalo: string
  admin_telegram: string
  // reCAPTCHA
  recaptcha_enabled: boolean
  recaptcha_site_key: string
  recaptcha_secret_key: string
  // SMTP & Resend
  smtp_enabled: boolean
  smtp_host: string
  smtp_port: string
  smtp_username: string
  smtp_password: string
  smtp_encryption: string
  smtp_from_address: string
  smtp_from_name: string
  resend_enabled: boolean
  resend_api_key: string
  resend_webhook_secret: string
  // Google
  google_login_enabled: boolean
  google_client_id: string
  google_client_secret: string
  // Zalo Login
  zalo_login_enabled: boolean
  zalo_app_id: string
  zalo_secret_key: string
  // Connection
  telegram_enabled: boolean
  telegram_bot_token: string
  telegram_chat_id: string
  zalo_enabled: boolean
  zalo_bot_token: string
  zalo_chat_id: string
  zalo_webhook_url: string
  zalo_webhook_secret_token: string
  // Security
  maintenance_enabled: boolean
  max_maintenance_login_attempts_ip: number
  max_login_attempts_ip: number
  max_login_attempts_account: number
  max_api_key_attempts_ip: number
  max_2fa_attempts_ip: number
  max_otp_attempts_ip: number
  max_deposit_attempts_ip: number
  max_password_reset_attempts_ip: number
  max_api_whitelist_attempts_ip: number
  max_register_accounts_per_ip: string
  cron_job_secret: string
  max_admin_panel_attempts_ip: number
  admin_single_ip: boolean
  admin_single_device: boolean
  client_single_device: boolean
  email_verification_required: boolean
  terms_acceptance_required: boolean
  payment_pin_required: boolean
  // Widget
  support_popup_enabled: boolean
  // USD rate
  usd_exchange_rate: number
  // FPAYAZ
  fpayaz_key: string
  fpayaz_secret_key: string
  // Notifications group
  alert_notification_enabled: boolean
  alert_notification: string
  modal_notification_enabled: boolean
  modal_notification: string
  // Custom theme
  enable_landing_page: boolean
  landing_page_theme: string
  mobile_footer_enabled: boolean
  // Terms
  terms_of_service: string
}

export interface TelegramTemplateItem {
  type: string
  label: string
  variables: string
  template: string
  enabled: boolean
}

export interface SystemUrls {
  origin: string
  google_callback: string
  zalo_callback: string
  fpayaz_webhook: string
  resend_webhook: string
  zalo_webhook_default: string
  cron_example_base: string
  current_version: string
}

export interface ImageFiles {
  logo: File | null
  banner: File | null
  favicon: File | null
  og_image: File | null
  twitter_image: File | null
}

export const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

export const TEXTAREA_CLASS =
  "w-full rounded-xl border border-[#DBE0E5] bg-white p-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

export const LABEL_CLASS = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"
export const HINT_CLASS = "mt-1 block text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]"

export const CARD_CLASS =
  "overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]"

export function SectionHeader({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
      <Icon className="size-4.5 text-[#4680FF]" />
      <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">{title}</h2>
    </div>
  )
}

export function AlertBox({
  tone = "info",
  children,
}: {
  tone?: "info" | "warning" | "success" | "danger"
  children: React.ReactNode
}) {
  const styles = {
    info: "border-[#4680FF]/30 bg-[#4680FF]/8 text-[#1D4ED8] dark:text-[#93C5FD]",
    warning: "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FCD34D]",
    success: "border-[#2CA87F]/35 bg-[#2CA87F]/10 text-[#047857] dark:text-[#6EE7B7]",
    danger: "border-[#EF4444]/35 bg-[#EF4444]/10 text-[#B91C1C] dark:text-[#FCA5A5]",
  }
  const Icon = tone === "warning" || tone === "danger" ? AlertTriangle : Info
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border border-dashed p-3.5 text-[12.5px] leading-relaxed ${styles[tone]}`}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export function SwitchField({
  id,
  label,
  checked,
  onChange,
  description,
  statusText,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  description?: string
  statusText?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-3 select-none">
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
            checked ? "bg-[#4680FF]" : "bg-[#CBD5E1] dark:bg-[#3E4853]"
          }`}
        >
          <span
            className={`inline-block size-4.5 transform rounded-full bg-white shadow transition-transform ${
              checked ? "translate-x-5.5" : "translate-x-1"
            }`}
          />
        </button>
        <span className="text-[13px] font-semibold text-[#1D2630] dark:text-white">
          {label}
          {statusText && <span className="ml-1.5 font-normal text-[#5B6B79] dark:text-[#8996A4]">({statusText})</span>}
        </span>
      </label>
      {description && <p className={HINT_CLASS}>{description}</p>}
    </div>
  )
}

export function CopyUrlField({
  label,
  value,
  hint,
  onCopy,
}: {
  label: string
  value: string
  hint?: string
  onCopy: (text: string) => void
}) {
  return (
    <div>
      <label className={LABEL_CLASS}>{label}</label>
      <div className="flex gap-2">
        <input readOnly value={value} className={`${FIELD_CLASS} bg-[#F8FAFC] font-mono text-[12px] dark:bg-[#131920]`} />
        <button
          type="button"
          onClick={() => onCopy(value)}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3 text-[12px] font-semibold text-[#1D2630] hover:bg-[#F8FAFC] dark:border-[#3E4853] dark:text-white dark:hover:bg-[#26323E]"
        >
          <Copy className="size-3.5" /> Sao chép
        </button>
      </div>
      {hint && <span className={HINT_CLASS}>{hint}</span>}
    </div>
  )
}

export function ImageUploadBox({
  label,
  currentUrl,
  file,
  onFileChange,
  smallPreview,
  emptyLabel,
}: {
  label: string
  currentUrl: string | null
  file: File | null
  onFileChange: (f: File | null) => void
  smallPreview?: boolean
  emptyLabel?: string
}) {
  const [objectUrl, setObjectUrl] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!file) {
      setObjectUrl(null)
      return
    }
    const url = URL.createObjectURL(file)
    setObjectUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const previewUrl = objectUrl || currentUrl
  const inputId = React.useId()

  return (
    <div>
      <label className={LABEL_CLASS}>{label}</label>
      <label
        htmlFor={inputId}
        className="mb-2 flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-[#DBE0E5] bg-[#F8FAFC] px-3 py-2.5 text-[12.5px] transition hover:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920]"
      >
        <span className="flex items-center gap-2 truncate font-medium text-[#4680FF]">
          <Upload className="size-4 shrink-0" />
          <span className="truncate">{file ? file.name : "Chọn ảnh để tải lên..."}</span>
        </span>
        {file && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              onFileChange(null)
            }}
            className="text-[#EF4444]"
            title="Bỏ chọn"
          >
            <X className="size-4" />
          </button>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/*,.ico"
        className="hidden"
        onChange={(e) => onFileChange(e.target.files?.[0] || null)}
      />
      <div className="flex min-h-[112px] items-center justify-center rounded-xl border border-[#DBE0E5] bg-[#F8FAFC] p-3 dark:border-[#3E4853] dark:bg-[#131920]">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={label}
            className={smallPreview ? "max-h-16 max-w-16 rounded object-contain" : "max-h-36 max-w-full rounded object-contain"}
          />
        ) : (
          <div className="text-center text-[#8996A4]">
            <ImageIcon className="mx-auto mb-1 size-6 opacity-60" />
            <span className="text-[11.5px]">{emptyLabel || `Chưa có ${label.toLowerCase()}`}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export function HtmlEditorWithPreview({
  label,
  value,
  onChange,
  rows = 6,
  placeholder,
  hint,
  previewTitle,
  previewMode = "card",
}: {
  label: string
  value: string
  onChange: (val: string) => void
  rows?: number
  placeholder?: string
  hint?: string
  previewTitle?: string
  previewMode?: "alert" | "card"
}) {
  const ref = React.useRef<HTMLTextAreaElement | null>(null)

  function wrapTag(before: string, after: string) {
    const el = ref.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || "nội dung"
    const next = value.slice(0, start) + before + selected + after + value.slice(end)
    onChange(next)
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(start + before.length, start + before.length + selected.length)
    }, 0)
  }

  const sanitized = React.useMemo(
    () => DOMPurify.sanitize(value || "<p class='text-gray-400'>Nhập nội dung để xem trước...</p>"),
    [value]
  )

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[12.5px] font-semibold text-[#1D2630] dark:text-white">{label}</label>
        <div className="flex flex-wrap gap-1">
          {[
            { label: "B", b: "<strong>", a: "</strong>", title: "In đậm" },
            { label: "I", b: "<em>", a: "</em>", title: "In nghiêng" },
            { label: "U", b: "<u>", a: "</u>", title: "Gạch chân" },
            { label: "H3", b: "<h3>", a: "</h3>", title: "Tiêu đề" },
            { label: "P", b: "<p>", a: "</p>", title: "Đoạn văn" },
            { label: "Link", b: '<a href="https://" target="_blank">', a: "</a>", title: "Chèn liên kết" },
            { label: "UL", b: "<ul>\n  <li>", a: "</li>\n</ul>", title: "Danh sách" },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              title={btn.title}
              onClick={() => wrapTag(btn.b, btn.a)}
              className="rounded-lg border border-[#DBE0E5] bg-white px-2 py-1 text-[11px] font-semibold text-[#1D2630] hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
      <textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${TEXTAREA_CLASS} font-mono`}
      />
      {hint && <span className={HINT_CLASS}>{hint}</span>}
      <div className="rounded-xl border border-[#DBE0E5] bg-[#F8FAFC] p-3.5 dark:border-[#3E4853] dark:bg-[#131920]">
        <div className="mb-2 text-[11.5px] font-bold text-[#5B6B79] dark:text-[#8996A4]">Xem trước:</div>
        {previewMode === "alert" ? (
          <div className="rounded-xl border border-dashed border-[#2CA87F]/40 bg-[#2CA87F]/10 p-3 text-[13px] text-[#047857] dark:text-[#6EE7B7]">
            <div dangerouslySetInnerHTML={{ __html: sanitized }} />
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
            {previewTitle && (
              <div className="border-b border-[#DBE0E5]/70 px-3.5 py-2 text-[12.5px] font-bold dark:border-[#3E4853]">
                {previewTitle}
              </div>
            )}
            <div className="prose prose-sm max-w-none p-3.5 text-[13px] dark:prose-invert" dangerouslySetInnerHTML={{ __html: sanitized }} />
          </div>
        )}
      </div>
    </div>
  )
}
