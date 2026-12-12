"use client"

import * as React from "react"
import { Spin } from "antd"
import { Award, Save } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface LevelRow {
  id: number
  name: string
  display_name: string
  order: number
  min_deposit: number
  benefits: string | null
  is_active: boolean
}

const FIELD =
  "w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const nf = new Intl.NumberFormat("vi-VN")

export default function AdminLevelsPage() {
  const messageApi = useNotify()
  const [levels, setLevels] = React.useState<LevelRow[]>([])
  const [deposits, setDeposits] = React.useState<Record<number, string>>({})
  const [benefits, setBenefits] = React.useState<Record<number, string>>({})
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [version, setVersion] = React.useState(0)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    laravelApiFetch("/admin/levels")
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Không thể tải danh sách cấp bậc.")
        if (!active) return
        const list = (data.levels || []) as LevelRow[]
        setLevels(list)
        setDeposits(Object.fromEntries(list.map((l) => [l.id, String(l.min_deposit)])))
        setBenefits(Object.fromEntries(list.map((l) => [l.id, l.benefits || ""])))
      })
      .catch((e: unknown) => {
        if (active) messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi, version])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await laravelApiFetch("/admin/levels/update-deposit-thresholds", {
        method: "POST",
        body: JSON.stringify({
          levels: levels.map((l) => ({
            id: l.id,
            min_deposit: Number(deposits[l.id]) || 0,
            benefits: benefits[l.id] || null,
          })),
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { message?: string; errors?: Record<string, string[]> }
      if (!res.ok) {
        const first = data.errors ? Object.values(data.errors).flat().join(", ") : ""
        throw new Error(first || data.message || "Không thể lưu cấu hình.")
      }
      messageApi.success(data.message || "Cập nhật mốc nạp tiền và lợi ích thành công!")
      setVersion((v) => v + 1)
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu cấu hình.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Cấu hình mốc nạp tiền cấp bậc</h1>
        <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Cấu hình mốc nạp tiền để lên cấp bậc</p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-4 py-4 dark:border-[#3E4853]">
          <Award className="size-5 text-[#4680FF]" />
          <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">Danh sách cấp bậc</h2>
        </div>
        <Spin spinning={loading}>
          <form onSubmit={save} className="p-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-[13px]">
                <thead>
                  <tr className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                    <th className="px-3 py-2">Cấp bậc</th>
                    <th className="px-3 py-2">Tên hiển thị</th>
                    <th className="px-3 py-2">Thứ tự</th>
                    <th className="px-3 py-2">Mốc nạp tiền (VND)</th>
                    <th className="px-3 py-2">Lợi ích</th>
                    <th className="px-3 py-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="dark:text-white">
                  {levels.map((l) => (
                    <tr key={l.id} className="border-t border-[#DBE0E5]/60 align-top dark:border-[#3E4853]">
                      <td className="px-3 py-3">
                        <span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">{l.name}</span>
                      </td>
                      <td className="px-3 py-3 font-semibold">{l.display_name}</td>
                      <td className="px-3 py-3 text-[#5B6B79]">{l.order}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            required
                            value={deposits[l.id] ?? ""}
                            onChange={(e) => setDeposits((c) => ({ ...c, [l.id]: e.target.value }))}
                            className={`${FIELD} h-10`}
                          />
                          <span className="text-[12px] text-[#5B6B79]">VND</span>
                        </div>
                        <div className="mt-1 text-[11.5px] text-[#8996A4]">
                          Hiện tại: {nf.format(l.min_deposit)} VND
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <textarea
                          rows={3}
                          value={benefits[l.id] ?? ""}
                          onChange={(e) => setBenefits((c) => ({ ...c, [l.id]: e.target.value }))}
                          placeholder="Nhập lợi ích khi lên cấp bậc này..."
                          className={`${FIELD} py-2`}
                        />
                        <div className="mt-1 text-[11.5px] text-[#8996A4]">Lợi ích sẽ hiển thị ở trang client</div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            l.is_active ? "bg-[#2CA87F]/10 text-[#2CA87F]" : "bg-[#EF4444]/10 text-[#EF4444]"
                          }`}
                        >
                          {l.is_active ? "Hoạt động" : "Tạm dừng"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-5 text-[13px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-60"
              >
                <Save className="size-4" /> {saving ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        </Spin>
      </section>
    </AdminLayout>
  )
}
