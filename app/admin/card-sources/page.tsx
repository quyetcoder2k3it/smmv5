"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import { CreditCard, Eye, EyeOff, Inbox, List, Pencil, Plus, QrCode, Trash2, Upload, X } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface CardSourceRow {
  id: number
  name: string
  binance_id: string
  account_name: string
  qr_code_url: string
  qr_preview_url: string | null
  has_keys: boolean
  is_active: boolean
  api_token?: string
  partner_key?: string
}

interface Pagination {
  current_page: number
  last_page: number
  total: number
}

interface FormState {
  name: string
  binance_id: string
  account_name: string
  api_token: string
  partner_key: string
  qr_code_url: string
  is_active: boolean
}

const EMPTY: FormState = {
  name: "",
  binance_id: "",
  account_name: "",
  api_token: "",
  partner_key: "",
  qr_code_url: "",
  is_active: true,
}

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"

const trunc = (s: string, max: number) => (s.length > max ? `${s.slice(0, max)}...` : s)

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

export default function AdminCardSourcesPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()

  const [sources, setSources] = React.useState<CardSourceRow[]>([])
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [version, setVersion] = React.useState(0)

  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<CardSourceRow | null>(null)
  const [form, setForm] = React.useState<FormState>(EMPTY)
  const [qrFile, setQrFile] = React.useState<File | null>(null)
  const [showSecret, setShowSecret] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  const [localPreview, setLocalPreview] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!qrFile) {
      setLocalPreview(null)
      return
    }
    const url = URL.createObjectURL(qrFile)
    setLocalPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [qrFile])

  React.useEffect(() => {
    let active = true
    setLoading(true)
    laravelApiFetch(`/admin/card-sources?page=${page}`)
      .then(async (res) => {
        const data = await parse<{ sources?: CardSourceRow[]; pagination?: Pagination }>(
          res,
          "Không thể tải danh sách nguồn Binance."
        )
        if (!active) return
        setSources(data.sources || [])
        setPagination(data.pagination || null)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi, page, version])

  const refresh = () => setVersion((v) => v + 1)

  function openCreate() {
    setEditing(null)
    setForm(EMPTY)
    setQrFile(null)
    setShowSecret(false)
    setFormOpen(true)
  }

  async function openEdit(s: CardSourceRow) {
    try {
      const res = await laravelApiFetch(`/admin/card-sources/${s.id}`)
      const data = await parse<{ source: CardSourceRow }>(res, "Không thể tải nguồn Binance.")
      const src = data.source
      setEditing(src)
      setForm({
        name: src.name,
        binance_id: src.binance_id || "",
        account_name: src.account_name || "",
        api_token: src.api_token || "",
        partner_key: src.partner_key || "",
        qr_code_url: src.qr_code_url || "",
        is_active: src.is_active,
      })
      setQrFile(null)
      setShowSecret(false)
      setFormOpen(true)
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể tải nguồn Binance.")
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("name", form.name)
    fd.append("binance_id", form.binance_id)
    fd.append("account_name", form.account_name)
    fd.append("api_token", form.api_token)
    fd.append("partner_key", form.partner_key)
    fd.append("qr_code_url", form.qr_code_url)
    fd.append("is_active", form.is_active ? "1" : "0")
    if (qrFile) fd.append("qr_code_file", qrFile)

    setSaving(true)
    try {
      const res = await laravelApiFetch(editing ? `/admin/card-sources/${editing.id}` : "/admin/card-sources", {
        method: "POST",
        body: fd,
      })
      const data = await parse<{ message?: string }>(res, "Không thể lưu nguồn Binance.")
      messageApi.success(data.message || (editing ? "Cập nhật nguồn Binance thành công!" : "Thêm nguồn Binance thành công!"))
      setFormOpen(false)
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu nguồn Binance.")
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(s: CardSourceRow) {
    const action = async () => {
      try {
        const res = await laravelApiFetch(`/admin/card-sources/${s.id}`, { method: "DELETE" })
        const data = await parse<{ message?: string }>(res, "Không thể xóa nguồn Binance.")
        messageApi.success(data.message || "Xóa nguồn thẻ thành công!")
        refresh()
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Không thể xóa nguồn Binance.")
      }
    }
    const msg = `Xóa nguồn "${s.name}" sẽ xóa toàn bộ bảng phí liên quan. Bạn có chắc chắn?`
    if (!confirmModal) {
      if (window.confirm(msg)) void action()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa nguồn Binance",
      content: msg,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  const qrPreview = localPreview || editing?.qr_preview_url || (form.qr_code_url.startsWith("http") ? form.qr_code_url : null)

  return (
    <AdminLayout title="Quản lý nguồn Binance Pay" breadcrumb="Admin / Thanh toán / Nguồn Binance Pay">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý nguồn Binance Pay</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Quản lý các nguồn Binance Pay API Auto và thông tin đồng bộ giao dịch.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
        >
          <Plus className="size-4" /> Thêm nguồn Binance
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
          <List className="size-4.5 text-[#4680FF]" />
          <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Danh sách nguồn Binance</h2>
        </div>

        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[12.5px]">
              <thead>
                <tr className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                  <th className="px-4 py-3">Tên nguồn</th>
                  <th className="px-4 py-3">Thông tin nguồn Binance</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70 dark:text-white">
                {sources.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      Chưa có nguồn Binance nào.
                    </td>
                  </tr>
                ) : (
                  sources.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F8FAFC] dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-8 items-center justify-center rounded-lg bg-[#4680FF]/10 text-[#4680FF]">
                            <CreditCard className="size-4" />
                          </div>
                          <span className="font-bold text-[#1D2630] dark:text-white">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1 text-[12px]">
                          {s.binance_id && (
                            <div>
                              ID Binance: <code className="rounded bg-[#F1F3F5] px-1.5 py-0.5 dark:bg-[#131920]">{trunc(s.binance_id, 18)}</code>
                            </div>
                          )}
                          {s.account_name && (
                            <div>
                              TK: <code className="rounded bg-[#F1F3F5] px-1.5 py-0.5 dark:bg-[#131920]">{trunc(s.account_name, 14)}</code>
                            </div>
                          )}
                          {s.qr_preview_url && (
                            <div className="flex items-center gap-2">
                              <span>QR:</span>
                              <a href={s.qr_preview_url} target="_blank" rel="noreferrer">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={s.qr_preview_url}
                                  alt="QR"
                                  className="size-8 rounded-md border border-[#DBE0E5] object-cover dark:border-[#3E4853]"
                                />
                              </a>
                            </div>
                          )}
                          <div>
                            API Key / Secret:{" "}
                            {s.has_keys ? (
                              <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11px] font-semibold text-[#21976C]">
                                Đã cấu hình
                              </span>
                            ) : (
                              <span className="rounded-md bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                                Thiếu Key
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            s.is_active ? "bg-[#2CA87F]/15 text-[#21976C]" : "bg-[#EF4444]/15 text-[#DC2626]"
                          }`}
                        >
                          {s.is_active ? "Hoạt động" : "Tạm dừng"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            title="Sửa"
                            onClick={() => openEdit(s)}
                            className="flex size-8.5 items-center justify-center rounded-lg bg-[#4680FF]/10 text-[#4680FF] hover:opacity-80"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            type="button"
                            title="Xóa"
                            onClick={() => confirmDelete(s)}
                            className="flex size-8.5 items-center justify-center rounded-lg bg-[#EF4444]/10 text-[#EF4444] hover:opacity-80"
                          >
                            <Trash2 className="size-4" />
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
              Trang {pagination.current_page} / {pagination.last_page}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={page >= pagination.last_page}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        footer={null}
        destroyOnHidden
        title={editing ? "Sửa nguồn Binance" : "Thêm nguồn Binance mới"}
      >
        <form onSubmit={submit} className="grid gap-3">
          <div>
            <label className={LABEL}>
              Tên nguồn Binance <span className="text-[#EF4444]">*</span>
            </label>
            <input
              className={FIELD}
              required
              placeholder="Ví dụ: Binance Pay API 1"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL}>ID Binance</label>
              <input
                className={FIELD}
                placeholder="Nhập ID Binance"
                value={form.binance_id}
                onChange={(e) => setForm({ ...form, binance_id: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL}>Tên tài khoản</label>
              <input
                className={FIELD}
                placeholder="Nhập tên tài khoản Binance"
                value={form.account_name}
                onChange={(e) => setForm({ ...form, account_name: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={LABEL}>Binance API Key</label>
            <input
              className={FIELD}
              placeholder="Nhập API Key từ Binance"
              value={form.api_token}
              onChange={(e) => setForm({ ...form, api_token: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL}>Binance Secret Key</label>
            <div className="relative">
              <input
                type={showSecret ? "text" : "password"}
                className={`${FIELD} pr-10`}
                placeholder="Nhập Secret Key từ Binance"
                value={form.partner_key}
                onChange={(e) => setForm({ ...form, partner_key: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowSecret((v) => !v)}
                title={showSecret ? "Ẩn Secret Key" : "Hiện Secret Key"}
                className="absolute top-3 right-3 text-[#8996A4] hover:text-[#4680FF]"
              >
                {showSecret ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className={LABEL}>Ảnh mã QR (Upload trực tiếp)</label>
            <label
              htmlFor="qr-code-file"
              className="mb-2 flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-dashed border-[#DBE0E5] bg-[#F8FAFC] p-3.5 transition hover:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920]"
            >
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
                {qrPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrPreview} alt="QR" className="size-full object-contain p-1" />
                ) : (
                  <QrCode className="size-7 text-[#8996A4]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#4680FF]">
                  <Upload className="size-4" />
                  {qrPreview ? "Đổi ảnh QR khác" : "Chọn hoặc tải ảnh QR"}
                </div>
                <div className="mt-0.5 truncate text-[11.5px] text-[#8996A4]">
                  {qrFile ? qrFile.name : "PNG, JPG, GIF, WEBP (tối đa 5MB)"}
                </div>
              </div>
              {qrFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    setQrFile(null)
                  }}
                  className="text-[#EF4444]"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <input
              id="qr-code-file"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setQrFile(e.target.files?.[0] || null)}
            />
            <input
              className={`${FIELD} h-9 text-[12px]`}
              placeholder="Hoặc dán link ảnh QR..."
              value={form.qr_code_url}
              onChange={(e) => setForm({ ...form, qr_code_url: e.target.value })}
            />
            <span className="mt-1 block text-[11.5px] text-[#8996A4]">Ưu tiên ảnh upload mới nếu bạn chọn file.</span>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#1D2630] dark:text-white">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Kích hoạt nguồn này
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
              {saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Thêm ngay"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
