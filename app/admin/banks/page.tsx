"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import { Eye, EyeOff, Inbox, Landmark, LogIn, Pencil, Plus, Trash2, Upload, X } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface BankRow {
  id: number
  name: string
  code: string
  api_provider: string | null
  account_number: string
  account_name: string
  icon_url: string | null
  is_active: boolean
  api_token?: string | null
}

interface BankOption {
  value: string
  label: string
  code: string
  icon_url: string
}

interface Pagination {
  current_page: number
  last_page: number
  total: number
}

interface BanksResponse {
  banks?: BankRow[]
  acb?: { username: string; password?: string; account_number: string } | null
  options?: BankOption[]
  pagination?: Pagination
  error?: string
}

interface FormState {
  name: string
  bank_option: string
  account_number: string
  account_name: string
  api_token: string
  is_active: boolean
}

const EMPTY: FormState = { name: "", bank_option: "", account_number: "", account_name: "", api_token: "", is_active: true }

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"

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

export default function AdminBanksPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [banks, setBanks] = React.useState<BankRow[]>([])
  const [options, setOptions] = React.useState<BankOption[]>([])
  const [acb, setAcb] = React.useState<{ username: string; password?: string; account_number: string } | null>(null)
  const [showAcbPassword, setShowAcbPassword] = React.useState(false)
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [version, setVersion] = React.useState(0)

  const [acbForm, setAcbForm] = React.useState({ username: "", password: "", account_number: "" })
  const [acbSaving, setAcbSaving] = React.useState(false)

  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<BankRow | null>(null)
  const [form, setForm] = React.useState<FormState>(EMPTY)
  const [iconFile, setIconFile] = React.useState<File | null>(null)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    laravelApiFetch(`/admin/banks?page=${page}`)
      .then(async (res) => {
        const data = await parse<BanksResponse>(res, "Không thể tải danh sách ngân hàng.")
        if (!active) return
        setBanks(data.banks || [])
        setOptions(data.options || [])
        setAcb(data.acb || null)
        setPagination(data.pagination || null)
        setAcbForm((f) => ({
          username: f.username || data.acb?.username || "",
          password: f.password || data.acb?.password || "",
          account_number: f.account_number || data.acb?.account_number || "",
        }))
      })
      .catch((e: unknown) => {
        if (active) messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi, page, version])

  const refresh = () => setVersion((v) => v + 1)

  async function saveAcb(e: React.FormEvent) {
    e.preventDefault()
    setAcbSaving(true)
    try {
      const res = await laravelApiFetch("/admin/banks/acb-save", { method: "POST", body: JSON.stringify(acbForm) })
      const data = await parse<{ status?: string; message?: string }>(res, "Không thể lưu cấu hình ACB.")
      if (data.status === "warning") messageApi.warning(data.message || "Đã lưu cấu hình.")
      else messageApi.success(data.message || "Đăng nhập ACB thành công!")
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu cấu hình ACB.")
    } finally {
      setAcbSaving(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY)
    setIconFile(null)
    setFormOpen(true)
  }

  async function openEdit(bank: BankRow) {
    try {
      const res = await laravelApiFetch(`/admin/banks/${bank.id}`)
      const data = await parse<{ bank: BankRow }>(res, "Không thể tải ngân hàng.")
      const b = data.bank
      setEditing(b)
      setForm({
        name: b.name,
        bank_option: `${b.api_provider || "coderent"}|${b.code}`,
        account_number: b.account_number || "",
        account_name: b.account_name || "",
        api_token: b.api_provider === "acb_direct" ? "" : b.api_token || "",
        is_active: b.is_active,
      })
      setIconFile(null)
      setFormOpen(true)
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể tải ngân hàng.")
    }
  }

  const isAcbEdit = editing?.api_provider === "acb_direct"
  const [localPreview, setLocalPreview] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!iconFile) {
      setLocalPreview(null)
      return
    }
    const url = URL.createObjectURL(iconFile)
    setLocalPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [iconFile])
  const iconPreview = localPreview || editing?.icon_url || null
  const selectedOption = options.find((o) => o.value === form.bank_option)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("name", form.name)
    fd.append("bank_option", isAcbEdit ? "acb_direct|ACB" : form.bank_option)
    fd.append("account_number", form.account_number)
    fd.append("account_name", form.account_name)
    if (!isAcbEdit || form.api_token) fd.append("api_token", form.api_token)
    if (iconFile) fd.append("icon", iconFile)
    if (form.is_active) fd.append("is_active", "1")

    setSaving(true)
    try {
      const res = await laravelApiFetch(editing ? `/admin/banks/${editing.id}` : "/admin/banks", { method: "POST", body: fd })
      const data = await parse<{ message?: string }>(res, "Không thể lưu ngân hàng.")
      messageApi.success(data.message || (editing ? "Cập nhật ngân hàng thành công!" : "Thêm ngân hàng thành công!"))
      setFormOpen(false)
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu ngân hàng.")
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(bank: BankRow) {
    const action = async () => {
      try {
        const res = await laravelApiFetch(`/admin/banks/${bank.id}`, { method: "DELETE" })
        const data = await parse<{ message?: string }>(res, "Không thể xóa ngân hàng.")
        messageApi.success(data.message || "Xóa ngân hàng thành công!")
        refresh()
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Không thể xóa ngân hàng.")
      }
    }
    if (!confirmModal) {
      if (window.confirm(`Bạn có chắc chắn muốn xóa ngân hàng "${bank.name}"?`)) void action()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa ngân hàng",
      content: `Bạn có chắc chắn muốn xóa ngân hàng "${bank.name}"?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý ngân hàng</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý các ngân hàng và token API</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
        >
          <Plus className="size-4" /> Thêm ngân hàng
        </button>
      </div>

      <section className="mb-4 overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 bg-[#F8FAFC] px-4 py-3.5 dark:border-[#3E4853] dark:bg-[#131920]">
          <LogIn className="size-5 text-[#4680FF]" />
          <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">Cấu hình ACB Direct API (Auto Bank)</h2>
        </div>
        <form onSubmit={saveAcb} className="grid gap-3 p-4 md:grid-cols-4">
          <div>
            <label className={LABEL}>Tài khoản đăng nhập ACB</label>
            <input className={FIELD} required placeholder="Tên đăng nhập ACB app" value={acbForm.username} onChange={(e) => setAcbForm({ ...acbForm, username: e.target.value })} />
          </div>
          <div>
            <label className={LABEL}>Mật khẩu ACB</label>
            <div className="relative">
              <input
                type={showAcbPassword ? "text" : "password"}
                className={`${FIELD} pr-10`}
                required
                placeholder="Nhập mật khẩu"
                value={acbForm.password}
                onChange={(e) => setAcbForm({ ...acbForm, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowAcbPassword((v) => !v)}
                title={showAcbPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="absolute right-3 top-3 text-[#8996A4] hover:text-[#4680FF]"
              >
                {showAcbPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className={LABEL}>Số tài khoản nhận tiền</label>
            <input className={FIELD} required placeholder="Ví dụ: 123456" value={acbForm.account_number} onChange={(e) => setAcbForm({ ...acbForm, account_number: e.target.value })} />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={acbSaving} className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] text-[13px] font-semibold text-white disabled:opacity-60">
              <LogIn className="size-4" /> {acbSaving ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </div>
          {acb && <p className="text-[11.5px] text-[#8996A4] md:col-span-4">Đã có cấu hình ACB. Chỉnh sửa rồi bấm Đăng nhập để cập nhật.</p>}
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-4 py-4 dark:border-[#3E4853]">
          <Landmark className="size-5 text-[#4680FF]" />
          <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">Danh sách ngân hàng</h2>
        </div>
        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-[12.5px]">
              <thead>
                <tr className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                  {["#", "Icon", "Tên ngân hàng", "Mã", "Số tài khoản", "Tên chủ TK", "Status", "Thao tác"].map((h, i) => (
                    <th key={h} className={`px-4 py-3 font-semibold ${i === 7 ? "text-right" : ""}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="dark:text-white">
                {banks.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      Chưa có ngân hàng nào
                    </td>
                  </tr>
                )}
                {banks.map((b) => (
                  <tr key={b.id} className="border-t border-[#DBE0E5]/60 dark:border-[#3E4853]">
                    <td className="px-4 py-3"><span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">#{b.id}</span></td>
                    <td className="px-4 py-3">
                      {b.icon_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.icon_url} alt={b.name} className="size-10 rounded object-cover" />
                      ) : (
                        <div className="flex size-8 items-center justify-center rounded bg-[#06B6D4]/10 text-[#0891B2]"><Landmark className="size-4" /></div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold">{b.name}</td>
                    <td className="px-4 py-3"><span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">{b.code}</span></td>
                    <td className="px-4 py-3 text-[#5B6B79]">{b.account_number}</td>
                    <td className="px-4 py-3 text-[#5B6B79]">{b.account_name}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${b.is_active ? "bg-[#2CA87F]/10 text-[#2CA87F]" : "bg-[#EF4444]/10 text-[#EF4444]"}`}>
                        {b.is_active ? "Hoạt động" : "Tạm dừng"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" title="Sửa" onClick={() => openEdit(b)} className="flex size-8.5 items-center justify-center rounded-full bg-[#4285F4]/10 text-[#4285F4] hover:opacity-80">
                          <Pencil className="size-4" />
                        </button>
                        <button type="button" title="Xóa" onClick={() => confirmDelete(b)} className="flex size-8.5 items-center justify-center rounded-full bg-[#DC3545]/10 text-[#DC3545] hover:opacity-80">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Spin>

        {pagination && pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">Trang {pagination.current_page} / {pagination.last_page}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Trước</button>
              <button disabled={page >= pagination.last_page} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Sau</button>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        footer={null}
        destroyOnHidden
        title={editing ? "Sửa ngân hàng" : "Thêm ngân hàng"}
      >
        <form onSubmit={submit} className="grid gap-3">
          <div>
            <label className={LABEL}>Tên ngân hàng <span className="text-[#EF4444]">*</span></label>
            <input className={FIELD} required placeholder="Ví dụ: TP Bank" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          {!isAcbEdit && (
            <div>
              <label className={LABEL}>Ngân hàng (API) <span className="text-[#EF4444]">*</span></label>
              <div className="flex items-center gap-2">
                {selectedOption && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selectedOption.icon_url} alt="" className="size-8 rounded object-contain" onError={(e) => { e.currentTarget.style.display = "none" }} />
                )}
                <select className={FIELD} required value={form.bank_option} onChange={(e) => setForm({ ...form, bank_option: e.target.value })}>
                  <option value="">Chọn ngân hàng (Coderent hoặc ACB Direct)</option>
                  {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
          )}
          <div>
            <label className={LABEL}>Số tài khoản <span className="text-[#EF4444]">*</span></label>
            <input className={FIELD} required placeholder="Nhập số tài khoản" value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} />
          </div>
          <div>
            <label className={LABEL}>Tên chủ tài khoản <span className="text-[#EF4444]">*</span></label>
            <input className={FIELD} required placeholder="Nhập tên chủ tài khoản" value={form.account_name} onChange={(e) => setForm({ ...form, account_name: e.target.value })} />
          </div>
          {!isAcbEdit && form.bank_option !== "acb_direct|ACB" && (
            <div>
              <label className={LABEL}>Token API <span className="text-[#EF4444]">*</span></label>
              <input className={FIELD} required placeholder="Nhập token API" value={form.api_token} onChange={(e) => setForm({ ...form, api_token: e.target.value })} />
            </div>
          )}
          <div>
            <label className={LABEL}>Icon ngân hàng</label>
            <label
              htmlFor="bank-icon-input"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const f = e.dataTransfer.files?.[0]
                if (f && f.type.startsWith("image/")) setIconFile(f)
              }}
              className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-[#DBE0E5] bg-[#F8FAFC] p-4 transition hover:border-[#4680FF] hover:bg-[#4680FF]/5 dark:border-[#3E4853] dark:bg-[#131920]"
            >
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
                {iconPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={iconPreview} alt="" className="size-full object-contain p-1" />
                ) : (
                  <Landmark className="size-7 text-[#8996A4]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#4680FF]">
                  <Upload className="size-4" />
                  {iconPreview ? "Đổi ảnh khác" : "Chọn hoặc kéo thả ảnh vào đây"}
                </div>
                <div className="mt-0.5 truncate text-[11.5px] text-[#8996A4]">
                  {iconFile ? iconFile.name : "PNG, JPG, GIF, SVG, WEBP - tối đa 2MB"}
                </div>
                {!iconPreview && (
                  <div className="mt-0.5 text-[11.5px] text-[#8996A4]">Bỏ trống sẽ tự dùng logo mặc định của ngân hàng.</div>
                )}
              </div>
              {iconFile && (
                <button
                  type="button"
                  title="Bỏ ảnh đã chọn"
                  onClick={(e) => {
                    e.preventDefault()
                    setIconFile(null)
                  }}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EF4444]/10 text-[#EF4444] hover:opacity-80"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <input
              id="bank-icon-input"
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/gif,image/svg+xml,image/webp"
              className="hidden"
              onChange={(e) => setIconFile(e.target.files?.[0] || null)}
            />
          </div>
          <label className="flex items-center gap-2 text-[13px] font-semibold dark:text-white">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Kích hoạt ngân hàng này
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="h-9.5 rounded-xl border border-[#DBE0E5] px-4 text-[12.5px] font-semibold">Hủy</button>
            <button type="submit" disabled={saving} className="h-9.5 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white disabled:opacity-60">
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
