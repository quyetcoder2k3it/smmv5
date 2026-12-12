"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import Image from "next/image"
import {
  GripVertical,
  Info,
  Link2,
  Monitor,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface PlatformRow {
  id: number
  name: string
  icon: string | null
  icon_url: string | null
  order: number
  is_active: boolean
}

interface PlatformFormFields {
  name: string
  order: string
  is_active: boolean
}

type IconSource = "upload" | "url"

const EMPTY_FIELDS: PlatformFormFields = { name: "", order: "0", is_active: true }
const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const ALLOWED_ICON_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "svg", "webp"])
const MAX_ICON_SIZE = 2 * 1024 * 1024

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export default function AdminPlatformsPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [platforms, setPlatforms] = React.useState<PlatformRow[]>([])
  const [isChildSite, setIsChildSite] = React.useState(false)
  const [loading, setLoading] = React.useState(true)
  const [ordering, setOrdering] = React.useState(false)
  const [refreshVersion, setRefreshVersion] = React.useState(0)
  const [formOpen, setFormOpen] = React.useState(false)
  const [editingPlatform, setEditingPlatform] = React.useState<PlatformRow | null>(null)
  const [fields, setFields] = React.useState<PlatformFormFields>(EMPTY_FIELDS)
  const [iconFile, setIconFile] = React.useState<File | null>(null)
  const [iconPreview, setIconPreview] = React.useState<string | null>(null)
  const [iconSource, setIconSource] = React.useState<IconSource>("upload")
  const [iconUrl, setIconUrl] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [deletingId, setDeletingId] = React.useState<number | null>(null)
  const [dragOverId, setDragOverId] = React.useState<number | null>(null)
  const draggedId = React.useRef<number | null>(null)
  const previewObjectUrl = React.useRef<string | null>(null)

  React.useEffect(() => {
    let active = true
    laravelApiFetch("/admin/platforms")
      .then(async (response) => {
        const data = (await response.json()) as {
          platforms?: PlatformRow[]
          is_child_site?: boolean
          error?: string
        }
        if (!response.ok) throw new Error(data.error || "Không thể tải danh sách nền tảng.")
        if (!active) return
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

  React.useEffect(
    () => () => {
      if (previewObjectUrl.current) URL.revokeObjectURL(previewObjectUrl.current)
    },
    []
  )

  function refresh() {
    setLoading(true)
    setRefreshVersion((version) => version + 1)
  }

  async function parseResponse<T>(response: Response): Promise<T> {
    const data = (await response.json()) as T & { message?: string; error?: string }
    if (!response.ok) throw new Error(data.message || data.error || "Thao tác thất bại.")
    return data
  }

  function clearPreview() {
    if (previewObjectUrl.current) URL.revokeObjectURL(previewObjectUrl.current)
    previewObjectUrl.current = null
    setIconPreview(null)
    setIconFile(null)
  }

  function openCreateForm() {
    setEditingPlatform(null)
    setFields(EMPTY_FIELDS)
    clearPreview()
    setIconSource("upload")
    setIconUrl("")
    setFormOpen(true)
  }

  async function openEditForm(platform: PlatformRow) {
    try {
      const response = await laravelApiFetch(`/admin/platforms/${platform.id}`)
      const data = await parseResponse<{
        platform: PlatformRow
        is_child_site: boolean
      }>(response)
      if (data.is_child_site) {
        messageApi.warning("Site con không có quyền chỉnh sửa nền tảng thủ công.")
        return
      }
      setEditingPlatform(data.platform)
      setFields({
        name: data.platform.name,
        order: String(data.platform.order),
        is_active: data.platform.is_active,
      })
      clearPreview()
      setIconPreview(data.platform.icon_url)
      const currentIconUrl = /^https?:\/\//i.test(data.platform.icon || "")
      setIconSource(currentIconUrl ? "url" : "upload")
      setIconUrl(currentIconUrl ? data.platform.icon || "" : "")
      setFormOpen(true)
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể tải thông tin nền tảng.")
    }
  }

  function handleIconChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const extension = file.name.split(".").pop()?.toLowerCase() || ""
    if (!ALLOWED_ICON_EXTENSIONS.has(extension)) {
      messageApi.warning("Icon phải có định dạng jpeg, png, jpg, gif, svg hoặc webp.")
      event.target.value = ""
      return
    }
    if (file.size > MAX_ICON_SIZE) {
      messageApi.warning("Icon không được vượt quá 2MB.")
      event.target.value = ""
      return
    }

    if (previewObjectUrl.current) URL.revokeObjectURL(previewObjectUrl.current)
    const preview = URL.createObjectURL(file)
    previewObjectUrl.current = preview
    setIconFile(file)
    setIconUrl("")
    setIconPreview(preview)
  }

  function changeIconSource(source: IconSource) {
    clearPreview()
    setIconSource(source)

    if (source === "url") {
      const existingUrl =
        editingPlatform && /^https?:\/\//i.test(editingPlatform.icon || "")
          ? editingPlatform.icon || ""
          : ""
      setIconUrl(existingUrl)
      setIconPreview(existingUrl ? editingPlatform?.icon_url || existingUrl : null)
      return
    }

    setIconUrl("")
    setIconPreview(editingPlatform?.icon_url || null)
  }

  function clearUploadedIcon() {
    clearPreview()
    setIconPreview(editingPlatform?.icon_url || null)
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (iconSource === "url" && !isHttpUrl(iconUrl.trim())) {
      messageApi.warning("Vui lòng nhập URL ảnh bắt đầu bằng http:// hoặc https://.")
      return
    }

    setSaving(true)
    try {
      const body = new FormData()
      body.append("name", fields.name.trim())
      body.append("order", fields.order || "0")
      if (fields.is_active) body.append("is_active", "1")
      if (iconSource === "url") {
        body.append("icon_url", iconUrl.trim())
      } else if (iconFile) {
        body.append("icon", iconFile)
      }

      const response = await laravelApiFetch(
        editingPlatform ? `/admin/platforms/${editingPlatform.id}` : "/admin/platforms",
        { method: "POST", body }
      )
      const data = await parseResponse<{ message?: string }>(response)
      messageApi.success(data.message || (editingPlatform ? "Cập nhật nền tảng thành công!" : "Thêm nền tảng thành công!"))
      setFormOpen(false)
      clearPreview()
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể lưu nền tảng.")
    } finally {
      setSaving(false)
    }
  }

  function confirmAction(title: string, description: string, action: () => Promise<void>) {
    if (!confirmModal) {
      if (window.confirm(`${title}\n${description}`)) void action()
      return
    }
    confirmModal.confirm({
      title,
      content: description,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  async function deletePlatform(platform: PlatformRow) {
    setDeletingId(platform.id)
    try {
      const response = await laravelApiFetch(`/admin/platforms/${platform.id}`, { method: "DELETE" })
      const data = await parseResponse<{ message?: string }>(response)
      messageApi.success(data.message || "Xóa nền tảng thành công!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể xóa nền tảng.")
    } finally {
      setDeletingId(null)
    }
  }

  async function persistOrder(reorderedPlatforms: PlatformRow[]) {
    const updatedPlatforms = reorderedPlatforms.map((platform, index) => ({
      id: platform.id,
      order: index + 1,
    }))
    setOrdering(true)
    setPlatforms(reorderedPlatforms.map((platform, index) => ({ ...platform, order: index + 1 })))
    try {
      const response = await laravelApiFetch("/admin/platforms/update-order", {
        method: "POST",
        body: JSON.stringify({ platforms: updatedPlatforms }),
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

  function handleDrop(event: React.DragEvent<HTMLTableRowElement>, targetId: number) {
    event.preventDefault()
    const sourceId = draggedId.current
    draggedId.current = null
    setDragOverId(null)
    if (sourceId === null || sourceId === targetId || isChildSite || ordering) return

    const reordered = [...platforms]
    const sourceIndex = reordered.findIndex((platform) => platform.id === sourceId)
    const targetIndex = reordered.findIndex((platform) => platform.id === targetId)
    if (sourceIndex < 0 || targetIndex < 0) return
    const [movedPlatform] = reordered.splice(sourceIndex, 1)
    reordered.splice(targetIndex > sourceIndex ? targetIndex - 1 : targetIndex, 0, movedPlatform)
    void persistOrder(reordered)
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý nền tảng</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            {isChildSite
              ? "Dữ liệu nền tảng được đồng bộ tự động từ hệ thống mẹ"
              : "Quản lý các nền tảng mạng xã hội trên hệ thống"}
          </p>
        </div>
        {isChildSite ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#06B6D4]/20 bg-[#06B6D4]/10 px-3 py-2 text-[12px] font-semibold text-[#0891B2]">
            <RefreshCw className="size-3.5" />
            Chế độ Đồng bộ hóa
          </span>
        ) : (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
          >
            <Plus className="size-4" />
            Thêm nền tảng
          </button>
        )}
      </div>

      {isChildSite && (
        <div className="mb-4 rounded-2xl border border-[#4680FF]/15 bg-[#4680FF]/5 p-4 dark:bg-[#4680FF]/10">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 size-5 shrink-0 text-[#4680FF]" />
            <div>
              <h2 className="text-sm font-bold text-[#4680FF]">Thông báo</h2>
              <p className="mt-1 text-[12.5px] leading-5 text-[#1D2630] dark:text-white">
                Hệ thống này đang hoạt động dưới dạng <strong>Child Panel</strong>. Toàn bộ danh mục nền tảng,
                phân loại và dịch vụ được tự động đồng bộ từ Panel mẹ thông qua hệ thống định kỳ.
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-[10.5px] font-semibold">
                <span className="rounded-md bg-[#4680FF]/10 px-2 py-1 text-[#4680FF]">
                  Khóa thêm/xóa thủ công
                </span>
                <span className="rounded-md bg-[#2CA87F]/10 px-2 py-1 text-[#21976C]">
                  Tự động cập nhật giá &amp; mô tả
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DBE0E5]/70 px-4 py-4 dark:border-[#3E4853]">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#1D2630] dark:text-white">
            <Monitor className="size-5 text-[#4680FF]" />
            Danh sách nền tảng
            {isChildSite && (
              <span className="rounded-full bg-[#64748B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#64748B] dark:text-[#CBD5E1]">
                Đang đồng bộ
              </span>
            )}
          </h2>
        </div>

        <div className="p-4">
          {!isChildSite && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-dashed border-[#06B6D4]/40 bg-[#06B6D4]/5 px-3 py-2.5 text-[12px] text-[#0891B2] dark:bg-[#06B6D4]/10">
              <Info className="size-4 shrink-0" />
              <span><strong>Mẹo:</strong> Kéo thả các nền tảng để sắp xếp lại thứ tự hiển thị.</span>
            </div>
          )}

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex min-h-[280px] items-center justify-center">
                <Spin size="large" />
              </div>
            ) : platforms.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
                <Monitor className="mb-3 size-10 text-[#8996A4]/50" />
                <p className="text-sm font-semibold text-[#1D2630] dark:text-white">Chưa có nền tảng nào</p>
                {!isChildSite ? (
                  <>
                    <p className="mt-1 text-[12px] text-[#8996A4]">Thêm nền tảng đầu tiên để bắt đầu</p>
                    <button
                      type="button"
                      onClick={openCreateForm}
                      className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12px] font-semibold text-white"
                    >
                      <Plus className="size-3.5" />
                      Thêm nền tảng đầu tiên
                    </button>
                  </>
                ) : (
                  <span className="mt-2 text-[11px] text-[#8996A4]">Vui lòng chờ tiến trình đồng bộ từ site mẹ.</span>
                )}
              </div>
            ) : (
              <table className="w-full min-w-[760px] text-left text-[12.5px]">
                <thead className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                  <tr>
                    {!isChildSite && <th className="w-10 px-2 py-3" />}
                    <th className="px-4 py-3">Nền tảng</th>
                    <th className="px-4 py-3">Thông tin</th>
                    <th className="px-4 py-3">Thứ tự</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    {!isChildSite && <th className="px-4 py-3 text-right">Thao tác</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                  {platforms.map((platform) => (
                    <tr
                      key={platform.id}
                      draggable={!isChildSite && !ordering}
                      onDragStart={(event) => {
                        draggedId.current = platform.id
                        event.dataTransfer.effectAllowed = "move"
                        event.dataTransfer.setData("text/plain", String(platform.id))
                      }}
                      onDragOver={(event) => {
                        if (!isChildSite && !ordering) {
                          event.preventDefault()
                          event.dataTransfer.dropEffect = "move"
                          setDragOverId(platform.id)
                        }
                      }}
                      onDragLeave={() => setDragOverId((id) => id === platform.id ? null : id)}
                      onDrop={(event) => handleDrop(event, platform.id)}
                      onDragEnd={() => {
                        draggedId.current = null
                        setDragOverId(null)
                      }}
                      className={`transition-colors hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] ${
                        dragOverId === platform.id ? "bg-[#4680FF]/10" : ""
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
                        <div className="flex items-center gap-3">
                          {platform.icon_url ? (
                            <Image
                              src={platform.icon_url}
                              alt={platform.name}
                              width={36}
                              height={36}
                              unoptimized
                              className="size-9 rounded-lg bg-[#F8F9FA] p-1 object-contain dark:bg-[#131920]"
                            />
                          ) : (
                            <span className="flex size-9 items-center justify-center rounded-lg bg-[#4680FF]/10 text-[#4680FF]">
                              <Monitor className="size-5" />
                            </span>
                          )}
                          <span>
                            <span className="block font-bold text-[#1D2630] dark:text-white">{platform.name}</span>
                            <span className="text-[10.5px] text-[#8996A4]">ID: #{platform.id}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {isChildSite ? (
                          <span className="rounded-md bg-[#06B6D4]/10 px-2 py-1 text-[10.5px] font-semibold text-[#0891B2]">
                            Từ Panel Mẹ
                          </span>
                        ) : (
                          <span className="text-[11.5px] text-[#8996A4]">Quản lý thủ công</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#5B6B79] dark:text-[#8996A4]">#{platform.order}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-2 font-semibold ${
                          platform.is_active ? "text-[#21976C]" : "text-[#DC2626]"
                        }`}>
                          <span className={`size-1.5 rounded-full ${
                            platform.is_active ? "bg-[#2CA87F]" : "bg-[#DC2626]"
                          }`} />
                          {platform.is_active ? "Hoạt động" : "Tạm dừng"}
                        </span>
                      </td>
                      {!isChildSite && (
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              title="Chỉnh sửa"
                              onClick={() => void openEditForm(platform)}
                              disabled={ordering || deletingId === platform.id}
                              className="inline-flex size-8 items-center justify-center rounded-lg bg-[#06B6D4]/10 text-[#0891B2] hover:bg-[#06B6D4] hover:text-white disabled:opacity-50"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Xóa"
                              disabled={ordering || deletingId === platform.id}
                              onClick={() =>
                                confirmAction(
                                  "Xác nhận xóa",
                                  "Bạn có chắc chắn muốn xóa nền tảng này? Tất cả danh mục và dịch vụ liên quan cũng sẽ bị xóa.",
                                  () => deletePlatform(platform)
                                )
                              }
                              className="inline-flex size-8 items-center justify-center rounded-lg bg-[#DC2626]/10 text-[#DC2626] hover:bg-[#DC2626] hover:text-white disabled:opacity-50"
                            >
                              {deletingId === platform.id ? (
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
        </div>
      </section>

      <Modal
        open={formOpen}
        onCancel={() => {
          if (!saving) {
            setFormOpen(false)
            clearPreview()
          }
        }}
        centered
        mask={{ closable: !saving }}
        title={editingPlatform ? "Sửa nền tảng" : "Thêm nền tảng"}
        footer={null}
        destroyOnHidden
      >
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
            {editingPlatform ? "Chỉnh sửa thông tin nền tảng" : "Thêm nền tảng mạng xã hội mới"}
          </p>
          <label className="block text-[12.5px] font-semibold">
            Tên nền tảng <span className="text-red-500">*</span>
            <input
              type="text"
              required
              maxLength={255}
              value={fields.name}
              onChange={(event) => setFields((current) => ({ ...current, name: event.target.value }))}
              placeholder="Ví dụ: Facebook"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>

          <div>
            <span className="mb-1 block text-[12.5px] font-semibold">Icon</span>
            <div className="mb-2 inline-flex rounded-lg bg-[#F8F9FA] p-1 dark:bg-[#131920]">
              <button
                type="button"
                aria-pressed={iconSource === "upload"}
                onClick={() => changeIconSource("upload")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11.5px] font-semibold ${
                  iconSource === "upload"
                    ? "bg-white text-[#4680FF] shadow-sm dark:bg-[#1D2630]"
                    : "text-[#8996A4]"
                }`}
              >
                <Upload className="size-3.5" />
                Tải ảnh lên
              </button>
              <button
                type="button"
                aria-pressed={iconSource === "url"}
                onClick={() => changeIconSource("url")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11.5px] font-semibold ${
                  iconSource === "url"
                    ? "bg-white text-[#4680FF] shadow-sm dark:bg-[#1D2630]"
                    : "text-[#8996A4]"
                }`}
              >
                <Link2 className="size-3.5" />
                Dùng URL ảnh
              </button>
            </div>
            {iconSource === "upload" ? (
              <>
                <input
                  key="platform-icon-file"
                  id="platform-icon"
                  type="file"
                  accept=".jpeg,.jpg,.png,.gif,.svg,.webp,image/jpeg,image/png,image/gif,image/svg+xml,image/webp"
                  onChange={handleIconChange}
                  className={`${FIELD_CLASS} h-auto py-2`}
                />
                <p className="mt-1 text-[10.5px] text-[#8996A4]">
                  Icon/logo nền tảng (jpeg, png, jpg, gif, svg, webp, tối đa 2MB)
                </p>
              </>
            ) : (
              <>
                <input
                  key="platform-icon-url"
                  id="platform-icon-url"
                  type="url"
                  required
                  maxLength={255}
                  value={iconUrl}
                  onChange={(event) => {
                    const value = event.target.value
                    setIconUrl(value)
                    setIconPreview(isHttpUrl(value.trim()) ? value.trim() : null)
                  }}
                  placeholder="https://example.com/icon.png"
                  className={FIELD_CLASS}
                />
                <p className="mt-1 text-[10.5px] text-[#8996A4]">
                  Nhập đường dẫn ảnh công khai bắt đầu bằng http:// hoặc https:// (tối đa 255 ký tự)
                </p>
              </>
            )}
            {iconPreview && (
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-[#DBE0E5] p-2 dark:border-[#3E4853]">
                <Image
                  src={iconPreview}
                  alt="Xem trước icon nền tảng"
                  width={72}
                  height={72}
                  unoptimized
                  className="size-[72px] rounded-lg bg-[#F8F9FA] object-contain p-1 dark:bg-[#131920]"
                />
                <div className="min-w-0 flex-1 text-[11px] text-[#8996A4]">
                  {iconFile ? iconFile.name : iconSource === "url" ? "Ảnh theo URL" : "Icon hiện tại"}
                </div>
                {iconFile && (
                  <button type="button" onClick={clearUploadedIcon} className="text-[11px] font-semibold text-[#DC2626]">
                    Bỏ chọn
                  </button>
                )}
              </div>
            )}
            {!iconPreview && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#4680FF]/5 px-2.5 py-1.5 text-[10.5px] text-[#4680FF]">
                {iconSource === "url" ? (
                  <Link2 className="size-3.5" />
                ) : (
                  <Upload className="size-3.5" />
                )}
                {iconSource === "url"
                  ? "Nhập URL ảnh để xem trước"
                  : editingPlatform
                    ? "Giữ nguyên icon hiện tại nếu không chọn file mới"
                    : "Chọn file icon để tải lên"}
              </div>
            )}
          </div>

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
              Thứ tự hiển thị (số nhỏ hơn sẽ hiển thị trước)
            </span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold">
            <input
              type="checkbox"
              checked={fields.is_active}
              onChange={(event) => setFields((current) => ({ ...current, is_active: event.target.checked }))}
              className="size-4 accent-[#4680FF]"
            />
            Kích hoạt nền tảng
          </label>

          <div className="flex justify-end gap-2 border-t border-[#DBE0E5]/70 pt-3 dark:border-[#3E4853]">
            <button
              type="button"
              onClick={() => {
                if (!saving) {
                  setFormOpen(false)
                  clearPreview()
                }
              }}
              disabled={saving}
              className="h-9 rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold disabled:opacity-50 dark:border-[#3E4853]"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white disabled:opacity-55"
            >
              {saving ? "Đang lưu..." : editingPlatform ? "Cập nhật" : "Lưu"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
