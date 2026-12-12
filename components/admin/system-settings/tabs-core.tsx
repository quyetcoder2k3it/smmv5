"use client"

import * as React from "react"
import {
  Globe,
  Image as ImageIcon,
  Link2,
  Mail,
  MessageCircle,
  Plug,
  Search,
  Send,
  Share2,
  ShieldCheck,
  User,
} from "lucide-react"
import {
  AlertBox,
  CARD_CLASS,
  CopyUrlField,
  FIELD_CLASS,
  HINT_CLASS,
  ImageFiles,
  ImageUploadBox,
  LABEL_CLASS,
  SectionHeader,
  SiteSettings,
  SwitchField,
  SystemUrls,
  TEXTAREA_CLASS,
} from "./shared"

interface CoreTabProps {
  tab: string
  site: SiteSettings
  setField: <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => void
  files: ImageFiles
  setFile: (key: keyof ImageFiles, file: File | null) => void
  urls: SystemUrls
  onCopy: (text: string) => void
  onTestZalo: () => void
  onSetZaloWebhook: () => void
  testingZalo: boolean
  settingWebhook: boolean
}

export function CoreSettingsTabs({
  tab,
  site,
  setField,
  files,
  setFile,
  urls,
  onCopy,
  onTestZalo,
  onSetZaloWebhook,
  testingZalo,
  settingWebhook,
}: CoreTabProps) {
  if (tab === "seo") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Search} title="Cấu hình SEO & Thông tin cơ bản" />
        <div className="space-y-5 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Tên website</label>
              <input className={FIELD_CLASS} value={site.site_name} onChange={(e) => setField("site_name", e.target.value)} placeholder="Tên website" />
            </div>
            <div>
              <label className={LABEL_CLASS}>Tiêu đề SEO</label>
              <input className={FIELD_CLASS} value={site.seo_title} onChange={(e) => setField("seo_title", e.target.value)} placeholder="Tiêu đề SEO" />
              <span className={HINT_CLASS}>Tiêu đề hiển thị trên tab trình duyệt và kết quả tìm kiếm</span>
            </div>
            <div>
              <label className={LABEL_CLASS}>Tác giả</label>
              <input className={FIELD_CLASS} value={site.site_author} onChange={(e) => setField("site_author", e.target.value)} placeholder="Tác giả" />
            </div>
            <div>
              <label className={LABEL_CLASS}>Bật Tắt Giao Diện</label>
              <select className={FIELD_CLASS} value={site.custom_auth_template} onChange={(e) => setField("custom_auth_template", e.target.value)}>
                <option value="default">V1</option>
                <option value="custom1">V2</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={LABEL_CLASS}>Mô tả website</label>
              <textarea rows={3} className={TEXTAREA_CLASS} value={site.site_description} onChange={(e) => setField("site_description", e.target.value)} placeholder="Mô tả website" />
            </div>
            <div className="md:col-span-2">
              <label className={LABEL_CLASS}>Từ khóa (phân cách bằng dấu phẩy)</label>
              <input className={FIELD_CLASS} value={site.site_keywords} onChange={(e) => setField("site_keywords", e.target.value)} placeholder="keyword1, keyword2, keyword3" />
              <span className={HINT_CLASS}>
                Ví dụ: smm panel, tăng like facebook, tăng follow instagram, tăng view youtube, tăng subscribers, smm panel giá rẻ, smm panel tự động, dịch vụ smm
              </span>
            </div>
          </div>

          <hr className="border-[#DBE0E5]/70 dark:border-[#3E4853]" />

          <div className="space-y-4">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Custom Scripts</h3>
            <AlertBox tone="info">
              <strong>Lưu ý:</strong> Các script sẽ được thêm vào các vị trí tương ứng trong HTML. Chỉ thêm code hợp lệ và an toàn.
            </AlertBox>
            <div>
              <label className={LABEL_CLASS}>Custom Script Header</label>
              <textarea
                rows={5}
                className={`${TEXTAREA_CLASS} font-mono`}
                value={site.custom_script_header}
                onChange={(e) => setField("custom_script_header", e.target.value)}
                placeholder="Script sẽ được thêm vào thẻ <head>..."
              />
              <span className={HINT_CLASS}>Ví dụ: Google Analytics, Facebook Pixel, Meta Tags...</span>
            </div>
            <div>
              <label className={LABEL_CLASS}>Custom Script Body</label>
              <textarea
                rows={5}
                className={`${TEXTAREA_CLASS} font-mono`}
                value={site.custom_script_body}
                onChange={(e) => setField("custom_script_body", e.target.value)}
                placeholder="Script sẽ được thêm ngay sau thẻ <body>..."
              />
              <span className={HINT_CLASS}>Ví dụ: Chat widgets, tracking scripts...</span>
            </div>
            <div>
              <label className={LABEL_CLASS}>Custom Script Footer</label>
              <textarea
                rows={5}
                className={`${TEXTAREA_CLASS} font-mono`}
                value={site.custom_script_footer}
                onChange={(e) => setField("custom_script_footer", e.target.value)}
                placeholder="Script sẽ được thêm trước thẻ </body>..."
              />
              <span className={HINT_CLASS}>Ví dụ: Analytics scripts, external libraries...</span>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (tab === "images") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={ImageIcon} title="Logo & Hình ảnh" />
        <div className="grid gap-5 p-5 md:grid-cols-3">
          <ImageUploadBox label="Logo" currentUrl={site.logo_url} file={files.logo} onFileChange={(f) => setFile("logo", f)} emptyLabel="Chưa có logo" />
          <ImageUploadBox label="Banner" currentUrl={site.banner_url} file={files.banner} onFileChange={(f) => setFile("banner", f)} emptyLabel="Chưa có banner" />
          <ImageUploadBox label="Favicon" currentUrl={site.favicon_url} file={files.favicon} onFileChange={(f) => setFile("favicon", f)} smallPreview emptyLabel="Chưa có favicon" />
        </div>
      </section>
    )
  }

  if (tab === "social") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Share2} title="SEO Mạng xã hội" />
        <div className="space-y-6 p-5">
          <div className="space-y-4">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Open Graph (Facebook)</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>OG Title</label>
                <input className={FIELD_CLASS} value={site.og_title} onChange={(e) => setField("og_title", e.target.value)} placeholder="OG Title" />
              </div>
              <ImageUploadBox label="OG Image" currentUrl={site.og_image_url} file={files.og_image} onFileChange={(f) => setFile("og_image", f)} emptyLabel="Chưa có OG Image" />
              <div className="md:col-span-2">
                <label className={LABEL_CLASS}>OG Description</label>
                <textarea rows={2} className={TEXTAREA_CLASS} value={site.og_description} onChange={(e) => setField("og_description", e.target.value)} placeholder="OG Description" />
              </div>
            </div>
          </div>

          <hr className="border-[#DBE0E5]/70 dark:border-[#3E4853]" />

          <div className="space-y-4">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Twitter Card</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className={LABEL_CLASS}>Twitter Card Type</label>
                  <select className={FIELD_CLASS} value={site.twitter_card} onChange={(e) => setField("twitter_card", e.target.value)}>
                    <option value="summary">Summary</option>
                    <option value="summary_large_image">Summary Large Image</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Twitter Title</label>
                  <input className={FIELD_CLASS} value={site.twitter_title} onChange={(e) => setField("twitter_title", e.target.value)} placeholder="Twitter Title" />
                </div>
              </div>
              <ImageUploadBox label="Twitter Image" currentUrl={site.twitter_image_url} file={files.twitter_image} onFileChange={(f) => setFile("twitter_image", f)} emptyLabel="Chưa có Twitter Image" />
              <div className="md:col-span-2">
                <label className={LABEL_CLASS}>Twitter Description</label>
                <textarea rows={2} className={TEXTAREA_CLASS} value={site.twitter_description} onChange={(e) => setField("twitter_description", e.target.value)} placeholder="Twitter Description" />
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (tab === "contact") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={User} title="Thông tin liên hệ Admin" />
        <div className="grid gap-4 p-5 md:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Tên Admin</label>
            <input className={FIELD_CLASS} value={site.admin_name} onChange={(e) => setField("admin_name", e.target.value)} placeholder="Tên Admin" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Email Admin</label>
            <input type="email" className={FIELD_CLASS} value={site.admin_email} onChange={(e) => setField("admin_email", e.target.value)} placeholder="admin@example.com" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Số điện thoại</label>
            <input className={FIELD_CLASS} value={site.admin_phone} onChange={(e) => setField("admin_phone", e.target.value)} placeholder="0123456789" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Facebook</label>
            <input className={FIELD_CLASS} value={site.admin_facebook} onChange={(e) => setField("admin_facebook", e.target.value)} placeholder="https://facebook.com/username hoặc username" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Zalo</label>
            <input className={FIELD_CLASS} value={site.admin_zalo} onChange={(e) => setField("admin_zalo", e.target.value)} placeholder="0123456789" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Telegram</label>
            <input className={FIELD_CLASS} value={site.admin_telegram} onChange={(e) => setField("admin_telegram", e.target.value)} placeholder="username hoặc @username" />
          </div>
        </div>
      </section>
    )
  }

  if (tab === "recaptcha") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={ShieldCheck} title="Cấu hình reCAPTCHA" />
        <div className="space-y-4 p-5">
          <AlertBox tone="info">
            <strong>Lưu ý:</strong> Bạn cần đăng ký tài khoản tại{" "}
            <a href="https://www.google.com/recaptcha/admin" target="_blank" rel="noreferrer" className="font-semibold underline">
              Google reCAPTCHA
            </a>{" "}
            để lấy Site Key và Secret Key.
          </AlertBox>
          <SwitchField id="recaptcha_enabled" label="Bật reCAPTCHA cho Login/Register" checked={site.recaptcha_enabled} onChange={(v) => setField("recaptcha_enabled", v)} />
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Site Key</label>
              <input className={FIELD_CLASS} value={site.recaptcha_site_key} onChange={(e) => setField("recaptcha_site_key", e.target.value)} placeholder="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" />
            </div>
            <div>
              <label className={LABEL_CLASS}>Secret Key</label>
              <input className={FIELD_CLASS} value={site.recaptcha_secret_key} onChange={(e) => setField("recaptcha_secret_key", e.target.value)} placeholder="6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (tab === "smtp") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Mail} title="Cấu hình SMTP Mail" />
        <div className="space-y-5 p-5">
          <AlertBox tone="info">
            <strong>Lưu ý:</strong> Khi bật SMTP, hệ thống sẽ gửi email thông báo khi có thành viên đăng nhập.
          </AlertBox>
          <SwitchField id="smtp_enabled" label="Bật SMTP" checked={site.smtp_enabled} onChange={(v) => setField("smtp_enabled", v)} />
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>SMTP Host</label>
              <input className={FIELD_CLASS} value={site.smtp_host} onChange={(e) => setField("smtp_host", e.target.value)} placeholder="smtp.gmail.com" />
            </div>
            <div>
              <label className={LABEL_CLASS}>SMTP Port</label>
              <input type="number" className={FIELD_CLASS} value={site.smtp_port} onChange={(e) => setField("smtp_port", e.target.value)} placeholder="587" />
            </div>
            <div>
              <label className={LABEL_CLASS}>SMTP Username</label>
              <input className={FIELD_CLASS} value={site.smtp_username} onChange={(e) => setField("smtp_username", e.target.value)} placeholder="your-email@gmail.com" />
            </div>
            <div>
              <label className={LABEL_CLASS}>SMTP Password</label>
              <input type="password" className={FIELD_CLASS} value={site.smtp_password} onChange={(e) => setField("smtp_password", e.target.value)} placeholder="••••••••" />
            </div>
            <div>
              <label className={LABEL_CLASS}>Encryption</label>
              <select className={FIELD_CLASS} value={site.smtp_encryption} onChange={(e) => setField("smtp_encryption", e.target.value)}>
                <option value="tls">TLS</option>
                <option value="ssl">SSL</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>From Address</label>
              <input type="email" className={FIELD_CLASS} value={site.smtp_from_address} onChange={(e) => setField("smtp_from_address", e.target.value)} placeholder="noreply@example.com" />
            </div>
            <div>
              <label className={LABEL_CLASS}>From Name</label>
              <input className={FIELD_CLASS} value={site.smtp_from_name} onChange={(e) => setField("smtp_from_name", e.target.value)} placeholder="Website Name" />
            </div>
          </div>

          <hr className="border-[#DBE0E5]/70 dark:border-[#3E4853]" />

          <div className="space-y-4">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Cấu hình Resend (Dự phòng khi Gmail vượt giới hạn)</h3>
            <AlertBox tone="warning">
              <strong>Lưu ý:</strong> Resend sẽ tự động được sử dụng khi Gmail vượt quá giới hạn gửi email hàng ngày. Vui lòng đăng ký tại{" "}
              <a href="https://resend.com" target="_blank" rel="noreferrer" className="font-semibold underline">
                resend.com
              </a>{" "}
              để lấy API key.
            </AlertBox>
            <SwitchField id="resend_enabled" label="Bật Resend (Dự phòng)" checked={site.resend_enabled} onChange={(v) => setField("resend_enabled", v)} />
            <div>
              <label className={LABEL_CLASS}>Resend API Key</label>
              <input className={FIELD_CLASS} value={site.resend_api_key} onChange={(e) => setField("resend_api_key", e.target.value)} placeholder="re_xxxxxxxxx" />
              <span className={HINT_CLASS}>Lấy API key từ Resend Dashboard</span>
            </div>
            <div>
              <label className={LABEL_CLASS}>Resend Webhook Secret (Tùy chọn)</label>
              <input className={FIELD_CLASS} value={site.resend_webhook_secret} onChange={(e) => setField("resend_webhook_secret", e.target.value)} placeholder="whsec_xxxxxxxxx" />
              <span className={HINT_CLASS}>Lấy webhook secret từ Resend Webhooks để xác thực webhook requests.</span>
            </div>
            <AlertBox tone="info">
              <strong>Webhook Endpoint:</strong> Package tự động tạo endpoint tại <code>/resend/webhook</code>. Ví dụ: <code>{urls.resend_webhook}</code>
            </AlertBox>
          </div>
        </div>
      </section>
    )
  }

  if (tab === "google") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Globe} title="Cấu hình Google Login" />
        <div className="space-y-4 p-5">
          <AlertBox tone="info">
            <div className="font-bold">Hướng dẫn cấu hình Google Console:</div>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                Truy cập{" "}
                <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="font-semibold underline">
                  Google Cloud Console
                </a>{" "}
                và tạo OAuth 2.0 Client ID.
              </li>
              <li>
                Authorized JavaScript origins: <code>{urls.origin}</code>
              </li>
              <li>
                Authorized redirect URIs: <code>{urls.google_callback}</code>
              </li>
              <li>Copy Client ID và Client Secret vào form bên dưới.</li>
            </ol>
          </AlertBox>
          <SwitchField id="google_login_enabled" label="Bật đăng nhập bằng Google" checked={site.google_login_enabled} onChange={(v) => setField("google_login_enabled", v)} />
          <CopyUrlField label="Authorized JavaScript origins" value={urls.origin} onCopy={onCopy} hint="Thêm vào Authorized JavaScript origins trong Google Cloud Console" />
          <CopyUrlField label="Authorized redirect URIs (Callback URL)" value={urls.google_callback} onCopy={onCopy} hint="Thêm vào Authorized redirect URIs trong Google Cloud Console" />
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Google Client ID</label>
              <input className={FIELD_CLASS} value={site.google_client_id} onChange={(e) => setField("google_client_id", e.target.value)} placeholder="xxxxx.apps.googleusercontent.com" />
            </div>
            <div>
              <label className={LABEL_CLASS}>Google Client Secret</label>
              <input className={FIELD_CLASS} value={site.google_client_secret} onChange={(e) => setField("google_client_secret", e.target.value)} placeholder="GOCSPX-xxxxx" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (tab === "zalo") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={MessageCircle} title="Cấu hình Zalo Login" />
        <div className="space-y-4 p-5">
          <AlertBox tone="info">
            <div className="font-bold">Hướng dẫn cấu hình Zalo OAuth V4:</div>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                Truy cập{" "}
                <a href="https://developers.zalo.me/" target="_blank" rel="noreferrer" className="font-semibold underline">
                  Zalo Developers
                </a>{" "}
                và chọn/tạo ứng dụng.
              </li>
              <li>
                Cấu hình Callback URL: <code>{urls.zalo_callback}</code>
              </li>
              <li>Copy App ID và Secret Key vào form bên dưới (OAuth V4 sử dụng PKCE).</li>
            </ol>
          </AlertBox>
          <SwitchField id="zalo_login_enabled" label="Bật đăng nhập bằng Zalo" checked={site.zalo_login_enabled} onChange={(v) => setField("zalo_login_enabled", v)} />
          <CopyUrlField label="Callback URL (Redirect URI)" value={urls.zalo_callback} onCopy={onCopy} hint="Thêm vào Callback URL trong Zalo Developers (mục Đăng nhập)" />
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Zalo App ID</label>
              <input className={FIELD_CLASS} value={site.zalo_app_id} onChange={(e) => setField("zalo_app_id", e.target.value)} placeholder="Nhập App ID từ Zalo Developers" />
            </div>
            <div>
              <label className={LABEL_CLASS}>Zalo Secret Key</label>
              <input className={FIELD_CLASS} value={site.zalo_secret_key} onChange={(e) => setField("zalo_secret_key", e.target.value)} placeholder="Nhập Secret Key từ Zalo Developers" />
            </div>
          </div>
          <AlertBox tone="warning">
            <div className="font-bold">Lưu ý quan trọng về OAuth V4:</div>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              <li>OAuth Code có hiệu lực 10 phút và chỉ sử dụng 1 lần.</li>
              <li>Access Token có hiệu lực 1 giờ, Refresh Token tối đa 30 ngày.</li>
            </ul>
          </AlertBox>
        </div>
      </section>
    )
  }

  if (tab === "connection") {
    return (
      <section className={CARD_CLASS}>
        <SectionHeader icon={Plug} title="Cấu hình Kết nối" />
        <div className="space-y-6 p-5">
          {/* Telegram */}
          <div className="space-y-4">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Telegram</h3>
            <AlertBox tone="info">
              <strong>Hướng dẫn:</strong> Tạo bot Telegram qua{" "}
              <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" className="font-semibold underline">
                @BotFather
              </a>
              , lấy Bot Token và Chat ID để nhận thông báo.
            </AlertBox>
            <SwitchField id="telegram_enabled" label="Bật Telegram thông báo" checked={site.telegram_enabled} onChange={(v) => setField("telegram_enabled", v)} />
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Telegram Bot Token</label>
                <input className={FIELD_CLASS} value={site.telegram_bot_token} onChange={(e) => setField("telegram_bot_token", e.target.value)} placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz" />
                <span className={HINT_CLASS}>Lấy từ @BotFather</span>
              </div>
              <div>
                <label className={LABEL_CLASS}>Telegram Chat ID</label>
                <input className={FIELD_CLASS} value={site.telegram_chat_id} onChange={(e) => setField("telegram_chat_id", e.target.value)} placeholder="123456789" />
                <span className={HINT_CLASS}>Chat ID để nhận thông báo</span>
              </div>
            </div>
          </div>

          <hr className="border-[#DBE0E5]/70 dark:border-[#3E4853]" />

          {/* Zalo Bot */}
          <div className="space-y-4">
            <h3 className="text-[13.5px] font-bold text-[#1D2630] dark:text-white">Zalo Bot</h3>
            <AlertBox tone="info">
              <strong>Hướng dẫn:</strong> Tạo bot Zalo qua{" "}
              <a href="https://developers.zalo.me/docs/api/official-account-api/tai-lieu/tim-hieu-ve-bot" target="_blank" rel="noreferrer" className="font-semibold underline">
                Zalo Developers
              </a>
              , lấy Bot Token và thiết lập webhook để nhận thông báo tự động.
            </AlertBox>
            <SwitchField id="zalo_enabled" label="Bật Zalo Bot thông báo" checked={site.zalo_enabled} onChange={(v) => setField("zalo_enabled", v)} />
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Zalo Bot Token</label>
                <input className={FIELD_CLASS} value={site.zalo_bot_token} onChange={(e) => setField("zalo_bot_token", e.target.value)} placeholder="Nhập Bot Token từ Zalo" />
                <span className={HINT_CLASS}>Lấy từ Zalo Developers</span>
              </div>
              <div>
                <label className={LABEL_CLASS}>Zalo Chat ID</label>
                <div className="flex gap-2">
                  <input className={FIELD_CLASS} value={site.zalo_chat_id} onChange={(e) => setField("zalo_chat_id", e.target.value)} placeholder="Sẽ tự động lấy khi nhắn tin vào bot" />
                  <button
                    type="button"
                    onClick={onTestZalo}
                    disabled={testingZalo}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#4680FF] px-3 text-[12px] font-semibold text-[#4680FF] hover:bg-[#4680FF]/10 disabled:opacity-60"
                  >
                    <Send className="size-3.5" /> {testingZalo ? "Đang test..." : "Test"}
                  </button>
                </div>
                <span className={HINT_CLASS}>Nhắn tin vào bot để tự động lấy Chat ID</span>
              </div>
              <div>
                <label className={LABEL_CLASS}>Webhook URL</label>
                <div className="flex gap-2">
                  <input className={FIELD_CLASS} value={site.zalo_webhook_url} onChange={(e) => setField("zalo_webhook_url", e.target.value)} placeholder={urls.zalo_webhook_default} />
                  <button
                    type="button"
                    onClick={onSetZaloWebhook}
                    disabled={settingWebhook}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#2CA87F] px-3 text-[12px] font-semibold text-[#2CA87F] hover:bg-[#2CA87F]/10 disabled:opacity-60"
                  >
                    <Link2 className="size-3.5" /> {settingWebhook ? "Đang set..." : "Set Webhook"}
                  </button>
                </div>
                <span className={HINT_CLASS}>URL nhận webhook từ Zalo (HTTPS required)</span>
              </div>
              <div>
                <label className={LABEL_CLASS}>Webhook Secret Token</label>
                <input className={FIELD_CLASS} value={site.zalo_webhook_secret_token} onChange={(e) => setField("zalo_webhook_secret_token", e.target.value)} placeholder="Tạo secret token từ 8-256 ký tự" />
                <span className={HINT_CLASS}>Secret token để xác thực webhook (8-256 ký tự)</span>
              </div>
            </div>
            <AlertBox tone="warning">
              <strong>Lưu ý:</strong> Sau khi nhập Bot Token và Secret Token, nhấn &quot;Set Webhook&quot; để thiết lập. Sau đó nhắn tin vào bot Zalo để tự động lấy Chat ID.
            </AlertBox>
          </div>
        </div>
      </section>
    )
  }

  return null
}
