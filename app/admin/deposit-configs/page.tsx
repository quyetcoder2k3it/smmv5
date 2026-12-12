"use client"

import * as React from "react"
import { Spin } from "antd"
import { Check, Sliders } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface DepositConfig {
  id: number
  invoice_content_template: string
  invoice_expire_minutes: number
  min_amount: number
  max_amount: number
  is_active: boolean
}

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] font-semibold text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const TEXTAREA =
  "w-full rounded-xl border border-[#DBE0E5] bg-white p-3 text-[13px] font-semibold text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"
const HINT = "mt-1 block text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]"

export default function AdminDepositConfigsPage() {
  const messageApi = useNotify()
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [template, setTemplate] = React.useState("")
  const [expireMinutes, setExpireMinutes] = React.useState("30")
  const [minAmount, setMinAmount] = React.useState("10000")
  const [maxAmount, setMaxAmount] = React.useState("100000000")
  const [isActive, setIsActive] = React.useState(true)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    laravelApiFetch("/admin/deposit-configs")
      .then(async (res) => {
        const d = (await res.json().catch(() => ({}))) as { config?: DepositConfig; error?: string }
        if (!res.ok) throw new Error(d.error || "Không thể tải cấu hình nạp tiền.")
        if (!active || !d.config) return
        setTemplate(d.config.invoice_content_template)
        setExpireMinutes(String(d.config.invoice_expire_minutes))
        setMinAmount(String(d.config.min_amount))
        setMaxAmount(String(d.config.max_amount))
        setIsActive(d.config.is_active)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await laravelApiFetch("/admin/deposit-configs", {
        method: "POST",
        body: JSON.stringify({
          invoice_content_template: template,
          invoice_expire_minutes: Number(expireMinutes),
          min_amount: Number(minAmount),
          max_amount: Number(maxAmount),
          is_active: isActive,
        }),
      })
      const d = (await res.json().catch(() => ({}))) as {
        message?: string
        error?: string
        errors?: Record<string, string[]>
        config?: DepositConfig
      }
      if (!res.ok) {
        const first = d.errors ? Object.values(d.errors).flat().join(", ") : ""
        throw new Error(first || d.message || d.error || "Không thể lưu cấu hình.")
      }
      if (d.config) {
        setTemplate(d.config.invoice_content_template)
        setExpireMinutes(String(d.config.invoice_expire_minutes))
        setMinAmount(String(d.config.min_amount))
        setMaxAmount(String(d.config.max_amount))
        setIsActive(d.config.is_active)
      }
      messageApi.success(d.message || "Cập nhật cấu hình nạp tiền thành công!")
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu cấu hình.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout title="Cấu hình nạp tiền" breadcrumb="Admin / Thanh toán / Cấu hình nạp tiền">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Cấu hình nạp tiền</h1>
        <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Cấu hình hệ thống nạp tiền tự động</p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
          <Sliders className="size-4.5 text-[#4680FF]" />
          <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Cấu hình nạp tiền</h2>
        </div>

        <Spin spinning={loading}>
          <form onSubmit={submit} className="space-y-4 p-5">
            <div>
              <label className={LABEL}>
                Template nội dung hóa đơn <span className="text-[#EF4444]">*</span>
              </label>
              <textarea
                rows={3}
                required
                className={TEXTAREA}
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                placeholder="Ví dụ: NAP{random} {date} {time}"
              />
              <span className={HINT}>
                Các placeholder: <code>{"{random}"}</code> - số ngẫu nhiên, <code>{"{date}"}</code> - ngày tháng,{" "}
                <code>{"{time}"}</code> - giờ phút giây
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={LABEL}>
                  Thời gian hết hạn (phút) <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={1440}
                  required
                  className={FIELD}
                  value={expireMinutes}
                  onChange={(e) => setExpireMinutes(e.target.value)}
                />
                <span className={HINT}>Thời gian hóa đơn tồn tại (1-1440 phút)</span>
              </div>

              <div>
                <label className={LABEL}>
                  Số tiền tối thiểu (₫) <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="number"
                  min={1000}
                  required
                  className={FIELD}
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                />
                <span className={HINT}>Số tiền tối thiểu để tạo hóa đơn</span>
              </div>

              <div>
                <label className={LABEL}>
                  Số tiền tối đa (₫) <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="number"
                  min={1000}
                  required
                  className={FIELD}
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                />
                <span className={HINT}>Số tiền tối đa để tạo hóa đơn</span>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-[#1D2630] dark:text-white">
              <input
                type="checkbox"
                className="size-4"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Kích hoạt cấu hình này
            </label>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving || loading}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-5 text-[13px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-60"
              >
                <Check className="size-4" /> {saving ? "Đang lưu..." : "Lưu cấu hình"}
              </button>
            </div>
          </form>
        </Spin>
      </section>
    </AdminLayout>
  )
}
