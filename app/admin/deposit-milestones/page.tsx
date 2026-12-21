"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import { ChevronLeft, ChevronRight, Filter, Inbox, List, Pencil, Plus, Trash2 } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface MilestoneRow {
  id: number
  min_amount: number
  bonus_percent: number
  display_bonus_percent: string
  expires_at_display: string | null
  expires_human: string | null
  is_expired: boolean
  duration_days: number | null
  is_active: boolean
}

interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

interface FormState {
  min_amount: string
  bonus_percent: string
  duration_days: string
  is_active: boolean
}

const EMPTY: FormState = { min_amount: "", bonus_percent: "", duration_days: "", is_active: true }

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] font-semibold text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"
const HINT = "mt-1 block text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]"
const nf = new Intl.NumberFormat("vi-VN")

async function parse<T>(res: Response, fallback: string): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & {
    message?: string
    error?: string
    errors?: Record<string, string[]>
  }
  if (!res.ok) {
    const first = data.errors ? Object.values(data.errors).flat().join(", ") : ""
    throw new Error(first || data.message || data.error || fallback)
  }
  return data
}

export default function AdminDepositMilestonesPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const { currencies } = useCurrency()

  const usdRate = React.useMemo(() => {
    const usd = currencies.find((c) => c.code.toUpperCase() === "USD")
    return usd && Number(usd.rate) > 0 ? Number(usd.rate) : 25000
  }, [currencies])

  const [milestones, setMilestones] = React.useState<MilestoneRow[]>([])
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [version, setVersion] = React.useState(0)

  const [perPage, setPerPage] = React.useState("10")
  const [sortBy, setSortBy] = React.useState("created_at")
  const [sortOrder, setSortOrder] = React.useState("desc")
  const [page, setPage] = React.useState(1)

  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<MilestoneRow | null>(null)
  const [form, setForm] = React.useState<FormState>(EMPTY)
  const [inputUnit, setInputUnit] = React.useState<"USD" | "VND">("USD")
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const qs = new URLSearchParams({
      per_page: perPage,
      sort_by: sortBy,
      sort_order: sortOrder,
      page: String(page),
    })

    laravelApiFetch(`/admin/deposit-milestones?${qs.toString()}`)
      .then(async (res) => {
        const data = await parse<{ milestones?: MilestoneRow[]; pagination?: Pagination }>(
          res,
          "Không thể tải danh sách mốc nạp tiền."
        )
        if (!active) return
        setMilestones(data.milestones || [])
        setPagination(data.pagination || null)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [messageApi, perPage, sortBy, sortOrder, page, version])

  const refresh = () => setVersion((v) => v + 1)

  function openCreate() {
    setEditing(null)
    setForm(EMPTY)
    setInputUnit("USD")
    setFormOpen(true)
  }

  function openEdit(m: MilestoneRow) {
    setEditing(m)
    const usdVal = m.min_amount / usdRate
    setInputUnit("USD")
    setForm({
      min_amount: String(Number(usdVal.toFixed(2))),
      bonus_percent: String(m.bonus_percent),
      duration_days: m.duration_days !== null ? String(m.duration_days) : "",
      is_active: m.is_active,
    })
    setFormOpen(true)
  }

  function switchInputUnit(next: "USD" | "VND") {
    if (next === inputUnit) return
    const cur = Number(form.min_amount)
    if (form.min_amount.trim() !== "" && Number.isFinite(cur) && cur >= 0) {
      const converted =
        next === "USD"
          ? String(Number((cur / usdRate).toFixed(2)))
          : String(Math.round(cur * usdRate))
      setForm((prev) => ({ ...prev, min_amount: converted }))
    }
    setInputUnit(next)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const rawVal = Number(form.min_amount)
      const minAmountVnd = inputUnit === "USD" ? Math.round(rawVal * usdRate) : Math.round(rawVal)
      const payload = {
        min_amount: minAmountVnd,
        bonus_percent: Number(form.bonus_percent),
        duration_days: form.duration_days.trim() === "" ? null : Number(form.duration_days),
        is_active: form.is_active,
      }
      const res = await laravelApiFetch(
        editing ? `/admin/deposit-milestones/${editing.id}` : "/admin/deposit-milestones",
        {
          method: editing ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      )
      const data = await parse<{ message?: string }>(res, "Không thể lưu mốc nạp tiền.")
      messageApi.success(data.message || (editing ? "Cập nhật mốc nạp tiền thành công!" : "Thêm mốc nạp tiền thành công!"))
      setFormOpen(false)
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu mốc nạp tiền.")
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(m: MilestoneRow) {
    const action = async () => {
      try {
        const res = await laravelApiFetch(`/admin/deposit-milestones/${m.id}`, { method: "DELETE" })
        const data = await parse<{ message?: string }>(res, "Không thể xóa mốc nạp tiền.")
        messageApi.success(data.message || "Xóa mốc nạp tiền thành công!")
        refresh()
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Không thể xóa mốc nạp tiền.")
      }
    }
    const msg = `Bạn có chắc chắn muốn xóa mốc nạp tối thiểu ${nf.format(m.min_amount)} VND (${m.display_bonus_percent})?`
    if (!confirmModal) {
      if (window.confirm(msg)) void action()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa mốc nạp tiền",
      content: msg,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  function applyFilters(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    refresh()
  }

  return (
    <AdminLayout title="Danh sách mốc nạp tiền" breadcrumb="Admin / Thanh toán / Mốc nạp tiền">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Danh sách mốc nạp tiền</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý các mốc nạp tiền và khuyến mãi</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
        >
          <Plus className="size-4" /> Tạo mốc nạp tiền
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
          <List className="size-4.5 text-[#4680FF]" />
          <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Danh sách mốc nạp tiền</h2>
        </div>

        <form onSubmit={applyFilters} className="grid gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853] md:grid-cols-4">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Show</label>
            <select value={perPage} onChange={(e) => { setPerPage(e.target.value); setPage(1) }} className={FIELD}>
              {["10", "15", "25", "50", "100"].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Sort by Date</label>
            <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1) }} className={FIELD}>
              <option value="created_at">Tất cả</option>
              <option value="min_amount">Số tiền</option>
              <option value="bonus_percent">Khuyến mãi</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Thứ tự</label>
            <select value={sortOrder} onChange={(e) => { setSortOrder(e.target.value); setPage(1) }} className={FIELD}>
              <option value="desc">Mới nhất</option>
              <option value="asc">Cũ nhất</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] text-[13px] font-semibold text-white hover:bg-[#376DFF]"
            >
              <Filter className="size-4" /> Lọc
            </button>
          </div>
        </form>

        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-[12.5px]">
              <thead>
                <tr className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                  <th className="px-4 py-3">Số tiền nạp tối thiểu</th>
                  <th className="px-4 py-3">Khuyến mãi thêm</th>
                  <th className="px-4 py-3">Thời hạn</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70 dark:text-white">
                {milestones.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      Showing {perPage} of 0 Results
                    </td>
                  </tr>
                ) : (
                  milestones.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F8FAFC] dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-[#1D2630] dark:text-white">
                          ${(m.min_amount / usdRate).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} USD
                        </div>
                        <div className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                          {nf.format(m.min_amount)} VND
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11.5px] font-semibold text-[#21976C]">
                          {m.display_bonus_percent}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {m.expires_at_display ? (
                          <div>
                            <div className="font-semibold">{m.expires_at_display}</div>
                            {m.is_expired ? (
                              <div className="text-[11px] font-semibold text-[#EF4444]">Đã hết hạn</div>
                            ) : (
                              <div className="text-[11px] text-[#8996A4]">{m.expires_human}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#8996A4]">Không giới hạn</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {m.is_active ? (
                          <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11px] font-semibold text-[#21976C]">
                            Đang hoạt động
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#8996A4]/15 px-2 py-0.5 text-[11px] font-semibold text-[#5B6B79]">
                            Đã tắt
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(m)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#06B6D4] px-2.5 py-1.5 text-[12px] font-semibold text-[#0891B2] hover:bg-[#06B6D4]/10"
                          >
                            <Pencil className="size-3.5" /> Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => confirmDelete(m)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444] px-2.5 py-1.5 text-[12px] font-semibold text-[#EF4444] hover:bg-[#EF4444]/10"
                          >
                            <Trash2 className="size-3.5" /> Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Spin>

        {pagination && pagination.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">
              Showing {pagination.from} to {pagination.to} of {nf.format(pagination.total)} Results
            </span>
            {pagination.last_page > 1 && (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 font-semibold disabled:opacity-45 dark:border-[#3E4853] dark:text-white"
                >
                  <ChevronLeft className="size-3.5" /> Trước
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.last_page}
                  onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 font-semibold disabled:opacity-45 dark:border-[#3E4853] dark:text-white"
                >
                  Sau <ChevronRight className="size-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        footer={null}
        destroyOnHidden
        title={editing ? "Sửa mốc nạp" : "Tạo mốc nạp mới"}
      >
        <form onSubmit={submit} className="grid gap-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                Nạp tối thiểu <span className="text-[#EF4444]">*</span>
              </label>
              <div className="inline-flex rounded-lg border border-[#DBE0E5] p-0.5 text-[11px] font-bold dark:border-[#3E4853]">
                <button
                  type="button"
                  onClick={() => switchInputUnit("USD")}
                  className={`rounded-md px-2.5 py-0.5 transition ${
                    inputUnit === "USD"
                      ? "bg-[#4680FF] text-white"
                      : "text-[#5B6B79] hover:text-[#1D2630] dark:text-[#8996A4] dark:hover:text-white"
                  }`}
                >
                  USD ($)
                </button>
                <button
                  type="button"
                  onClick={() => switchInputUnit("VND")}
                  className={`rounded-md px-2.5 py-0.5 transition ${
                    inputUnit === "VND"
                      ? "bg-[#4680FF] text-white"
                      : "text-[#5B6B79] hover:text-[#1D2630] dark:text-[#8996A4] dark:hover:text-white"
                  }`}
                >
                  VND
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                step={inputUnit === "USD" ? "0.01" : 1}
                required
                className={FIELD}
                placeholder={
                  inputUnit === "USD"
                    ? "Nhập số tiền USD (VD: 10)"
                    : "Nhập số tiền nạp tối thiểu (VND)"
                }
                value={form.min_amount}
                onChange={(e) => setForm({ ...form, min_amount: e.target.value })}
              />
              <span className="shrink-0 font-mono text-[12.5px] font-bold text-[#4680FF]">
                {inputUnit === "USD" ? "USD" : "VND"}
              </span>
            </div>
            <span className={HINT}>
              {form.min_amount.trim() !== "" && Number(form.min_amount) > 0
                ? inputUnit === "USD"
                  ? `Quy đổi: ≈ ${nf.format(Math.round(Number(form.min_amount) * usdRate))} VND (tỷ giá 1 USD = ${nf.format(usdRate)} VND)`
                  : `Quy đổi: ≈ $${(Number(form.min_amount) / usdRate).toFixed(2)} USD (tỷ giá 1 USD = ${nf.format(usdRate)} VND)`
                : `Số tiền nạp tối thiểu để được nhận khuyến mãi (1 USD = ${nf.format(usdRate)} VND)`}
            </span>
          </div>

          <div>
            <label className={LABEL}>
              Khuyến mãi <span className="text-[#EF4444]">*</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                step="0.01"
                required
                className={FIELD}
                placeholder="10"
                value={form.bonus_percent}
                onChange={(e) => setForm({ ...form, bonus_percent: e.target.value })}
              />
              <span className="shrink-0 text-[12.5px] font-semibold text-[#5B6B79]">%</span>
            </div>
            <span className={HINT}>Nhập chiết khấu khuyến mãi VD: 10 (tức khuyến mãi 10% khi nạp tiền đủ mốc)</span>
          </div>

          <div>
            <label className={LABEL}>Thời hạn mốc nạp (số ngày)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                step={1}
                className={FIELD}
                placeholder="Nhập số ngày"
                value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
              />
              <span className="shrink-0 text-[12.5px] font-semibold text-[#5B6B79]">ngày</span>
            </div>
            <span className={HINT}>Sau số ngày này, mốc nạp sẽ tự động tắt. Để trống nếu không giới hạn.</span>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#1D2630] dark:text-white">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Kích hoạt
          </label>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="h-9.5 rounded-xl border border-[#DBE0E5] px-4 text-[12.5px] font-semibold dark:border-[#3E4853] dark:text-white"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9.5 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : editing ? "Cập nhật" : "Lưu"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
