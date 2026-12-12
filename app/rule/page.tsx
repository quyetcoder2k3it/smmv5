"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Spin } from "antd"
import { ArrowLeft, CheckCircle2, FileText } from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { sanitizeHtml } from "@/lib/sanitize-html"

interface TermsPayload {
  terms_of_service?: string
  logged_in?: boolean
  has_accepted?: boolean
  terms_accepted_at?: string | null
  error?: string
}

function formatDateTimeFull(iso?: string | null): string {
  if (!iso) return "N/A"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export default function RulePage() {
  const router = useRouter()
  const messageApi = useNotify()
  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi

  const [loading, setLoading] = React.useState(true)
  const [termsHtml, setTermsHtml] = React.useState("")
  const [loggedIn, setLoggedIn] = React.useState(false)
  const [hasAccepted, setHasAccepted] = React.useState(false)
  const [acceptedAt, setAcceptedAt] = React.useState<string | null>(null)
  const [checked, setChecked] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)

  const loadTerms = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/terms")
      const d = (await res.json()) as TermsPayload
      if (res.ok) {
        setTermsHtml((d.terms_of_service || "").trim())
        setLoggedIn(Boolean(d.logged_in))
        setHasAccepted(Boolean(d.has_accepted))
        setAcceptedAt(d.terms_accepted_at || null)
      }
    } catch {
      messageApiRef.current.error("Không thể tải điều khoản sử dụng.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadTerms()
  }, [loadTerms])

  async function handleAccept(e: React.FormEvent) {
    e.preventDefault()
    if (!checked) {
      messageApi.warning("Bạn phải đồng ý với điều khoản để tiếp tục sử dụng dịch vụ.")
      return
    }
    setSubmitting(true)
    try {
      const res = await laravelApiFetch("/terms/accept", {
        method: "POST",
        body: JSON.stringify({ accepted: true }),
      })
      const d = (await res.json()) as {
        ok?: boolean
        message?: string
        error?: string
        terms_accepted_at?: string | null
      }
      if (!res.ok || d.error) {
        messageApi.error(d.error || "Không thể xác nhận điều khoản.")
        return
      }
      messageApi.success(
        d.message || "Bạn đã đồng ý với điều khoản sử dụng. Bây giờ bạn có thể sử dụng dịch vụ."
      )
      setHasAccepted(true)
      setAcceptedAt(d.terms_accepted_at || new Date().toISOString())
      router.push("/home")
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Page Header (1:1 Laravel client/terms/index) */}
        <div>
          <h1 className="text-[20px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            Điều khoản
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
            Bạn sử dụng dịch vụ, nghĩa là đồng ý với điều khoản của chúng tôi
          </p>
        </div>

        {/* Main Card (1:1 Laravel client/terms/index) */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
          <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <h2 className="flex items-center gap-2 text-[15.5px] font-bold text-slate-900 dark:text-white">
              <FileText className="size-4.5 text-blue-600 dark:text-blue-400" />
              Điều khoản sử dụng
            </h2>
          </div>

          <div className="p-5 sm:p-6">
            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center">
                <Spin size="large" />
              </div>
            ) : termsHtml ? (
              <div className="space-y-6">
                {/* Scrollable Terms Content */}
                <div
                  className="prose prose-slate max-h-[520px] max-w-none overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/40 p-5 text-[14px] leading-relaxed dark:prose-invert dark:border-white/[0.06] dark:bg-white/[0.02]"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(termsHtml) }}
                />

                {loggedIn ? (
                  !hasAccepted ? (
                    <div className="border-t border-slate-100 pt-5 dark:border-white/[0.06]">
                      <form onSubmit={handleAccept} className="space-y-4">
                        <label className="flex cursor-pointer items-center gap-2.5 text-[13.5px] font-semibold text-slate-800 select-none dark:text-slate-200">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => setChecked(e.target.checked)}
                            required
                            className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>Tôi đã đọc và đồng ý với các điều khoản sử dụng trên</span>
                        </label>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <CheckCircle2 className="size-4" />
                            {submitting ? "Đang xác nhận..." : "Đồng ý và tiếp tục"}
                          </button>
                          <Link
                            href="/new"
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
                          >
                            <ArrowLeft className="size-4" />
                            Quay lại
                          </Link>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 rounded-xl border border-dashed border-emerald-500/70 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                        <div className="text-[13.5px]">
                          <div className="font-bold">
                            Bạn đã đồng ý với điều khoản sử dụng.
                          </div>
                          <div className="mt-1 text-[12.5px] opacity-90">
                            Thời gian đồng ý: {formatDateTimeFull(acceptedAt)}
                          </div>
                        </div>
                      </div>
                      <div>
                        <Link
                          href="/new"
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
                        >
                          <ArrowLeft className="size-4" />
                          Quay lại
                        </Link>
                      </div>
                    </div>
                  )
                ) : (
                  <div>
                    <Link
                      href="/home"
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
                    >
                      <ArrowLeft className="size-4" />
                      Quay lại
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              /* Empty State (1:1 Laravel client/terms/index) */
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <FileText className="mb-3 size-12 text-slate-300 dark:text-slate-600" />
                <h3 className="text-[16px] font-bold text-slate-800 dark:text-white">
                  Chưa có điều khoản
                </h3>
                <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
                  Điều khoản sử dụng đang được cập nhật. Vui lòng quay lại sau.
                </p>
                <Link
                  href="/new"
                  className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <ArrowLeft className="size-4" />
                  Về trang chủ
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
