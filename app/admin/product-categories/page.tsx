"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import { FolderOpen, Inbox, Pencil, Plus, Trash2, Upload, X } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface ProductCategoryRow {
  id: number
  name: string
  slug: string
  description: string
  icon_url: string | null
  products_count: number
  order: number
  is_active: boolean
}

interface FormState {
  name: string
  slug: string
  description: string
  order: string
  is_active: boolean
}

const EMPTY: FormState = { name: "", slug: "", description: "", order: "0", is_active: true }

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] font-semibold text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const TEXTAREA =
  "w-full rounded-xl border border-[#DBE0E5] bg-white p-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"
const HINT = "mt-1 block text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]"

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

export default function AdminProductCategoriesPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()

  const [categories, setCategories] = React.useState<ProductCategoryRow[]>([])
  const [isChildSite, setIsChildSite] = React.useState(false)
  const [loading, setLoading] = React.useState(true)
  const [version, setVersion] = React.useState(0)

  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<ProductCategoryRow | null>(null)
  const [form, setForm] = React.useState<FormState>(EMPTY)
  const [iconFile, setIconFile] = React.useState<File | null>(null)
  const [saving, setSaving] = React.useState(false)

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

  React.useEffect(() => {
    let active = true
    setLoading(true)
    laravelApiFetch("/admin/product-categories")
      .then(async (res) => {
        const data = await parse<{ categories?: ProductCategoryRow[]; is_child_site?: boolean }>(
          res,
          "Không thể tải danh sách danh mục sản phẩm."
        )
        if (!active) return
        setCategories(data.categories || [])
        setIsChildSite(Boolean(data.is_child_site))
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi, version])

  const refresh = () => setVersion((v) => v + 1)

  function openCreate() {
    setEditing(null)
    setForm(EMPTY)
    setIconFile(null)
    setFormOpen(true)
  }

  function openEdit(c: ProductCategoryRow) {
    setEditing(c)
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      order: String(c.order),
      is_active: c.is_active,
    })
    setIconFile(null)
    setFormOpen(true)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("name", form.name)
    if (form.slug.trim()) fd.append("slug", form.slug.trim())
    fd.append("description", form.description)
    fd.append("order", form.order || "0")
    fd.append("is_active", form.is_active ? "1" : "0")
    if (iconFile) fd.append("icon", iconFile)

    setSaving(true)
    try {
      const res = await laravelApiFetch(editing ? `/admin/product-categories/${editing.id}` : "/admin/product-categories", {
        method: "POST",
        body: fd,
      })
      const data = await parse<{ message?: string }>(res, "Không thể lưu danh mục sản phẩm.")
      messageApi.success(
        data.message || (editing ? "Cập nhật danh mục sản phẩm thành công!" : "Thêm danh mục sản phẩm thành công!")
      )
      setFormOpen(false)
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu danh mục sản phẩm.")
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(c: ProductCategoryRow) {
    const action = async () => {
      try {
        const res = await laravelApiFetch(`/admin/product-categories/${c.id}`, { method: "DELETE" })
        const data = await parse<{ message?: string }>(res, "Không thể xóa danh mục sản phẩm.")
        messageApi.success(data.message || "Xóa danh mục sản phẩm thành công!")
        refresh()
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Không thể xóa danh mục sản phẩm.")
      }
    }
    const msg = `Bạn có chắc chắn muốn xóa danh mục sản phẩm "${c.name}"?`
    if (!confirmModal) {
      if (window.confirm(msg)) void action()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa danh mục sản phẩm",
      content: msg,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  const iconPreview = localPreview || editing?.icon_url || null

  return (
    <AdminLayout title="Quản lý danh mục sản phẩm" breadcrumb="Admin / Sản phẩm / Danh mục sản phẩm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý danh mục sản phẩm</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý các danh mục sản phẩm</p>
        </div>
        {!isChildSite && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
          >
            <Plus className="size-4" /> Thêm danh mục
          </button>
        )}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
          <FolderOpen className="size-4.5 text-[#4680FF]" />
          <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Danh sách danh mục sản phẩm</h2>
        </div>

        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[12.5px]">
              <thead>
                <tr className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Icon</th>
                  <th className="px-4 py-3">Tên danh mục</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Số sản phẩm</th>
                  <th className="px-4 py-3">Thứ tự</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70 dark:text-white">
                {categories.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={8} className="py-14 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      <p className="mb-3 font-semibold">Chưa có danh mục nào</p>
                      {!isChildSite && (
                        <button
                          type="button"
                          onClick={openCreate}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white"
                        >
                          <Plus className="size-4" /> Thêm danh mục đầu tiên
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  categories.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8FAFC] dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">
                          #{c.id}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {c.icon_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.icon_url} alt={c.name} className="size-8 rounded-md object-cover" />
                        ) : (
                          <div className="flex size-8 items-center justify-center rounded-md bg-[#4680FF]/10 text-[#4680FF]">
                            <FolderOpen className="size-4" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#1D2630] dark:text-white">{c.name}</td>
                      <td className="px-4 py-3">
                        <code className="rounded bg-[#F1F3F5] px-1.5 py-0.5 text-[11.5px] text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                          {c.slug}
                        </code>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#06B6D4]/12 px-2 py-0.5 text-[11.5px] font-semibold text-[#0891B2]">
                          {c.products_count}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#8996A4]/15 px-2 py-0.5 text-[11.5px] font-semibold text-[#5B6B79]">
                          {c.order}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {c.is_active ? (
                          <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11px] font-semibold text-[#21976C]">
                            Hoạt động
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#EF4444]/15 px-2 py-0.5 text-[11px] font-semibold text-[#DC2626]">
                            Tạm dừng
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isChildSite ? (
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
                        ) : (
                          <span className="text-[12px] text-[#8996A4]">Chỉ xem</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Spin>
      </section>

      <Modal
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        footer={null}
        width={640}
        destroyOnHidden
        title={editing ? "Sửa danh mục sản phẩm" : "Thêm danh mục sản phẩm"}
      >
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL}>
              Tên danh mục <span className="text-[#EF4444]">*</span>
            </label>
            <input
              className={FIELD}
              required
              placeholder="Ví dụ: Điện thoại"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className={LABEL}>Slug</label>
            <input
              className={FIELD}
              placeholder="Tự động tạo từ tên nếu để trống"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
            <span className={HINT}>Slug sẽ được tạo tự động từ tên nếu để trống</span>
          </div>

          <div>
            <label className={LABEL}>Icon</label>
            <label
              htmlFor="pc-icon-input"
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#DBE0E5] bg-[#F8FAFC] p-3 transition hover:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920]"
            >
              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
                {iconPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={iconPreview} alt="Preview" className="size-full object-contain" />
                ) : (
                  <FolderOpen className="size-5 text-[#8996A4]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#4680FF]">
                  <Upload className="size-3.5" />
                  {iconPreview ? "Đổi icon khác" : "Chọn ảnh icon"}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-[#8996A4]">
                  {iconFile ? iconFile.name : "JPEG, PNG, GIF, SVG, WEBP"}
                </div>
              </div>
              {iconFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    setIconFile(null)
                  }}
                  className="text-[#EF4444]"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <input
              id="pc-icon-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setIconFile(e.target.files?.[0] || null)}
            />
          </div>

          <div>
            <label className={LABEL}>Thứ tự hiển thị</label>
            <input
              type="number"
              min={0}
              className={FIELD}
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
            />
            <span className={HINT}>Thứ tự hiển thị (số nhỏ hơn sẽ hiển thị trước)</span>
          </div>

          <div className="sm:col-span-2">
            <label className={LABEL}>Mô tả</label>
            <textarea
              rows={3}
              className={TEXTAREA}
              placeholder="Mô tả về danh mục này..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#1D2630] dark:text-white sm:col-span-2">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Kích hoạt danh mục
          </label>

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
