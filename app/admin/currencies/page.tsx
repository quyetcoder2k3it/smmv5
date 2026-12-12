"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import { ChevronLeft, ChevronRight, Coins, DollarSign, Filter, Inbox, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface CurrencyRow {
  id: number
  name: string
  code: string
  symbol_left: string
  symbol_right: string
  rate_to_vnd: number
  decimal_places: number
  thousand_separator: "COMMA" | "DOT"
  is_default: boolean
  is_active: boolean
}

interface CurrencyCodeOption {
  code: string
  name: string
}

interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

interface FormState {
  name: string
  code: string
  symbol_left: string
  symbol_right: string
  rate_to_vnd: string
  decimal_places: string
  thousand_separator: "COMMA" | "DOT"
  is_active: boolean
  is_default: boolean
}

const EMPTY: FormState = {
  name: "",
  code: "",
  symbol_left: "",
  symbol_right: "",
  rate_to_vnd: "1",
  decimal_places: "0",
  thousand_separator: "COMMA",
  is_active: true,
  is_default: false,
}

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

export default function AdminCurrenciesPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const { refreshCurrencies } = useCurrency()

  const [currencies, setCurrencies] = React.useState<CurrencyRow[]>([])
  const [codes, setCodes] = React.useState<CurrencyCodeOption[]>([])
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [version, setVersion] = React.useState(0)

  const [searchInput, setSearchInput] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [perPage, setPerPage] = React.useState("10")
  const [page, setPage] = React.useState(1)

  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<CurrencyRow | null>(null)
  const [form, setForm] = React.useState<FormState>(EMPTY)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const qs = new URLSearchParams({ per_page: perPage, page: String(page) })
    if (search) qs.set("search", search)

    laravelApiFetch(`/admin/currencies?${qs.toString()}`)
      .then(async (res) => {
        const data = await parse<{
          currencies?: CurrencyRow[]
          currency_codes?: CurrencyCodeOption[]
          pagination?: Pagination
        }>(res, "Không thể tải danh sách tiền tệ.")
        if (!active) return
        setCurrencies(data.currencies || [])
        if (data.currency_codes) setCodes(data.currency_codes)
        setPagination(data.pagination || null)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi, perPage, page, search, version])

  const refresh = () => {
    setVersion((v) => v + 1)
    void refreshCurrencies()
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY)
    setFormOpen(true)
  }

  function openEdit(c: CurrencyRow) {
    setEditing(c)
    setForm({
      name: c.name,
      code: c.code,
      symbol_left: c.symbol_left || "",
      symbol_right: c.symbol_right || "",
      rate_to_vnd: String(c.rate_to_vnd),
      decimal_places: String(c.decimal_places),
      thousand_separator: c.thousand_separator,
      is_active: c.is_active,
      is_default: c.is_default,
    })
    setFormOpen(true)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        code: form.code,
        symbol_left: form.symbol_left,
        symbol_right: form.symbol_right,
        rate_to_vnd: Number(form.rate_to_vnd),
        decimal_places: Number(form.decimal_places),
        thousand_separator: form.thousand_separator,
        is_active: form.is_active,
        is_default: form.is_default,
      }
      const res = await laravelApiFetch(editing ? `/admin/currencies/${editing.id}` : "/admin/currencies", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      })
      const data = await parse<{ message?: string }>(res, "Không thể lưu tiền tệ.")
      messageApi.success(data.message || (editing ? "Cập nhật tiền tệ thành công!" : "Thêm tiền tệ thành công!"))
      setFormOpen(false)
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu tiền tệ.")
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(c: CurrencyRow) {
    const action = async () => {
      try {
        const res = await laravelApiFetch(`/admin/currencies/${c.id}`, { method: "DELETE" })
        const data = await parse<{ message?: string }>(res, "Không thể xóa tiền tệ.")
        messageApi.success(data.message || "Xóa tiền tệ thành công!")
        refresh()
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Không thể xóa tiền tệ.")
      }
    }
    const msg = `Bạn có chắc chắn muốn xóa tiền tệ "${c.name} (${c.code})"?`
    if (!confirmModal) {
      if (window.confirm(msg)) void action()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa tiền tệ",
      content: msg,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  function handleFilter(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  function handleReset() {
    setSearchInput("")
    setSearch("")
    setPerPage("10")
    setPage(1)
  }

  return (
    <AdminLayout title="Quản lý tiền tệ" breadcrumb="Admin / Thanh toán / Tiền tệ">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý tiền tệ</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý các loại tiền tệ và tỷ giá quy đổi</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
        >
          <Plus className="size-4" /> Thêm tiền tệ
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
          <Coins className="size-4.5 text-[#4680FF]" />
          <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Danh sách tiền tệ</h2>
        </div>

        <form onSubmit={handleFilter} className="grid gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853] md:grid-cols-[2fr_0.9fr_auto]">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Tìm kiếm</label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8996A4]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tên, mã tiền tệ..."
                className={`${FIELD} pl-9`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">Hiển thị</label>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(e.target.value)
                setPage(1)
              }}
              className={FIELD}
            >
              {["10", "20", "50", "100"].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
            >
              <Filter className="size-3.5" /> Lọc
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-4 text-[12.5px] font-semibold text-[#1D2630] hover:bg-[#F8FAFC] dark:border-[#3E4853] dark:text-white dark:hover:bg-[#131920]"
            >
              <RefreshCw className="size-3.5" /> Reset
            </button>
          </div>
        </form>

        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-[12.5px]">
              <thead>
                <tr className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Giá so với VND</th>
                  <th className="px-4 py-3">Default</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70 dark:text-white">
                {currencies.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={7} className="py-14 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      <p className="mb-3 font-semibold">Chưa có tiền tệ nào</p>
                      <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white"
                      >
                        <Plus className="size-4" /> Thêm tiền tệ đầu tiên
                      </button>
                    </td>
                  </tr>
                ) : (
                  currencies.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8FAFC] dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">
                          #{c.id}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex size-7 items-center justify-center rounded-lg bg-[#06B6D4]/12 text-[#0891B2]">
                            <DollarSign className="size-3.5" />
                          </div>
                          <span className="font-semibold text-[#1D2630] dark:text-white">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11.5px] font-semibold text-[#4680FF]">
                          {c.code}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        1 {c.code} = {nf.format(c.rate_to_vnd)} VND
                      </td>
                      <td className="px-4 py-3">
                        {c.is_default ? (
                          <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11px] font-semibold text-[#21976C]">
                            Có
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#8996A4]/15 px-2 py-0.5 text-[11px] font-semibold text-[#5B6B79]">
                            Không
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {c.is_active ? (
                          <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11px] font-semibold text-[#21976C]">
                            Hiển thị
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#EF4444]/15 px-2 py-0.5 text-[11px] font-semibold text-[#DC2626]">
                            Ẩn
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#06B6D4] px-2.5 py-1.5 text-[12px] font-semibold text-[#0891B2] hover:bg-[#06B6D4]/10"
                          >
                            <Pencil className="size-3.5" /> Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => confirmDelete(c)}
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

        {pagination && pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">
              Trang {pagination.current_page} / {pagination.last_page} ({nf.format(pagination.total)} tiền tệ)
            </span>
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
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        footer={null}
        width={640}
        destroyOnHidden
        title={editing ? "Sửa tiền tệ" : "Thêm tiền tệ"}
      >
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL}>
              Name <span className="text-[#EF4444]">*</span>
            </label>
            <input
              className={FIELD}
              required
              placeholder="Ví dụ: Đồng, Dollar"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className={LABEL}>
              Code <span className="text-[#EF4444]">*</span>
            </label>
            <select
              className={FIELD}
              required
              value={form.code}
              onChange={(e) => {
                const code = e.target.value
                const match = codes.find((x) => x.code === code)
                setForm((cur) => ({
                  ...cur,
                  code,
                  name: cur.name || (match ? match.name : ""),
                }))
              }}
            >
              <option value="">-- Chọn mã tiền tệ --</option>
              {codes.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL}>Symbol Left</label>
            <input
              className={FIELD}
              maxLength={10}
              placeholder="Enter Symbol Left"
              value={form.symbol_left}
              onChange={(e) => setForm({ ...form, symbol_left: e.target.value })}
            />
            <span className={HINT}>Ký hiệu bên trái (ví dụ: $, €, £)</span>
          </div>

          <div>
            <label className={LABEL}>Symbol Right</label>
            <input
              className={FIELD}
              maxLength={10}
              placeholder="Enter Symbol Right"
              value={form.symbol_right}
              onChange={(e) => setForm({ ...form, symbol_right: e.target.value })}
            />
            <span className={HINT}>Ký hiệu bên phải (ví dụ: ₫, ¥)</span>
          </div>

          <div>
            <label className={LABEL}>
              Rate <span className="text-[#EF4444]">*</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                required
                className={FIELD}
                value={form.rate_to_vnd}
                onChange={(e) => setForm({ ...form, rate_to_vnd: e.target.value })}
              />
              <span className="shrink-0 text-[12px] font-semibold text-[#5B6B79]">VND</span>
            </div>
            <span className={HINT}>Bao nhiêu VND cho 1 đơn vị tiền tệ này</span>
          </div>

          <div>
            <label className={LABEL}>
              Decimal <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="number"
              min={0}
              max={4}
              required
              className={FIELD}
              value={form.decimal_places}
              onChange={(e) => setForm({ ...form, decimal_places: e.target.value })}
            />
            <span className={HINT}>Số chữ số thập phân (0-4)</span>
          </div>

          <div>
            <label className={LABEL}>
              Separator <span className="text-[#EF4444]">*</span>
            </label>
            <select
              className={FIELD}
              required
              value={form.thousand_separator}
              onChange={(e) => setForm({ ...form, thousand_separator: e.target.value as "COMMA" | "DOT" })}
            >
              <option value="COMMA">Comma (,)</option>
              <option value="DOT">Dot (.)</option>
            </select>
          </div>

          <div className="flex flex-col justify-center gap-2 pt-2">
            <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#1D2630] dark:text-white">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Hiển Thị
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#1D2630] dark:text-white">
              <input
                type="checkbox"
                checked={form.is_default}
                onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
              />
              Đặt làm mặc định
            </label>
          </div>

          <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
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
