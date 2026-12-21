"use client"

import * as React from "react"
import {
  Bell,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  DollarSign,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  KeyRound,
  Layout,
  Lock,
  MailCheck,
  Palette,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldLock,
  ShoppingCart,
  Ticket,
  UserPlus,
  Wallet,
  Wrench,
} from "lucide-react"
import {
  AlertBox,
  CARD_CLASS,
  CopyUrlField,
  FIELD_CLASS,
  HINT_CLASS,
  HtmlEditorWithPreview,
  LABEL_CLASS,
  SectionHeader,
  SiteSettings,
  SwitchField,
  SystemUrls,
  TelegramTemplateItem,
  TEXTAREA_CLASS,
} from "./shared"

export interface UpdateCheckState {
  checked: boolean
  checking: boolean
  hasUpdate: boolean
  currentVersion: string
  newVersion: string
  message: string
  downloadUrl: string
  error: string | null
}

interface AdvancedTabProps {
  tab: string
  site: SiteSettings
  setField: <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => void
  templates: TelegramTemplateItem[]
  setTemplateField: (type: string, patch: Partial<TelegramTemplateItem>) => void
  urls: SystemUrls
  onCopy: (text: string) => void
  onGenerateCronSecret: () => void
  updateState: UpdateCheckState
  onCheckUpdate: () => void
  onRunUpdate: () => void
  runningUpdate: boolean
}

