"use client"

import * as React from "react"
import { Spin } from "antd"
import {
  Bell,
  Coins,
  DollarSign,
  FileText,
  Globe,
  Image as ImageIcon,
  Layout,
  Mail,
  MessageCircle,
  Palette,
  Plug,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  ShieldLock,
  User,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { CoreSettingsTabs } from "@/components/admin/system-settings/tabs-core"
import { AdvancedSettingsTabs, UpdateCheckState } from "@/components/admin/system-settings/tabs-advanced"
import {
  CARD_CLASS,
  ImageFiles,
  SiteSettings,
  SystemUrls,
  TelegramTemplateItem,
} from "@/components/admin/system-settings/shared"

interface SystemSettingsResponse {
  site?: SiteSettings
  telegram_templates?: TelegramTemplateItem[]
  urls?: SystemUrls
  error?: string
  message?: string
}

const EMPTY_FILES: ImageFiles = {
  logo: null,
  banner: null,
  favicon: null,
  og_image: null,
  twitter_image: null,
}

const TABS = [
  { id: "seo", label: "SEO & Thông tin", icon: Search },
  { id: "images", label: "Logo & Hình ảnh", icon: ImageIcon },
  { id: "social", label: "SEO Mạng xã hội", icon: Share2 },
  { id: "contact", label: "Thông tin liên hệ", icon: User },
  { id: "recaptcha", label: "reCAPTCHA", icon: ShieldCheck },
  { id: "smtp", label: "SMTP Mail", icon: Mail },
  { id: "google", label: "Google Login", icon: Globe },
  { id: "zalo", label: "Zalo Login", icon: MessageCircle },
  { id: "connection", label: "Kết nối", icon: Plug },
  { id: "notification", label: "Thông báo hệ thống", icon: Bell },
  { id: "telegram-template", label: "Telegram Template", icon: Send },
  { id: "security", label: "Bảo mật", icon: ShieldLock },
  { id: "widget", label: "Widget", icon: Layout },
  { id: "usd-rate", label: "Tỉ giá USD API", icon: DollarSign },
  { id: "fpayaz-settings", label: "Cổng FPAYAZ USDT", icon: Coins },
  { id: "notifications-group", label: "Nhóm thông báo", icon: Bell },
  { id: "custom-theme", label: "Custom Giao diện", icon: Palette },
  { id: "terms", label: "Điều khoản website", icon: FileText },
  { id: "update-system", label: "Cập nhật hệ thống", icon: RefreshCw, mainOnly: true },
] as const

export default function AdminSystemSettingsPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()

  const [activeTab, setActiveTab] = React.useState<string>("seo")
  const [site, setSite] = React.useState<SiteSettings | null>(null)
  const [templates, setTemplates] = React.useState<TelegramTemplateItem[]>([])
  const [urls, setUrls] = React.useState<SystemUrls>({
    origin: "",
    google_callback: "",
    zalo_callback: "",
    fpayaz_webhook: "",
    resend_webhook: "",
    zalo_webhook_default: "",
    cron_example_base: "",
    current_version: "1.0",
  })
  const [files, setFiles] = React.useState<ImageFiles>(EMPTY_FILES)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [version, setVersion] = React.useState(0)

  const [testingZalo, setTestingZalo] = React.useState(false)
  const [settingWebhook, setSettingWebhook] = React.useState(false)
  const [runningUpdate, setRunningUpdate] = React.useState(false)
  const [updateState, setUpdateState] = React.useState<UpdateCheckState>({
    checked: false,
    checking: false,
    hasUpdate: false,
    currentVersion: "1.0",
    newVersion: "",
    message: "",
    downloadUrl: "",
    error: null,
  })

  React.useEffect(() => {
    let active = true
    setLoading(true)
    laravelApiFetch("/admin/system-settings")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as SystemSettingsResponse
        if (!res.ok) throw new Error(data.error || data.message || "Không thể tải cài đặt hệ thống.")
        if (!active) return
        if (data.site) setSite(data.site)
        setTemplates(data.telegram_templates || [])
        if (data.urls) {
          setUrls(data.urls)
          setUpdateState((s) => ({ ...s, currentVersion: data.urls?.current_version || s.currentVersion }))
        }
        setFiles(EMPTY_FILES)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [messageApi, version])

  const checkUpdate = React.useCallback(async () => {
    setUpdateState((s) => ({ ...s, checking: true, error: null }))
    try {
      const res = await laravelApiFetch("/admin/system-settings/check-update")
      const data = await res.json().catch(() => ({}))
      if (data.status === "success") {
        setUpdateState({
          checked: true,
          checking: false,
          hasUpdate: Boolean(data.has_update),
          currentVersion: String(data.current_version || urls.current_version),
          newVersion: String(data.data?.version || ""),
          message: String(data.data?.message || ""),
          downloadUrl: String(data.data?.url || ""),
          error: null,
        })
      } else {
        setUpdateState((s) => ({
          ...s,
          checked: true,
          checking: false,
          error: data.message || "Không thể kiểm tra cập nhật.",
        }))
      }
    } catch {
      setUpdateState((s) => ({
        ...s,
        checked: true,
        checking: false,
        error: "Không thể kiểm tra cập nhật. Vui lòng thử lại.",
      }))
    }
  }, [urls.current_version])

  const isMainSite = Boolean(site?.main_site)
  React.useEffect(() => {
    if (isMainSite && !updateState.checked && !updateState.checking) {
      void checkUpdate()
    }
  }, [isMainSite, updateState.checked, updateState.checking, checkUpdate])

  function setField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSite((cur) => (cur ? { ...cur, [key]: value } : cur))
  }

  function setFile(key: keyof ImageFiles, file: File | null) {
    setFiles((cur) => ({ ...cur, [key]: file }))
  }

  function setTemplateField(type: string, patch: Partial<TelegramTemplateItem>) {
    setTemplates((cur) => cur.map((t) => (t.type === type ? { ...t, ...patch } : t)))
  }

  function copyText(text: string) {
    if (!text) return messageApi.warning("Không có nội dung để sao chép.")
    navigator.clipboard
      .writeText(text)
      .then(() => messageApi.success("Đã sao chép vào clipboard!"))
      .catch(() => messageApi.error("Không thể sao chép. Vui lòng thử lại."))
  }

  function generateCronSecret() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    let secret = ""
    for (let i = 0; i < 16; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setField("cron_job_secret", secret)
    messageApi.success("Mã bí mật Cron Job mới đã được tạo!")
  }

  async function testZaloBot() {
    if (!site?.zalo_bot_token) return messageApi.warning("Vui lòng nhập Bot Token trước.")
    setTestingZalo(true)
    try {
      const res = await laravelApiFetch("/admin/system-settings/zalo-test", {
        method: "POST",
        body: JSON.stringify({ zalo_bot_token: site.zalo_bot_token }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || "Bot Token không hợp lệ.")
      messageApi.success(data.message || "Bot Token hợp lệ!")
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Bot Token không hợp lệ.")
    } finally {
      setTestingZalo(false)
    }
  }

  async function setZaloWebhook() {
    if (!site?.zalo_bot_token || !site?.zalo_webhook_url || !site?.zalo_webhook_secret_token) {
      return messageApi.warning("Vui lòng nhập đầy đủ Bot Token, Webhook URL và Secret Token.")
    }
    setSettingWebhook(true)
    try {
      const res = await laravelApiFetch("/admin/system-settings/zalo-webhook", {
        method: "POST",
        body: JSON.stringify({
          zalo_bot_token: site.zalo_bot_token,
          zalo_webhook_url: site.zalo_webhook_url,
          zalo_webhook_secret_token: site.zalo_webhook_secret_token,
          zalo_enabled: site.zalo_enabled,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || "Không thể thiết lập webhook.")
      messageApi.success(data.message || "Webhook đã được thiết lập thành công!")
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể thiết lập webhook.")
    } finally {
      setSettingWebhook(false)
    }
  }

  function runUpdate() {
    if (!updateState.downloadUrl || !updateState.newVersion) {
      return messageApi.warning("Thông tin cập nhật thiếu.")
    }
    const execute = async () => {
      setRunningUpdate(true)
      try {
        const res = await laravelApiFetch("/admin/system-settings/run-update", {
          method: "POST",
          body: JSON.stringify({ url: updateState.downloadUrl, version: updateState.newVersion }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || data.status !== "success") {
          throw new Error(data.message || "Quá trình cập nhật bị lỗi.")
        }
        messageApi.success(`Cập nhật hệ thống thành công lên phiên bản ${updateState.newVersion}`)
        setVersion((v) => v + 1)
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Quá trình cập nhật bị lỗi.")
      } finally {
        setRunningUpdate(false)
      }
    }

    const msg = `Bạn có chắc chắn muốn cập nhật hệ thống lên phiên bản ${updateState.newVersion}? Quá trình này sẽ tải code và chạy migration/seeder.`
    if (!confirmModal) {
      if (window.confirm(msg)) void execute()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận cập nhật hệ thống",
      content: msg,
      okText: "Cập nhật ngay",
      cancelText: "Hủy",
      onOk: execute,
    })
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault()
    if (!site) return

    const fd = new FormData()
    const stringFields: (keyof SiteSettings)[] = [
      "site_name", "seo_title", "site_author", "custom_auth_template", "site_description", "site_keywords",
      "custom_script_header", "custom_script_body", "custom_script_footer",
      "og_title", "og_description", "twitter_card", "twitter_title", "twitter_description",
      "admin_name", "admin_email", "admin_phone", "admin_facebook", "admin_zalo", "admin_telegram",
      "recaptcha_site_key", "recaptcha_secret_key",
      "smtp_host", "smtp_port", "smtp_username", "smtp_password", "smtp_encryption", "smtp_from_address", "smtp_from_name",
      "resend_api_key", "resend_webhook_secret",
      "google_client_id", "google_client_secret",
      "zalo_app_id", "zalo_secret_key",
      "telegram_bot_token", "telegram_chat_id",
      "zalo_bot_token", "zalo_chat_id", "zalo_webhook_url", "zalo_webhook_secret_token",
      "max_maintenance_login_attempts_ip", "max_login_attempts_ip", "max_login_attempts_account",
      "max_api_key_attempts_ip", "max_2fa_attempts_ip", "max_otp_attempts_ip", "max_deposit_attempts_ip",
      "max_password_reset_attempts_ip", "max_api_whitelist_attempts_ip", "max_register_accounts_per_ip",
      "cron_job_secret", "max_admin_panel_attempts_ip",
      "usd_exchange_rate", "fpayaz_key", "fpayaz_secret_key",
      "alert_notification", "modal_notification", "landing_page_theme", "terms_of_service",
    ]
    for (const k of stringFields) {
      const val = site[k]
      fd.append(k, val === null || val === undefined ? "" : String(val))
    }

    const boolFields: (keyof SiteSettings)[] = [
      "recaptcha_enabled", "smtp_enabled", "resend_enabled", "google_login_enabled", "zalo_login_enabled",
      "telegram_enabled", "zalo_enabled", "support_popup_enabled",
      "alert_notification_enabled", "modal_notification_enabled",
      "admin_single_ip", "admin_single_device", "client_single_device",
      "maintenance_enabled", "payment_pin_required", "email_verification_required",
      "terms_acceptance_required", "enable_landing_page", "mobile_footer_enabled",
    ]
    for (const k of boolFields) {
      fd.append(k, site[k] ? "1" : "0")
    }

    ;(Object.keys(files) as (keyof ImageFiles)[]).forEach((k) => {
      if (files[k]) fd.append(k, files[k] as File)
    })

    fd.append(
      "telegram_templates_json",
      JSON.stringify(templates.map((t) => ({ type: t.type, template: t.template, enabled: t.enabled })))
    )

    setSaving(true)
    try {
      const res = await laravelApiFetch("/admin/system-settings", { method: "POST", body: fd })
      const data = (await res.json().catch(() => ({}))) as SystemSettingsResponse & { errors?: Record<string, string[]> }
      if (!res.ok) {
        const first = data.errors ? Object.values(data.errors).flat().join(", ") : ""
        throw new Error(first || data.message || data.error || "Không thể lưu cài đặt.")
      }
      if (data.site) setSite(data.site)
      if (data.telegram_templates) setTemplates(data.telegram_templates)
      setFiles(EMPTY_FILES)
      messageApi.success(data.message || "Cập nhật cài đặt hệ thống thành công!")
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Đã có lỗi xảy ra.")
    } finally {
      setSaving(false)
    }
  }

  const visibleTabs = TABS.filter((t) => !("mainOnly" in t && t.mainOnly) || isMainSite)

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-[#1D2630] dark:text-white">
            <Settings className="size-5 text-[#4680FF]" /> Cài đặt hệ thống
          </h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý cấu hình website và hệ thống</p>
        </div>
      </div>

      <Spin spinning={loading}>
        <form onSubmit={saveSettings} className="space-y-4">
          <div className={`${CARD_CLASS} p-3`}>
            <div className="flex flex-wrap gap-1.5">
              {visibleTabs.map((t) => {
                const active = activeTab === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold transition ${
                      active
                        ? "bg-[#4680FF] text-white shadow-xs"
                        : "text-[#5B6B79] hover:bg-[#F8FAFC] hover:text-[#1D2630] dark:text-[#8996A4] dark:hover:bg-[#131920] dark:hover:text-white"
                    }`}
                  >
                    <t.icon className="size-3.5" />
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>

          {site && (
            <>
              <CoreSettingsTabs
                tab={activeTab}
                site={site}
                setField={setField}
                files={files}
                setFile={setFile}
                urls={urls}
                onCopy={copyText}
                onTestZalo={testZaloBot}
                onSetZaloWebhook={setZaloWebhook}
                testingZalo={testingZalo}
                settingWebhook={settingWebhook}
              />
              <AdvancedSettingsTabs
                tab={activeTab}
                site={site}
                setField={setField}
                templates={templates}
                setTemplateField={setTemplateField}
                urls={urls}
                onCopy={copyText}
                onGenerateCronSecret={generateCronSecret}
                updateState={updateState}
                onCheckUpdate={checkUpdate}
                onRunUpdate={runUpdate}
                runningUpdate={runningUpdate}
              />
            </>
          )}

          <div className={`${CARD_CLASS} flex justify-end gap-2 p-4`}>
            <button
              type="button"
              onClick={() => setVersion((v) => v + 1)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold text-[#1D2630] hover:bg-[#F8FAFC] dark:border-[#3E4853] dark:text-white dark:hover:bg-[#131920]"
            >
              <RefreshCw className="size-4" /> Làm mới
            </button>
            <button
              type="submit"
              disabled={saving || !site}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-5 text-[13px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-60"
            >
              <Save className="size-4" /> {saving ? "Đang lưu..." : "Lưu cài đặt"}
            </button>
          </div>
        </form>
      </Spin>
    </AdminLayout>
  )
}
