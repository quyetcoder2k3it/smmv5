"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import Image from "next/image"
import { FolderKanban, GripVertical, Info, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface PlatformOption {
  id: number
  name: string
  icon_url: string | null
  is_active: boolean
}

interface CategoryRow {
  id: number
  platform_id: number
  name: string
  order: number
  is_active: boolean
  platform: PlatformOption | null
}

interface CategoryFields {
  platform_id: string
  name: string
  order: string
  is_active: boolean
}

interface CategoryResponse {
  categories?: CategoryRow[]
  platforms?: PlatformOption[]
  is_child_site?: boolean
  error?: string
}

const EMPTY_FIELDS: CategoryFields = {
  platform_id: "",
  name: "",
  order: "0",
  is_active: true,
}

const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

export default function AdminCategoriesPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [categories, setCategories] = React.useState<CategoryRow[]>([])
  const [platforms, setPlatforms] = React.useState<PlatformOption[]>([])
  const [isChildSite, setIsChildSite] = React.useState(false)
  const [loading, setLoading] = React.useState(true)
  const [ordering, setOrdering] = React.useState(false)
  const [refreshVersion, setRefreshVersion] = React.useState(0)
  const [formOpen, setFormOpen] = React.useState(false)
  const [editingCategory, setEditingCategory] = React.useState<CategoryRow | null>(null)
  const [fields, setFields] = React.useState<CategoryFields>(EMPTY_FIELDS)
  const [saving, setSaving] = React.useState(false)
  const [deletingId, setDeletingId] = React.useState<number | null>(null)
  const [dragOverId, setDragOverId] = React.useState<number | null>(null)
  const [draftPlatformId, setDraftPlatformId] = React.useState("")
  const [draftPerPage, setDraftPerPage] = React.useState("20")
  const [platformId, setPlatformId] = React.useState("")
  const [perPage, setPerPage] = React.useState(20)
  const [page, setPage] = React.useState(1)
  const draggedId = React.useRef<number | null>(null)

  const filteredCategories = React.useMemo(
    () => platformId
      ? categories.filter((category) => String(category.platform_id) === platformId)
      : categories,
    [categories, platformId]
  )
  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / perPage))
  const currentPage = Math.min(page, totalPages)
  const paginatedCategories = React.useMemo(() => {
    const offset = (currentPage - 1) * perPage
    return filteredCategories.slice(offset, offset + perPage)
  }, [currentPage, filteredCategories, perPage])

  React.useEffect(() => {
    let active = true
    laravelApiFetch("/admin/categories")
      .then(async (response) => {
        const data = (await response.json()) as CategoryResponse
        if (!response.ok) throw new Error(data.error || "Không thể tải danh sách danh mục.")
        if (!active) return
        setCategories(data.categories || [])
        setPlatforms(data.platforms || [])
        setIsChildSite(Boolean(data.is_child_site))
      })
      .catch((error: unknown) => {
        if (active) {
          messageApi.error(error instanceof Error ? error.message : "Lỗi kết nối máy chủ.")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [messageApi, refreshVersion])

  function refresh() {
    setLoading(true)
    setRefreshVersion((version) => version + 1)
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPlatformId(draftPlatformId)
    setPerPage(Number(draftPerPage))
    setPage(1)
  }

  async function parseResponse<T>(response: Response): Promise<T> {
    const data = (await response.json()) as T & { message?: string; error?: string }
    if (!response.ok) throw new Error(data.message || data.error || "Thao tác thất bại.")
    return data
  }

  function openCreateForm() {
    setEditingCategory(null)
    setFields({ ...EMPTY_FIELDS, platform_id: platforms[0] ? String(platforms[0].id) : "" })
    setFormOpen(true)
  }

  async function openEditForm(category: CategoryRow) {
    try {
      const response = await laravelApiFetch(`/admin/categories/${category.id}`)
      const data = await parseResponse<{
        category: CategoryRow
        platforms?: PlatformOption[]
        is_child_site: boolean
      }>(response)
      if (data.is_child_site) {
        messageApi.warning("Site con không có quyền chỉnh sửa danh mục thủ công.")
        return
      }

      setEditingCategory(data.category)
      if (data.platforms) setPlatforms(data.platforms)
      setFields({
        platform_id: String(data.category.platform_id),
        name: data.category.name,
        order: String(data.category.order),
        is_active: data.category.is_active,
      })
      setFormOpen(true)
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể tải thông tin danh mục.")
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!fields.platform_id) {
      messageApi.warning("Vui lòng chọn nền tảng.")
      return
    }

    setSaving(true)
    try {
      const body = new FormData()
      body.append("platform_id", fields.platform_id)
      body.append("name", fields.name.trim())
      body.append("order", fields.order || "0")
      if (fields.is_active) body.append("is_active", "1")

      const response = await laravelApiFetch(
        editingCategory ? `/admin/categories/${editingCategory.id}` : "/admin/categories",
        { method: "POST", body }
      )
      const data = await parseResponse<{ message?: string }>(response)
      messageApi.success(
        data.message ||
          (editingCategory ? "Cập nhật danh mục thành công!" : "Thêm danh mục thành công!")
      )
      setFormOpen(false)
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể lưu danh mục.")
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(category: CategoryRow) {
    const action = async () => {
      setDeletingId(category.id)
      try {
        const response = await laravelApiFetch(`/admin/categories/${category.id}`, {
          method: "DELETE",
        })
        const data = await parseResponse<{ message?: string }>(response)
        messageApi.success(data.message || "Xóa danh mục thành công!")
        refresh()
      } catch (error) {
        messageApi.error(error instanceof Error ? error.message : "Không thể xóa danh mục.")
      } finally {
        setDeletingId(null)
      }
    }

    if (!confirmModal) {
      if (window.confirm(`Bạn có chắc chắn muốn xóa danh mục "${category.name}"?`)) {
        void action()
      }
      return
    }

    confirmModal.confirm({
      title: "Xác nhận xóa danh mục",
      content: `Bạn có chắc chắn muốn xóa danh mục "${category.name}"? Các dịch vụ thuộc danh mục này cũng có thể bị ảnh hưởng.`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  function confirmDeleteAllCategories() {
    const action = async () => {
      try {
        const response = await laravelApiFetch("/admin/categories/delete-all", {
          method: "POST",
          body: JSON.stringify({}),
        })
        const data = await parseResponse<{ message?: string }>(response)
        messageApi.success(data.message || "Đã xóa tất cả danh mục!")
        refresh()
      } catch (error) {
        messageApi.error(error instanceof Error ? error.message : "Không thể xóa tất cả danh mục.")
      }
    }

    const msg =
      "Bạn có chắc chắn muốn xóa TẤT CẢ danh mục? Hành động này không thể hoàn tác và các dịch vụ thuộc danh mục cũng có thể bị ảnh hưởng."
    if (!confirmModal) {
      if (window.confirm(msg)) void action()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa tất cả danh mục",
      content: msg,
      okText: "Xóa tất cả",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  async function persistOrder(reorderedCategories: CategoryRow[], platformId: number) {
    let nextOrder = 0
    const categoriesWithOrder = reorderedCategories.map((category) => {
      if (category.platform_id !== platformId) return category
      nextOrder += 1
      return { ...category, order: nextOrder }
    })
    const updatedCategories = categoriesWithOrder
      .filter((category) => category.platform_id === platformId)
      .map((category) => ({ id: category.id, order: category.order }))

    setOrdering(true)
    setCategories(categoriesWithOrder)
    try {
      const response = await laravelApiFetch("/admin/categories/update-order", {
        method: "POST",
        body: JSON.stringify({ categories: updatedCategories }),
      })
      const data = await parseResponse<{ message?: string }>(response)
      messageApi.success(data.message || "Cập nhật thứ tự thành công!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Cập nhật thứ tự thất bại.")
      refresh()
    } finally {
      setOrdering(false)
    }
  }

  function handleDrop(event: React.DragEvent<HTMLTableRowElement>, target: CategoryRow) {
    event.preventDefault()
    const sourceId = draggedId.current
    draggedId.current = null
    setDragOverId(null)
    if (sourceId === null || sourceId === target.id || isChildSite || ordering) return

    const source = categories.find((category) => category.id === sourceId)
    if (!source || source.platform_id !== target.platform_id) {
      messageApi.warning("Chỉ có thể sắp xếp danh mục trong cùng một nền tảng.")
      return
    }

    const reordered = [...categories]
    const sourceIndex = reordered.findIndex((category) => category.id === sourceId)
    const targetIndex = reordered.findIndex((category) => category.id === target.id)
    if (sourceIndex < 0 || targetIndex < 0) return
    const [movedCategory] = reordered.splice(sourceIndex, 1)
    reordered.splice(targetIndex, 0, movedCategory)
    void persistOrder(reordered, target.platform_id)
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý danh mục</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            {isChildSite
              ? "Danh mục được đồng bộ tự động để đảm bảo tính nhất quán"
              : "Quản lý các danh mục dịch vụ trên hệ thống"}
          </p>
        </div>
        {isChildSite ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#06B6D4]/20 bg-[#06B6D4]/10 px-3 py-2 text-[12px] font-semibold text-[#0891B2]">
            <RefreshCw className="size-3.5" />
            Chế độ Đồng bộ hóa
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {categories.length > 0 && (
              <button
                type="button"
                onClick={confirmDeleteAllCategories}
                className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#EF4444] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#DC2626]"
              >
                <Trash2 className="size-4" />
                Xóa tất cả
              </button>
            )}
            <button
              type="button"
              onClick={openCreateForm}
              disabled={platforms.length === 0}
              className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="size-4" />
              Thêm danh mục
            </button>
          </div>
        )}
      </div>

      {isChildSite && (
        <div className="mb-4 rounded-2xl border border-[#4680FF]/15 bg-[#4680FF]/5 p-4 dark:bg-[#4680FF]/10">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 size-5 shrink-0 text-[#4680FF]" />
            <div>
              <h2 className="text-sm font-bold text-[#4680FF]">Đồng bộ phân loại</h2>
              <p className="mt-1 text-[12.5px] leading-5 text-[#1D2630] dark:text-white">
                Danh mục được liên kết với nền tảng và dịch vụ từ Panel mẹ. Chỉnh sửa cấu trúc danh
                mục đã bị khóa để bảo đảm hệ thống đặt hàng hoạt động ổn định.
              </p>
              <span className="mt-2 inline-flex rounded-md bg-[#4680FF]/10 px-2 py-1 text-[10.5px] font-semibold text-[#4680FF]">
                Khóa chỉnh sửa thủ công
              </span>
            </div>
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-4 py-4 dark:border-[#3E4853]">
          <FolderKanban className="size-5 text-[#4680FF]" />
          <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">Danh sách danh mục</h2>
          {isChildSite && (
            <span className="rounded-full bg-[#06B6D4]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0891B2]">
              Đang đồng bộ
            </span>
          )}
        </div>

        <form
          onSubmit={applyFilters}
          className="grid gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853] sm:grid-cols-[minmax(0,1fr)_110px_auto]"
        >
          <select
            value={draftPlatformId}
            onChange={(event) => setDraftPlatformId(event.target.value)}
            className={FIELD_CLASS}
          >
            <option value="">— Tất cả nền tảng —</option>
            {platforms.map((platform) => (
              <option key={platform.id} value={platform.id}>
                {platform.name}
              </option>
            ))}
          </select>
          <select
            value={draftPerPage}
            onChange={(event) => setDraftPerPage(event.target.value)}
            className={FIELD_CLASS}
            aria-label="Số dòng mỗi trang"
          >
            {[10, 20, 50, 100].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
          <button
            type="submit"
            className="h-10 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#376DFF]"
          >
            Lọc
          </button>
        </form>

        <div className="p-4">
          {!isChildSite && categories.length > 0 && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-dashed border-[#06B6D4]/40 bg-[#06B6D4]/5 px-3 py-2.5 text-[12px] text-[#0891B2] dark:bg-[#06B6D4]/10">
              <Info className="size-4 shrink-0" />
              <span><strong>Mẹo:</strong> Kéo thả các danh mục trong cùng một nền tảng để sắp xếp thứ tự hiển thị.</span>
            </div>
          )}

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex min-h-[280px] items-center justify-center">
                <Spin size="large" />
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
                <FolderKanban className="mb-3 size-10 text-[#8996A4]/50" />
                <p className="text-sm font-semibold text-[#1D2630] dark:text-white">
                  {platformId ? "Nền tảng này chưa có danh mục" : "Chưa có danh mục nào"}
                </p>
                {!platformId && !isChildSite && platforms.length > 0 && (
                  <>
                    <p className="mt-1 text-[12px] text-[#8996A4]">Thêm danh mục đầu tiên để bắt đầu</p>
                    <button
                      type="button"
                      onClick={openCreateForm}
                      className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12px] font-semibold text-white"
                    >
                      <Plus className="size-3.5" />
                      Thêm danh mục đầu tiên
                    </button>
                  </>
                )}
              </div>
            ) : (
              <table className="w-full min-w-[760px] text-left text-[12.5px]">
                <thead className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                  <tr>
                    {!isChildSite && <th className="w-10 px-2 py-3 text-center" aria-label="Sắp xếp" />}
                    <th className="px-4 py-3">Nền tảng</th>
                    <th className="px-4 py-3">Tên danh mục</th>
                    <th className="px-4 py-3">Thông tin</th>
                    <th className="px-4 py-3 text-center">Thứ tự</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    {!isChildSite && <th className="px-4 py-3 text-right">Thao tác</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                  {paginatedCategories.map((category) => (
                    <tr
                      key={category.id}
                      draggable={!isChildSite && !ordering}
                      onDragStart={(event) => {
                        draggedId.current = category.id
                        event.dataTransfer.effectAllowed = "move"
                        event.dataTransfer.setData("text/plain", String(category.id))
                      }}
                      onDragOver={(event) => {
                        const source = categories.find((item) => item.id === draggedId.current)
                        if (!isChildSite && !ordering && source?.platform_id === category.platform_id) {
                          event.preventDefault()
                          event.dataTransfer.dropEffect = "move"
                          setDragOverId(category.id)
                        }
                      }}
                      onDragLeave={() => setDragOverId((id) => id === category.id ? null : id)}
                      onDrop={(event) => handleDrop(event, category)}
                      onDragEnd={() => {
                        draggedId.current = null
                        setDragOverId(null)
                      }}
                      className={`transition-colors hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] ${
                        dragOverId === category.id ? "bg-[#4680FF]/10" : ""
                      } ${ordering ? "opacity-60" : ""}`}
                    >
                      {!isChildSite && (
                        <td className="px-2 py-3 text-center text-[#8996A4]">
                          <span className="inline-flex cursor-grab items-center justify-center active:cursor-grabbing">
                            <GripVertical className="size-4" />
                          </span>
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {category.platform?.icon_url ? (
                            <Image
                              src={category.platform.icon_url}
                              alt={category.platform.name}
                              width={24}
                              height={24}
                              unoptimized
                              className="size-6 rounded object-contain"
                            />
                          ) : (
                            <span className="flex size-6 items-center justify-center rounded bg-[#4680FF]/10 text-[#4680FF]">
                              <FolderKanban className="size-3.5" />
                            </span>
                          )}
                          <span className="font-bold text-[#5B6B79] dark:text-[#8996A4]">
                            {category.platform?.name || "Không xác định"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="block font-bold text-[#1D2630] dark:text-white">
                          {category.name}
                        </span>
                        <span className="text-[10.5px] text-[#8996A4]">ID: #{category.id}</span>
                      </td>
                      <td className="px-4 py-3">
                        {isChildSite ? (
                          <span className="rounded-md bg-[#06B6D4]/10 px-2 py-1 text-[10.5px] font-semibold text-[#0891B2]">
                            Tự động
                          </span>
                        ) : (
                          <span className="text-[11.5px] text-[#8996A4]">Quản lý Admin</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[#5B6B79] dark:text-[#8996A4]">
                        #{category.order}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-2 font-semibold ${
                            category.is_active ? "text-[#21976C]" : "text-[#DC2626]"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              category.is_active ? "bg-[#2CA87F]" : "bg-[#DC2626]"
                            }`}
                          />
                          {category.is_active ? "Hoạt động" : "Tạm dừng"}
                        </span>
                      </td>
                      {!isChildSite && (
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              title="Sửa"
                              onClick={() => void openEditForm(category)}
                              disabled={ordering || deletingId === category.id}
                              className="inline-flex size-8 items-center justify-center rounded-lg bg-[#06B6D4]/10 text-[#0891B2] hover:bg-[#06B6D4] hover:text-white disabled:opacity-50"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Xóa"
                              onClick={() => confirmDelete(category)}
                              disabled={ordering || deletingId === category.id}
                              className="inline-flex size-8 items-center justify-center rounded-lg bg-[#DC2626]/10 text-[#DC2626] hover:bg-[#DC2626] hover:text-white disabled:opacity-50"
                            >
                              {deletingId === category.id ? (
                                <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              ) : (
                                <Trash2 className="size-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {!loading && filteredCategories.length > 0 && totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DBE0E5]/70 pt-4 text-[12px] dark:border-[#3E4853]">
              <span className="text-[#5B6B79] dark:text-[#8996A4]">
                Hiển thị {(currentPage - 1) * perPage + 1}–{Math.min(currentPage * perPage, filteredCategories.length)} trong {filteredCategories.length} danh mục
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  className="h-8 rounded-lg border border-[#DBE0E5] px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3E4853]"
                >
                  Trước
                </button>
                <span className="font-semibold text-[#1D2630] dark:text-white">{currentPage} / {totalPages}</span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  className="h-8 rounded-lg border border-[#DBE0E5] px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3E4853]"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal
        open={formOpen}
        onCancel={() => {
          if (!saving) setFormOpen(false)
        }}
        centered
        mask={{ closable: !saving }}
        title={editingCategory ? "Sửa danh mục" : "Thêm danh mục"}
        footer={null}
        destroyOnHidden
      >
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
            {editingCategory ? "Chỉnh sửa thông tin danh mục" : "Thêm danh mục dịch vụ mới"}
          </p>

          <label className="block text-[12.5px] font-semibold">
            Nền tảng <span className="text-red-500">*</span>
            <select
              required
              value={fields.platform_id}
              onChange={(event) =>
                setFields((current) => ({ ...current, platform_id: event.target.value }))
              }
              className={`${FIELD_CLASS} mt-1`}
            >
              <option value="">-- Chọn nền tảng --</option>
              {platforms.map((platform) => (
                <option key={platform.id} value={platform.id}>
                  {platform.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-[12.5px] font-semibold">
            Tên danh mục <span className="text-red-500">*</span>
            <input
              type="text"
              required
              maxLength={255}
              value={fields.name}
              onChange={(event) => setFields((current) => ({ ...current, name: event.target.value }))}
              placeholder="Ví dụ: Tăng like bài viết"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>

          <label className="block text-[12.5px] font-semibold">
            Thứ tự hiển thị
            <input
              type="number"
              min={0}
              step={1}
              value={fields.order}
              onChange={(event) => setFields((current) => ({ ...current, order: event.target.value }))}
              placeholder="0"
              className={`${FIELD_CLASS} mt-1`}
            />
            <span className="mt-1 block text-[10.5px] font-normal text-[#8996A4]">
              Số nhỏ hơn sẽ hiển thị trước
            </span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold">
            <input
              type="checkbox"
              checked={fields.is_active}
              onChange={(event) =>
                setFields((current) => ({ ...current, is_active: event.target.checked }))
              }
              className="size-4 accent-[#4680FF]"
            />
            Kích hoạt danh mục
          </label>

          <div className="flex justify-end gap-2 border-t border-[#DBE0E5]/70 pt-3 dark:border-[#3E4853]">
            <button
              type="button"
              onClick={() => {
                if (!saving) setFormOpen(false)
              }}
              disabled={saving}
              className="h-9 rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold disabled:opacity-50 dark:border-[#3E4853]"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-50"
            >
              {saving && (
                <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              {editingCategory ? "Cập nhật" : "Lưu"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
