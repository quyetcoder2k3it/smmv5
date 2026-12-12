"use client"

import { laravelApiFetch, setClientToken } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Alert, Button, Checkbox, ConfigProvider, Form, Input, theme as antdTheme } from "antd"
import { ShieldCheck } from "lucide-react"
import { useNotify } from "@/components/providers/antd-provider"
import { RecaptchaBox } from "@/components/auth/recaptcha-box"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import "./auth-split.css"

interface AuthSplitViewProps {
  initialMode?: "login" | "register"
}

export function AuthSplitView({ initialMode = "login" }: AuthSplitViewProps) {
  const router = useRouter()
  const messageApi = useNotify()

  const [isSignUp, setIsSignUp] = React.useState(initialMode === "register")
  const [siteTitle, setSiteTitle] = React.useState("SMMTOP")
  const [logo, setLogo] = React.useState("")
  const [recaptchaEnabled, setRecaptchaEnabled] = React.useState(false)
  const [recaptchaSiteKey, setRecaptchaSiteKey] = React.useState("")
  const [recaptchaToken, setRecaptchaToken] = React.useState("")
  const [captchaReset, setCaptchaReset] = React.useState(0)

  // Login state
  const [loginIdentifier, setLoginIdentifier] = React.useState("")
  const [loginPassword, setLoginPassword] = React.useState("")
  const [totpCode, setTotpCode] = React.useState("")
  const [requiresTwoFactor, setRequiresTwoFactor] = React.useState(false)
  const [rememberMe, setRememberMe] = React.useState(true)
  const [loginLoading, setLoginLoading] = React.useState(false)
  const [loginError, setLoginError] = React.useState("")
  const [loginSuccess, setLoginSuccess] = React.useState("")

  // Register state
  const [regUsername, setRegUsername] = React.useState("")
  const [regPhone, setRegPhone] = React.useState("")
  const [regEmail, setRegEmail] = React.useState("")
  const [regPassword, setRegPassword] = React.useState("")
  const [regPasswordConfirm, setRegPasswordConfirm] = React.useState("")
  const [regRefCode, setRegRefCode] = React.useState("")
  const [regLoading, setRegLoading] = React.useState(false)
  const [regError, setRegError] = React.useState("")
  const logoUrl = getUploadThumbnailUrl(logo, 180, false)

  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    const ref = sp.get("ref")
    if (ref) setRegRefCode(ref)
    if (sp.get("installed") === "1") {
      const u = sp.get("username")
      if (u) setLoginIdentifier(u)
      setLoginSuccess("Cài đặt thành công, vui lòng đăng nhập!")
      messageApi.success("Cài đặt thành công, vui lòng đăng nhập!")
    }

    laravelApiFetch("/settings/public", { cache: "no-store" })
      .then((r) => r.json())
      .then(
        (d: {
          branding?: {
            site_name?: string | null
            logo?: string | null
            logo_dark?: string | null
          }
          security?: { recaptcha?: boolean; recaptcha_site_key?: string }
        }) => {
          if (d.branding?.site_name) setSiteTitle(d.branding.site_name)
          const resolvedLogo = d.branding?.logo_dark || d.branding?.logo || ""
          if (resolvedLogo) setLogo(resolvedLogo)
          if (d.security?.recaptcha && d.security.recaptcha_site_key) {
            setRecaptchaEnabled(true)
            setRecaptchaSiteKey(d.security.recaptcha_site_key)
          }
        }
      )
      .catch(() => { })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    const handlePopState = () => {
      setIsSignUp(window.location.pathname.includes("register"))
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  function switchToRegister() {
    setIsSignUp(true)
    setLoginError("")
    setRegError("")
    window.history.pushState(null, "", "/register")
    document.title = `Đăng ký tài khoản - ${siteTitle}`
  }

  function switchToLogin() {
    setIsSignUp(false)
    setLoginError("")
    setRegError("")
    window.history.pushState(null, "", "/login")
    document.title = `Đăng nhập Tài Khoản - ${siteTitle}`
  }

  async function handleLoginSubmit() {
    setLoginError("")
    if (!loginIdentifier.trim()) {
      messageApi.warning("Vui lòng nhập tên đăng nhập hoặc email.")
      return
    }
    if (!loginPassword) {
      messageApi.warning("Vui lòng nhập mật khẩu.")
      return
    }
    if (requiresTwoFactor && !totpCode.trim()) {
      messageApi.warning("Vui lòng nhập mã xác thực 2FA.")
      return
    }
    if (recaptchaEnabled && !recaptchaToken) {
      messageApi.warning("Vui lòng tích vào ô xác minh Google reCAPTCHA.")
      return
    }

    setLoginLoading(true)
    try {
      const res = await laravelApiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
          totpCode: totpCode.trim(),
          recaptchaToken,
        }),
      })
      const data = (await res.json()) as {
        error?: string
        message?: string
        token?: string
        requiresTwoFactor?: boolean
        requires_2fa?: boolean
        two_factor_method?: string
      }
      if (data.requires_2fa || data.requiresTwoFactor) {
        setRequiresTwoFactor(true)
        const msg =
          data.message ||
          (data.two_factor_method === "telegram"
            ? "Đã gửi mã OTP 6 số về Telegram của bạn. Vui lòng nhập mã để đăng nhập."
            : "Vui lòng nhập mã xác thực 2FA từ Google Authenticator.")
        setLoginError("")
        setLoginSuccess(msg)
        messageApi.info(msg)
        return
      }
      if (!res.ok) {
        const needs2FA = Boolean(data.requiresTwoFactor || data.requires_2fa)
        setRequiresTwoFactor(needs2FA)
        if (!needs2FA) setTotpCode("")
        const msg = data.error || "Đăng nhập thất bại."
        setLoginError(msg)
        messageApi.error(msg)
        if (recaptchaEnabled) {
          setRecaptchaToken("")
          setCaptchaReset((c) => c + 1)
        }
        return
      }
      if (data.token) setClientToken(data.token)
      messageApi.success("Đăng nhập thành công!")
      const sp = new URLSearchParams(window.location.search)
      const next = sp.get("next")
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/home"
      router.push(safeNext)
      router.refresh()
    } catch {
      const msg = "Không thể kết nối máy chủ."
      setLoginError(msg)
      messageApi.error(msg)
    } finally {
      setLoginLoading(false)
    }
  }

  async function handleRegisterSubmit() {
    setRegError("")
    const username = regUsername.trim().toLowerCase()
    const email = regEmail.trim().toLowerCase()
    const phone = regPhone.trim()

    if (!username || !email || !regPassword) {
      messageApi.warning("Vui lòng điền đầy đủ các thông tin bắt buộc.")
      return
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      const msg = "Tên đăng nhập không được chứa ký tự đặc biệt hoặc khoảng trắng."
      setRegError(msg)
      messageApi.error(msg)
      return
    }
    if (username.length < 3) {
      const msg = "Tên đăng nhập tối thiểu 3 ký tự."
      setRegError(msg)
      messageApi.error(msg)
      return
    }
    if (regPassword.length < 6) {
      const msg = "Mật khẩu tối thiểu 6 ký tự."
      setRegError(msg)
      messageApi.error(msg)
      return
    }
    if (regPassword !== regPasswordConfirm) {
      const msg = "Mật khẩu xác nhận không khớp."
      setRegError(msg)
      messageApi.error(msg)
      return
    }
    if (recaptchaEnabled && !recaptchaToken) {
      messageApi.warning("Vui lòng tích vào ô xác minh Google reCAPTCHA.")
      return
    }

    setRegLoading(true)
    try {
      const res = await laravelApiFetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: username,
          username,
          email,
          phone,
          password: regPassword,
          refCode: regRefCode.trim(),
          recaptchaToken,
        }),
      })
      const data = (await res.json()) as { error?: string; token?: string }
      if (!res.ok) {
        const msg = data.error || "Đăng ký thất bại."
        setRegError(msg)
        messageApi.error(msg)
        if (recaptchaEnabled) {
          setRecaptchaToken("")
          setCaptchaReset((c) => c + 1)
        }
        return
      }
      if (data.token) setClientToken(data.token)
      messageApi.success("Tạo tài khoản thành công!")
      router.push("/home")
      router.refresh()
    } catch {
      const msg = "Không thể kết nối máy chủ."
      setRegError(msg)
      messageApi.error(msg)
    } finally {
      setRegLoading(false)
    }
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#2563eb",
          borderRadius: 6,
          fontFamily:
            "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif",
        },
      }}
    >
      <div className={`auth-sliding-viewport ${isSignUp ? "mode-signup" : "mode-signin"}`}>
        {/* ============================================================== */}
        {/* SLIDING BANNER / IMAGE PANE                                    */}
        {/* ============================================================== */}
        <div className="auth-sliding-banner">
          <div className="auth-banner-header">
            <Link href="/" className="auth-banner-brand">
              {logoUrl ? (
                <img src={logoUrl} alt={siteTitle} className="auth-banner-logo" />
              ) : (
                <div className="auth-banner-text-logo">
                  <div className="auth-banner-logo-circle">⚡</div>
                  <span>{siteTitle}</span>
                </div>
              )}
            </Link>
          </div>

          <div className="auth-banner-center">
            <div className="auth-banner-illustration">
              <img
                src="/assets/images/icon.svg"
                alt={siteTitle}
                style={{
                  width: "100%",
                  maxWidth: 580,
                  maxHeight: "48vh",
                  height: "auto",
                  objectFit: "contain",
                  display: "block",
                  margin: "0 auto",
                }}
              />
            </div>

            <div className="auth-banner-copy">
              <h1 className="auth-banner-headline">
                {isSignUp ? (
                  <>
                    Khởi tạo tài khoản <br />
                    dễ dàng &amp; nhanh chóng.
                  </>
                ) : (
                  <>
                    Hệ thống dịch vụ <br />
                    mạng xã hội tự động.
                  </>
                )}
              </h1>
              <p className="auth-banner-sub">
                {isSignUp
                  ? "Đăng ký ngay để sử dụng dịch vụ tăng tương tác tự động 24/7 với chi phí tối ưu nhất"
                  : "Tăng tương tác đa nền tảng nhanh chóng, ổn định, bảo mật và chuyên nghiệp hơn"}
              </p>
            </div>
          </div>

          <div className="auth-banner-footer">
            <span>
              © {new Date().getFullYear()} {siteTitle}
            </span>
          </div>
        </div>

        {/* ============================================================== */}
        {/* LOGIN FORM PANE (Right side in Sign In mode)                   */}
        {/* ============================================================== */}
        <div className="auth-form-slot auth-slot-login">
          <div className="auth-form-inner">
            <div className="auth-form-top">
              <h2 className="auth-form-title">Đăng nhập</h2>
              <p className="auth-form-desc">
                Chào mừng bạn quay lại, vui lòng điền thông tin để đăng nhập.
              </p>
            </div>

            {!isSignUp && loginError && (
              <Alert
                title={loginError}
                type="error"
                showIcon
                closable
                onClose={() => setLoginError("")}
                style={{ marginBottom: 16 }}
              />
            )}

            {!isSignUp && loginSuccess && (
              <Alert
                title={loginSuccess}
                type="success"
                showIcon
                closable
                onClose={() => setLoginSuccess("")}
                style={{ marginBottom: 16 }}
              />
            )}

            <Form
              layout="vertical"
              onFinish={() => void handleLoginSubmit()}
              requiredMark={false}
              size="large"
              className="auth-standard-form"
            >
              <Form.Item label="Tên đăng nhập hoặc Email">
                <Input
                  placeholder="Nhập tên đăng nhập hoặc email..."
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  autoFocus={!isSignUp}
                />
              </Form.Item>

              <Form.Item label="Mật khẩu">
                <Input.Password
                  placeholder="••••••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </Form.Item>

              {requiresTwoFactor && (
                <Form.Item label="Mã bảo mật 2FA (Google Authenticator)">
                  <Input
                    prefix={<ShieldCheck className="size-4 text-amber-500" />}
                    placeholder="Nhập 6 số từ ứng dụng 2FA"
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                  />
                </Form.Item>
              )}

              {!isSignUp && recaptchaEnabled && recaptchaSiteKey && (
                <div style={{ marginBottom: 14 }}>
                  <RecaptchaBox
                    siteKey={recaptchaSiteKey}
                    onChange={setRecaptchaToken}
                    resetSignal={captchaReset}
                  />
                </div>
              )}

              <div className="auth-form-row-between">
                <Checkbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                >
                  Ghi nhớ đăng nhập
                </Checkbox>

                <Link href="/" className="auth-forgot-btn">
                  ← Về trang chủ
                </Link>
              </div>

              <Button
                type="primary"
                htmlType="submit"
                loading={loginLoading}
                block
                className="auth-primary-btn"
              >
                Đăng nhập
              </Button>
            </Form>

            <div className="auth-switch-prompt">
              <span>Chưa có tài khoản?</span>
              <button
                type="button"
                onClick={switchToRegister}
                className="auth-inline-switch-btn"
              >
                Đăng ký ngay
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* REGISTER FORM PANE (Left side in Sign Up mode)                 */}
        {/* ============================================================== */}
        <div className="auth-form-slot auth-slot-register">
          <div className="auth-form-inner">
            <div className="auth-form-top">
              <h2 className="auth-form-title">Tạo tài khoản</h2>
              <p className="auth-form-desc">
                Điền các thông tin dưới đây để đăng ký tài khoản mới.
              </p>
            </div>

            {isSignUp && regError && (
              <Alert
                title={regError}
                type="error"
                showIcon
                closable
                onClose={() => setRegError("")}
                style={{ marginBottom: 16 }}
              />
            )}

            <Form
              layout="vertical"
              onFinish={() => void handleRegisterSubmit()}
              requiredMark={false}
              size="large"
              className="auth-standard-form"
            >
              <div className="auth-grid-2">
                <Form.Item label="Tên đăng nhập">
                  <Input
                    placeholder="username (a-z, 0-9)"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                  />
                </Form.Item>

                <Form.Item label="Số điện thoại">
                  <Input
                    placeholder="0912345678"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                  />
                </Form.Item>
              </div>

              <Form.Item label="Email">
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </Form.Item>

              <div className="auth-grid-2">
                <Form.Item label="Mật khẩu">
                  <Input.Password
                    placeholder="Tối thiểu 6 ký tự"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                  />
                </Form.Item>

                <Form.Item label="Xác nhận mật khẩu">
                  <Input.Password
                    placeholder="Nhập lại mật khẩu"
                    value={regPasswordConfirm}
                    onChange={(e) => setRegPasswordConfirm(e.target.value)}
                  />
                </Form.Item>
              </div>

              <Form.Item label="Mã giới thiệu (không bắt buộc)">
                <Input
                  placeholder="Nhập mã nếu có"
                  value={regRefCode}
                  onChange={(e) => setRegRefCode(e.target.value)}
                />
              </Form.Item>

              {isSignUp && recaptchaEnabled && recaptchaSiteKey && (
                <div style={{ marginBottom: 12 }}>
                  <RecaptchaBox
                    siteKey={recaptchaSiteKey}
                    onChange={setRecaptchaToken}
                    resetSignal={captchaReset}
                  />
                </div>
              )}

              <p className="auth-terms-small">
                Bằng cách đăng ký, bạn đồng ý với{" "}
                <Link href="/rule" className="auth-terms-link">
                  Điều khoản sử dụng
                </Link>{" "}
                của hệ thống.
              </p>

              <Button
                type="primary"
                htmlType="submit"
                loading={regLoading}
                block
                className="auth-primary-btn"
              >
                Tạo tài khoản
              </Button>
            </Form>

            <div className="auth-switch-prompt">
              <span>Đã có tài khoản?</span>
              <button
                type="button"
                onClick={switchToLogin}
                className="auth-inline-switch-btn"
              >
                Đăng nhập ngay
              </button>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  )
}