export function AdvancedSettingsTabs({
  tab,
  site,
  setField,
  templates,
  setTemplateField,
  urls,
  onCopy,
  onGenerateCronSecret,
  updateState,
  onCheckUpdate,
  onRunUpdate,
  runningUpdate,
}: AdvancedTabProps) {
  if (tab === "notification") {
    const events = [
      { icon: UserPlus, color: "text-[#2CA87F]", label: "Đăng ký tài khoản mới" },
      { icon: CheckCircle2, color: "text-[#4680FF]", label: "Đăng nhập" },
      { icon: Wallet, color: "text-[#F59E0B]", label: "Nạp tiền" },
      { icon: ShoppingCart, color: "text-[#4680FF]", label: "Mua đơn hàng" },
      { icon: RefreshCw, color: "text-[#EF4444]", label: "Hoàn tiền" },
      { icon: ShieldAlert, color: "text-[#2CA87F]", label: "Bảo hành đơn" },
      { icon: Ticket, color: "text-[#06B6D4]", label: "Ticket mới / Trả lời ticket" },
      { icon: DollarSign, color: "text-[#4680FF]", label: "Rút hoa hồng" },
    ]
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Bell} title="Cấu hình Thông báo" />
        <div className="space-y-4 p-5">
          <AlertBox tone="info">
            <strong>Lưu ý:</strong> Cấu hình các loại thông báo sẽ được gửi qua Telegram khi có sự kiện xảy ra.
          </AlertBox>
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Thông báo sẽ được gửi tự động cho Admin khi:</p>
          <div className="divide-y divide-[#DBE0E5]/60 rounded-xl border border-[#DBE0E5] dark:divide-[#3E4853] dark:border-[#3E4853]">
            {events.map((ev) => (
              <div key={ev.label} className="flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-[#1D2630] dark:text-white">
                <ev.icon className={`size-4.5 shrink-0 ${ev.color}`} />
                <span>{ev.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (tab === "telegram-template") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Send} title="Nội dung thông báo Telegram" />
        <div className="space-y-5 p-5">
          <AlertBox tone="warning">
            <strong>Lưu ý:</strong> Để mặc định nếu bạn không có nhu cầu tùy chỉnh. Xóa toàn bộ nội dung trong ô nếu không muốn bật thông báo.
          </AlertBox>
          <div className="divide-y divide-[#DBE0E5]/70 dark:divide-[#3E4853]">
            {templates.map((tpl) => (
              <div key={tpl.type} className="space-y-2.5 py-5 first:pt-0 last:pb-0">
                <div>
                  <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">{tpl.label}</h3>
                  <p className={HINT_CLASS}>Biến sử dụng: <code>{tpl.variables}</code></p>
                </div>
                <textarea
                  rows={7}
                  className={`${TEXTAREA_CLASS} font-mono`}
                  value={tpl.template}
                  onChange={(e) => setTemplateField(tpl.type, { template: e.target.value })}
                  placeholder="Nhập template Telegram..."
                />
                <SwitchField
                  id={`tpl_${tpl.type}`}
                  label="Bật thông báo này"
                  checked={tpl.enabled}
                  onChange={(v) => setTemplateField(tpl.type, { enabled: v })}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (tab === "security") {
    const numberField = (label: string, key: keyof SiteSettings, hint: string, placeholder?: string, required = true) => (
      <div>
        <label className={LABEL_CLASS}>
          {label} {required && <span className="text-[#EF4444]">*</span>}
        </label>
        <input
          type="number"
          min={1}
          required={required}
          className={FIELD_CLASS}
          placeholder={placeholder}
          value={String(site[key] ?? "")}
          onChange={(e) => {
            const val = e.target.value
            if (key === "max_register_accounts_per_ip") {
              setField("max_register_accounts_per_ip", val)
            } else {
              setField(key, (Number(val) || 1) as never)
            }
          }}
        />
        <span className={HINT_CLASS}>{hint}</span>
      </div>
    )

    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={ShieldLock} title="Cài đặt bảo mật hệ thống" />
        <div className="space-y-5 p-5">
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Cấu hình các tính năng bảo mật để bảo vệ hệ thống khỏi các cuộc tấn công
          </p>

          {/* Bảo trì nâng cấp */}
          <div className="space-y-4 rounded-2xl border-2 border-[#F59E0B]/25 bg-[#F59E0B]/5 p-4">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#D97706]">
              <Wrench className="size-4.5" /> Bảo trì nâng cấp website
            </div>
            <p className="text-[12px] text-[#92400E] dark:text-[#FCD34D]">
              Kích hoạt chế độ bảo trì để chặn truy cập website (chỉ admin có thể đăng nhập)
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <SwitchField
                id="maintenance_enabled"
                label="Bật chế độ bảo trì nâng cấp"
                checked={site.maintenance_enabled}
                onChange={(v) => setField("maintenance_enabled", v)}
                statusText={site.maintenance_enabled ? "Bật — Website đang bảo trì" : "Tắt — Website hoạt động bình thường"}
                description="Khi bật, chỉ quản trị viên mới có thể đăng nhập. Người dùng thường sẽ thấy trang bảo trì."
              />
              {numberField(
                "Khóa IP nếu đăng nhập bảo trì sai quá nhiều lần trong 15 phút",
                "max_maintenance_login_attempts_ip",
                "Khuyến nghị: ≤ 10 lần để bảo mật tốt nhất"
              )}
            </div>
          </div>

          {/* Brute Force */}
          <div className="space-y-4 rounded-2xl border-2 border-[#EF4444]/25 bg-[#EF4444]/5 p-4">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#DC2626]">
              <ShieldAlert className="size-4.5" /> Bảo vệ chống Brute Force
            </div>
            <p className="text-[12px] text-[#991B1B] dark:text-[#FCA5A5]">Ngăn chặn tấn công scan tài khoản</p>
            <div className="grid gap-4 md:grid-cols-2">
              {numberField("Khóa IP nếu đăng nhập sai mật khẩu quá nhiều lần trong 15 phút", "max_login_attempts_ip", "Khuyến nghị: ≤ 5 lần để bảo mật tốt nhất")}
              {numberField("Khóa tài khoản nếu đăng nhập sai mật khẩu quá nhiều lần", "max_login_attempts_account", "Khuyến nghị: ≤ 10 lần để cân bằng bảo mật và trải nghiệm")}
              {numberField("Khóa IP nếu API KEY sai quá nhiều lần trong 15 phút", "max_api_key_attempts_ip", "Khuyến nghị: ≤ 20 lần để bảo vệ API")}
              {numberField("Khóa IP nếu nhập sai 2FA quá nhiều lần trong 15 phút", "max_2fa_attempts_ip", "Khuyến nghị: ≤ 10 lần")}
              {numberField("Khóa IP nếu nhập sai OTP quá nhiều lần trong 15 phút", "max_otp_attempts_ip", "Khuyến nghị: ≤ 10 lần")}
              {numberField("Khóa IP nếu tạo hóa đơn nạp tiền quá nhiều lần trong 15 phút", "max_deposit_attempts_ip", "Khuyến nghị: ≤ 10 lần")}
              {numberField("Khóa IP nếu yêu cầu khôi phục mật khẩu quá nhiều lần trong 15 phút", "max_password_reset_attempts_ip", "Khuyến nghị: ≤ 10 lần")}
              {numberField("Khóa IP nếu yêu cầu API không nằm trong Whitelist API của User quá nhiều lần trong 15 phút", "max_api_whitelist_attempts_ip", "Khuyến nghị: ≤ 10 lần")}
              {numberField("Số lượng tài khoản có thể đăng ký tối đa của 1 IP", "max_register_accounts_per_ip", "Để trống nếu không muốn giới hạn.", "Để trống = không giới hạn", false)}
            </div>
          </div>

          {/* Cron Job */}
          <div className="space-y-3 rounded-2xl border-2 border-[#4680FF]/25 bg-[#4680FF]/5 p-4">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#2563EB]">
              <KeyRound className="size-4.5" /> Bảo mật Cron Job
            </div>
            <label className={LABEL_CLASS}>Mã bí mật Cron Job</label>
            <div className="flex flex-wrap gap-2">
              <input
                className={`${FIELD_CLASS} min-w-[200px] flex-1 font-mono`}
                value={site.cron_job_secret}
                onChange={(e) => setField("cron_job_secret", e.target.value)}
                placeholder="Nhập mã bí mật Cron Job"
              />
              <button
                type="button"
                onClick={onGenerateCronSecret}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#4680FF] px-3 text-[12.5px] font-semibold text-[#4680FF] hover:bg-[#4680FF]/10"
              >
                <RefreshCw className="size-3.5" /> Tạo mới
              </button>
              <button
                type="button"
                onClick={() => onCopy(site.cron_job_secret)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
              >
                <Copy className="size-3.5" /> Sao chép
              </button>
            </div>
            <p className={HINT_CLASS}>
              Ví dụ URL Cron Job:{" "}
              <code>
                {urls.cron_example_base}?secret={site.cron_job_secret || "mlXQYO3b9r6j2fjY"}
              </code>
            </p>
          </div>

          {/* Kiểm soát truy cập */}
          <div className="space-y-4 rounded-2xl border-2 border-[#8B5CF6]/25 bg-[#8B5CF6]/5 p-4">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#7C3AED]">
              <Lock className="size-4.5" /> Kiểm soát truy cập
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {numberField("Khóa IP truy cập trái phép Admin Panel trong 15 phút", "max_admin_panel_attempts_ip", "Số lần truy cập sai URL admin trước khi block IP")}
              <SwitchField
                id="admin_single_ip"
                label="Chỉ cho phép Admin đăng nhập từ 1 IP"
                checked={site.admin_single_ip}
                onChange={(v) => setField("admin_single_ip", v)}
                statusText={site.admin_single_ip ? "Bật — Chỉ cho phép 1 IP" : "Tắt — Cho phép nhiều IP"}
                description="Nếu Admin đăng nhập từ IP mới, phiên cũ trên IP trước sẽ bị đăng xuất."
              />
              <SwitchField
                id="admin_single_device"
                label="Chỉ cho phép Admin đăng nhập từ 1 thiết bị"
                checked={site.admin_single_device}
                onChange={(v) => setField("admin_single_device", v)}
                statusText={site.admin_single_device ? "Bật — Chỉ cho phép 1 thiết bị" : "Tắt — Cho phép nhiều thiết bị"}
                description="Nếu Admin đăng nhập từ thiết bị mới, phiên trên thiết bị cũ sẽ bị đăng xuất."
              />
              <SwitchField
                id="client_single_device"
                label="Chỉ cho phép Client đăng nhập từ 1 thiết bị"
                checked={site.client_single_device}
                onChange={(v) => setField("client_single_device", v)}
                statusText={site.client_single_device ? "Bật — Chỉ cho phép 1 thiết bị" : "Tắt — Cho phép nhiều thiết bị"}
                description="Nếu Client đăng nhập từ thiết bị mới, phiên trên thiết bị cũ sẽ bị đăng xuất."
              />
            </div>
          </div>

          {/* Email verification, Terms, Payment PIN */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border-2 border-[#4680FF]/25 bg-[#4680FF]/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold text-[#2563EB]">
                <MailCheck className="size-4" /> Xác minh Email
              </div>
              <SwitchField
                id="email_verification_required"
                label="Yêu cầu xác minh email khi đăng ký"
                checked={site.email_verification_required}
                onChange={(v) => setField("email_verification_required", v)}
                statusText={site.email_verification_required ? "Bật" : "Tắt"}
                description="Khi tắt, tài khoản tự động xác minh ngay sau khi đăng ký."
              />
            </div>
            <div className="rounded-2xl border-2 border-[#06B6D4]/25 bg-[#06B6D4]/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold text-[#0891B2]">
                <FileText className="size-4" /> Chấp nhận Điều khoản
              </div>
              <SwitchField
                id="terms_acceptance_required"
                label="Bắt buộc chấp nhận điều khoản lần đầu"
                checked={site.terms_acceptance_required}
                onChange={(v) => setField("terms_acceptance_required", v)}
                statusText={site.terms_acceptance_required ? "Bật" : "Tắt"}
                description="Nếu bật, user mới phải đồng ý điều khoản trước khi dùng dịch vụ."
              />
            </div>
            <div className="rounded-2xl border-2 border-[#2CA87F]/25 bg-[#2CA87F]/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold text-[#059669]">
                <KeyRound className="size-4" /> Mã PIN thanh toán
              </div>
              <SwitchField
                id="payment_pin_required"
                label="Yêu cầu mã PIN khi đặt hàng"
                checked={site.payment_pin_required}
                onChange={(v) => setField("payment_pin_required", v)}
                statusText={site.payment_pin_required ? "Bật" : "Tắt"}
                description="Khi tắt, form mã PIN sẽ ẩn khi đặt hàng và rút tiền."
              />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (tab === "widget") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Layout} title="Cấu hình Widget" />
        <div className="space-y-4 p-5">
          <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Popup Hỗ trợ</h3>
          <AlertBox tone="info">
            <strong>Lưu ý:</strong> Popup hỗ trợ hiển thị Facebook, Zalo, Telegram đã cấu hình ở tab &quot;Thông tin liên hệ&quot;, tự hiện sau 1 giây (1 lần mỗi 24 giờ).
          </AlertBox>
          <SwitchField
            id="support_popup_enabled"
            label="Bật popup hỗ trợ"
            checked={site.support_popup_enabled}
            onChange={(v) => setField("support_popup_enabled", v)}
          />
        </div>
      </section>
    )
  }

  if (tab === "usd-rate") {
    const rate = Number(site.usd_exchange_rate) || 25000
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={DollarSign} title="Cấu hình Tỉ giá USD cho API" />
        <div className="space-y-4 p-5">
          <AlertBox tone="info">
            <strong>Lưu ý:</strong> Tỉ giá USD dùng để chuyển đổi giá dịch vụ và số dư trong API response. Ví dụ: 1 USD = 25000 VND.
          </AlertBox>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>
                Tỉ giá USD (VND/USD) <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="number"
                min={1}
                step={1}
                required
                className={FIELD_CLASS}
                value={site.usd_exchange_rate}
                onChange={(e) => setField("usd_exchange_rate", Number(e.target.value) || 0)}
                placeholder="25000"
              />
              <span className={HINT_CLASS}>Ví dụ: 25000 nghĩa là 1 USD = 25000 VND</span>
            </div>
            <div>
              <label className={LABEL_CLASS}>Ví dụ chuyển đổi</label>
              <div className="space-y-1.5 rounded-xl border border-[#DBE0E5] bg-[#F8FAFC] p-3.5 text-[13px] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white">
                <div>
                  <strong>100,000 VND</strong> = <span className="font-semibold text-[#4680FF]">{(100000 / (rate || 1)).toFixed(5)} USD</span>
                </div>
                <div>
                  <strong>1,000,000 VND</strong> = <span className="font-semibold text-[#4680FF]">{(1000000 / (rate || 1)).toFixed(5)} USD</span>
                </div>
              </div>
            </div>
          </div>
          <AlertBox tone="warning">
            <strong>Cảnh báo:</strong> Thay đổi tỉ giá này sẽ ảnh hưởng đến tất cả các API response liên quan đến giá và số dư.
          </AlertBox>
        </div>
      </section>
    )
  }

  if (tab === "fpayaz-settings") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Coins} title="Cấu hình Cổng FPAYAZ USDT" />
        <div className="space-y-4 p-5">
          <AlertBox tone="info">
            <div className="font-bold">Hướng dẫn cấu hình cổng FPAYAZ:</div>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                Đăng nhập{" "}
                <a href="https://fpayaz.com" target="_blank" rel="noreferrer" className="font-semibold underline">
                  FPAYAZ Dashboard
                </a>{" "}
                và chọn/tạo dự án.
              </li>
              <li>Sao chép Site Key (KEY) và Secret Key (Mật khóa) vào form bên dưới.</li>
              <li>
                Đăng ký Webhook Callback URL: <code>{urls.fpayaz_webhook}</code>
              </li>
            </ol>
          </AlertBox>
          <CopyUrlField label="Webhook Callback URL" value={urls.fpayaz_webhook} onCopy={onCopy} hint="Cấu hình vào phần Webhook URL trên cổng FPAYAZ." />
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>FPAYAZ Site Key (KEY)</label>
              <input className={FIELD_CLASS} value={site.fpayaz_key} onChange={(e) => setField("fpayaz_key", e.target.value)} placeholder="Nhập Site Key từ FPAYAZ" />
            </div>
            <div>
              <label className={LABEL_CLASS}>FPAYAZ Secret Key</label>
              <input type="password" className={FIELD_CLASS} value={site.fpayaz_secret_key} onChange={(e) => setField("fpayaz_secret_key", e.target.value)} placeholder="Nhập Secret Key từ FPAYAZ" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (tab === "notifications-group") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Bell} title="Quản lý Thông báo" />
        <div className="space-y-5 p-5">
          <AlertBox tone="success">
            <strong>Lưu ý:</strong> Chỉ có thể có 1 thông báo alert và 1 thông báo modal. Bạn có thể sửa hoặc thay thế nội dung thông báo hiện có.
          </AlertBox>

          <div className="space-y-4 rounded-2xl border border-[#DBE0E5] p-4 dark:border-[#3E4853]">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Thông báo Alert (Đầu trang)</h3>
            <SwitchField
              id="alert_notification_enabled"
              label="Bật thông báo alert"
              checked={site.alert_notification_enabled}
              onChange={(v) => setField("alert_notification_enabled", v)}
              description="Thông báo sẽ hiển thị ở đầu trang đặt hàng"
            />
            <HtmlEditorWithPreview
              label="Nội dung thông báo alert"
              value={site.alert_notification}
              onChange={(v) => setField("alert_notification", v)}
              rows={4}
              placeholder="Nhập nội dung thông báo alert..."
              hint="Hỗ trợ HTML. Ví dụ: <strong>Thông báo</strong>: Khuyến mãi đặc biệt!"
              previewMode="alert"
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-[#DBE0E5] p-4 dark:border-[#3E4853]">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Thông báo Modal (Popup)</h3>
            <SwitchField
              id="modal_notification_enabled"
              label="Bật thông báo modal"
              checked={site.modal_notification_enabled}
              onChange={(v) => setField("modal_notification_enabled", v)}
              description="Thông báo sẽ hiển thị dạng popup khi vào trang đặt hàng"
            />
            <HtmlEditorWithPreview
              label="Nội dung thông báo modal"
              value={site.modal_notification}
              onChange={(v) => setField("modal_notification", v)}
              rows={6}
              placeholder="Nhập nội dung thông báo modal..."
              hint="Hỗ trợ HTML. Ví dụ: <p>Chào mừng bạn đến với website!</p>"
              previewTitle="Thông báo"
              previewMode="card"
            />
          </div>
        </div>
      </section>
    )
  }

  if (tab === "custom-theme") {
    const themes = [
      { id: "landing1", name: "Thiết kế Agency", desc: "Giao diện Landing Page 1 - Hiện đại & Chuyên nghiệp", accent: "#4680FF" },
      { id: "landing2", name: "Thiết kế Modern", desc: "Giao diện Landing Page 2 - Tinh gọn & Trực quan", accent: "#2CA87F" },
      { id: "landing3", name: "Thiết kế Landing 3", desc: "Giao diện Landing Page 3 - Nội dung dài & Nhiều section", accent: "#F59E0B" },
      { id: "landing4", name: "Thiết kế Luxury", desc: "Giao diện Landing Page 4 - Cao cấp & Hiệu ứng đỉnh cao", accent: "#9333EA" },
      { id: "landing5", name: "Thiết kế Emerald", desc: "Giao diện Landing Page 5 - Fintech hiện đại & Tính giá trực tiếp", accent: "#10B981" },
      { id: "landing6", name: "Thiết kế Cyber Neon", desc: "Giao diện Landing Page 6 - Công nghệ tối màu & Live Stream đơn", accent: "#06B6D4" },
      { id: "landing7", name: "Thiết kế Creator Sunset", desc: "Giao diện Landing Page 7 - Rực rỡ, trẻ trung dành cho Creator", accent: "#EC4899" },
      { id: "landing8", name: "Thiết kế Carbon Gold", desc: "Giao diện Landing Page 8 - Đẳng cấp VIP cho Đại lý & Reseller", accent: "#D97706" },
    ]
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Palette} title="Cấu hình Landing Page" />
        <div className="space-y-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DBE0E5] p-4 dark:border-[#3E4853]">
            <div>
              <div className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Trạng thái Landing Page</div>
              <div className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">Bật hoặc tắt trang giới thiệu khi truy cập vào tên miền chính.</div>
            </div>
            <SwitchField id="enable_landing_page" label={site.enable_landing_page ? "Đang bật" : "Đang tắt"} checked={site.enable_landing_page} onChange={(v) => setField("enable_landing_page", v)} />
          </div>

          <div>
            <h3 className="mb-3 text-[13.5px] font-bold text-[#1D2630] dark:text-white">Chọn mẫu giao diện</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {themes.map((t) => {
                const active = (site.landing_page_theme || "landing1") === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setField("landing_page_theme", t.id)}
                    className={`flex flex-col items-center rounded-2xl border-2 p-4 text-center transition ${
                      active
                        ? "border-[#4680FF] bg-[#4680FF]/5 shadow-sm"
                        : "border-[#DBE0E5] hover:border-[#4680FF]/50 dark:border-[#3E4853]"
                    }`}
                  >
                    <div
                      className="mb-3 flex size-12 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: t.accent }}
                    >
                      <Layout className="size-6" />
                    </div>
                    <div className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">{t.name}</div>
                    <p className="mt-1 mb-4 flex-1 text-[12px] text-[#5B6B79] dark:text-[#8996A4]">{t.desc}</p>
                    {active ? (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-[11.5px] font-semibold text-white"
                        style={{ backgroundColor: t.accent }}
                      >
                        <Check className="size-3.5" /> Đang sử dụng
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#F1F3F5] px-4 py-1.5 text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                        Nhấn để chọn
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-[#131920]">
            <span className="text-[12.5px] font-medium text-[#5B6B79] dark:text-[#8996A4]">Truy cập trang chủ để kiểm tra các thay đổi của bạn.</span>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#4680FF] px-3 py-1.5 text-[12px] font-semibold text-[#4680FF] hover:bg-[#4680FF]/10"
            >
              <ExternalLink className="size-3.5" /> Mở trang chủ
            </a>
          </div>

          <hr className="border-[#DBE0E5]/70 dark:border-[#3E4853]" />

          {/* Chọn mẫu giao diện Đăng nhập / Đăng ký */}
          <div>
            <h3 className="mb-1 text-[13.5px] font-bold text-[#1D2630] dark:text-white">
              Chọn mẫu giao diện Đăng nhập &amp; Đăng ký
            </h3>
            <p className="mb-3 text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
              Tùy chọn giao diện hiển thị cho trang <code className="font-mono">/login</code> và{" "}
              <code className="font-mono">/register</code>.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  id: "default",
                  name: "Split Modern",
                  desc: "Mẫu mặc định — Chia đôi màn hình xanh dương hiện đại + ảnh minh họa",
                  accent: "#0F76F9",
                  preview: "linear-gradient(135deg, #0F76F9 0%, #0758CC 55%, #ffffff 55%, #ffffff 100%)",
                },
                {
                  id: "glass",
                  name: "Dark Aurora Glass",
                  desc: "Nền tối cực quang + thẻ kính mờ sang trọng ở giữa màn hình",
                  accent: "#8B5CF6",
                  preview: "radial-gradient(circle at 30% 20%, #7C3AED 0%, #07080F 75%)",
                },
                {
                  id: "minimal",
                  name: "Minimal Clean SaaS",
                  desc: "Tối giản, tinh gọn, chuyển tab nhanh, tập trung vào form",
                  accent: "#10B981",
                  preview: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 65%, #10B981 100%)",
                },
                {
                  id: "cyber",
                  name: "Cyber Neon Split",
                  desc: "Công nghệ tối màu, viền phát sáng Cyan & trạng thái live",
                  accent: "#06B6D4",
                  preview: "linear-gradient(135deg, #060913 0%, #0E7490 65%, #06B6D4 100%)",
                },
                {
                  id: "aurora",
                  name: "Soft Pastel Mesh",
                  desc: "Nền lưới pastel nhẹ nhàng tím-hồng-xanh + thẻ kính nổi bật",
                  accent: "#A855F7",
                  preview: "linear-gradient(135deg, #E0E7FF 0%, #FCE7F3 50%, #CFFAFE 100%)",
                },
                {
                  id: "executive",
                  name: "Executive Bento",
                  desc: "Doanh nghiệp chuyên nghiệp — Bento thống kê tối + form sáng",
                  accent: "#059669",
                  preview: "linear-gradient(135deg, #0B1120 0%, #065F46 55%, #F1F5F9 55%, #FFFFFF 100%)",
                },
                {
                  id: "sunset",
                  name: "Sunset Warm",
                  desc: "Năng động rực rỡ cam-hồng san hô + bố cục thẻ nổi bo tròn",
                  accent: "#F43F5E",
                  preview: "linear-gradient(135deg, #F97316 0%, #F43F5E 55%, #FFF7ED 55%, #FFFFFF 100%)",
                },
                {
                  id: "obsidian",
                  name: "Obsidian Gold",
                  desc: "Sang trọng đen nhám kết hợp viền và nút bấm ánh vàng VIP",
                  accent: "#D97706",
                  preview: "radial-gradient(circle at 50% 15%, #F59E0B 0%, #09090B 70%)",
                },
              ].map((tpl) => {
                const currentAuth = site.custom_auth_template || "default"
                const active =
                  currentAuth === tpl.id ||
                  (tpl.id === "default" && currentAuth === "custom1")
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setField("custom_auth_template", tpl.id)}
                    className={`group flex flex-col items-center overflow-hidden rounded-2xl border-2 p-4 text-center transition ${
                      active
                        ? "border-[#4680FF] bg-[#4680FF]/5 shadow-sm"
                        : "border-[#DBE0E5] hover:border-[#4680FF]/50 dark:border-[#3E4853]"
                    }`}
                  >
                    <div
                      className="mb-3 flex h-16 w-full items-center justify-center rounded-xl ring-1 ring-black/10 transition group-hover:scale-[1.02]"
                      style={{ background: tpl.preview }}
                    >
                      <div
                        className="flex size-9 items-center justify-center rounded-lg text-white shadow-md"
                        style={{ backgroundColor: tpl.accent }}
                      >
                        <KeyRound className="size-4.5" />
                      </div>
                    </div>
                    <div className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">
                      {tpl.name}
                    </div>
                    <p className="mt-1 mb-4 flex-1 text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                      {tpl.desc}
                    </p>
                    {active ? (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-[11.5px] font-semibold text-white"
                        style={{ backgroundColor: tpl.accent }}
                      >
                        <Check className="size-3.5" /> Đang sử dụng
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#F1F3F5] px-4 py-1.5 text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                        Nhấn để chọn
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-[#131920]">
            <span className="text-[12.5px] font-medium text-[#5B6B79] dark:text-[#8996A4]">
              Mở trang đăng nhập hoặc đăng ký để xem trước giao diện đã chọn (nhớ bấm Lưu cấu hình trước).
            </span>
            <div className="flex flex-wrap gap-2">
              <a
                href="/login"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#4680FF] px-3 py-1.5 text-[12px] font-semibold text-[#4680FF] hover:bg-[#4680FF]/10"
              >
                <ExternalLink className="size-3.5" /> Mở Đăng nhập
              </a>
              <a
                href="/register"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981] px-3 py-1.5 text-[12px] font-semibold text-[#10B981] hover:bg-[#10B981]/10"
              >
                <ExternalLink className="size-3.5" /> Mở Đăng ký
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DBE0E5] p-4 dark:border-[#3E4853]">
            <div>
              <div className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Menu Footer Mobile</div>
              <div className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">Bật hoặc tắt thanh menu điều hướng nhanh ở dưới cùng màn hình trên điện thoại.</div>
            </div>
            <SwitchField id="mobile_footer_enabled" label={site.mobile_footer_enabled ? "Đang bật" : "Đang tắt"} checked={site.mobile_footer_enabled} onChange={(v) => setField("mobile_footer_enabled", v)} />
          </div>
        </div>
      </section>
    )
  }

  if (tab === "terms") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={FileText} title="Điều khoản sử dụng website" />
        <div className="space-y-4 p-5">
          <AlertBox tone="success">
            <strong>Lưu ý:</strong> Nội dung điều khoản sẽ được hiển thị công khai trên trang điều khoản. Hỗ trợ HTML để định dạng văn bản.
          </AlertBox>
          <HtmlEditorWithPreview
            label="Nội dung điều khoản sử dụng"
            value={site.terms_of_service}
            onChange={(v) => setField("terms_of_service", v)}
            rows={14}
            placeholder="Nhập nội dung điều khoản sử dụng website..."
            hint="Hỗ trợ HTML đầy đủ."
            previewTitle="Điều khoản sử dụng"
            previewMode="card"
          />
        </div>
      </section>
    )
  }

  if (tab === "update-system") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={RefreshCw} title="Cập nhật hệ thống auto" />
        <div className="space-y-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-[#4680FF]/10 text-[#4680FF]">
                <RefreshCw className="size-5" />
              </div>
              <div>
                <div className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">Phiên bản hiện tại</div>
                <div className="text-xl font-bold text-[#1D2630] dark:text-white">{updateState.currentVersion || urls.current_version}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onCheckUpdate}
              disabled={updateState.checking || runningUpdate}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#4680FF] px-4 text-[13px] font-semibold text-[#4680FF] hover:bg-[#4680FF]/10 disabled:opacity-60"
            >
              <Search className="size-4" /> {updateState.checking ? "Đang kiểm tra..." : "Kiểm tra cập nhật"}
            </button>
          </div>

          <hr className="border-[#DBE0E5]/70 dark:border-[#3E4853]" />

          {!updateState.checked ? (
            <div className="py-8 text-center">
              <HelpCircle className="mx-auto mb-2 size-12 text-[#8996A4] opacity-70" />
              <h3 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Chưa kiểm tra cập nhật</h3>
              <p className="mt-1 text-[13px] text-[#5B6B79]">
                Nhấp vào nút <strong>Kiểm tra cập nhật</strong> để kiểm tra phiên bản mới nhất từ máy chủ.
              </p>
            </div>
          ) : updateState.error ? (
            <AlertBox tone="danger">{updateState.error}</AlertBox>
          ) : !updateState.hasUpdate ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto mb-2 size-12 text-[#2CA87F]" />
              <h3 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Hệ thống của bạn đang ở phiên bản mới nhất!</h3>
              <p className="mt-1 text-[13px] text-[#5B6B79]">Không có bản cập nhật nào có sẵn tại thời điểm này.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AlertBox tone="warning">
                <div className="font-bold">Cập nhật mới đã sẵn sàng!</div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>
                    Phiên bản phát hành: <strong>{updateState.newVersion}</strong>
                  </li>
                  <li>Nội dung cập nhật: {updateState.message}</li>
                </ul>
              </AlertBox>
              <AlertBox tone="danger">
                <strong>Lưu ý quan trọng:</strong> Quá trình cập nhật sẽ ghi đè các file hệ thống và chạy migration/seeder. Bạn nên sao lưu dữ liệu trước khi thực hiện.
              </AlertBox>
              <div className="text-center">
                <button
                  type="button"
                  onClick={onRunUpdate}
                  disabled={runningUpdate}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#F59E0B] px-6 text-[13.5px] font-bold text-white hover:bg-[#D97706] disabled:opacity-60"
                >
                  <Download className="size-4" /> {runningUpdate ? "Đang cập nhật..." : "Cập nhật ngay bây giờ"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    )
  }

  return null
}
