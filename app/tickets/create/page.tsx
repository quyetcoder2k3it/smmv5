"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Spin } from "antd"
import {
  FileText,
  Image as ImageIcon,
  Info,
  MessageSquarePlus,
  Upload,
  User,
  X,
  XCircle,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { laravelApiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface DepartmentOption {
  id: number
  name: string
}

interface IssueOption {
  id: number
  support_department_id: number
  name: string
}

const PRIORITY_OPTIONS = [
  {
    value: "low",
    label: "🟢 Thấp",
    idleCls: "bg-sky-500/12 text-sky-600 border-sky-500/25 dark:bg-sky-500/15 dark:text-sky-300",
  },
  {
    value: "normal",
    label: "🟡 Bình thường",
    idleCls: "bg-amber-500/12 text-amber-600 border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    value: "high",
    label: "🟠 Cao",
    idleCls: "bg-rose-500/12 text-rose-600 border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300",
  },
  {
    value: "urgent",
    label: "🔴 Khẩn cấp",
    idleCls: "bg-slate-800/12 text-slate-800 border-slate-400/30 dark:bg-white/10 dark:text-slate-100",
  },
] as const

const ALLOWED_EXT = new Set(["jpg", "jpeg", "png", "gif", "pdf", "doc", "docx", "xls", "xlsx", "txt"])
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function TicketCreatePage() {
  const router = useRouter()
  const messageApi = useNotify()
  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi

  const [loadingMeta, setLoadingMeta] = React.useState(true)
  const [departments, setDepartments] = React.useState<DepartmentOption[]>([])
  const [allIssues, setAllIssues] = React.useState<IssueOption[]>([])

  // Form fields (1:1 Laravel client/tickets/create)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [title, setTitle] = React.useState("")
  const [departmentId, setDepartmentId] = React.useState<number>(0)
  const [issueId, setIssueId] = React.useState<number>(0)
  const [priority, setPriority] = React.useState<string>("normal")
  const [content, setContent] = React.useState("")
  const [files, setFiles] = React.useState<File[]>([])
  const [dragOver, setDragOver] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)

  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    setLoadingMeta(true)
    laravelApiFetch("/tickets/meta")
      .then((r) => r.json())
      .then(
        (d: {
          departments?: DepartmentOption[]
          issues?: IssueOption[]
          user?: { name?: string; email?: string; phone?: string }
        }) => {
          setDepartments(d.departments || [])
          setAllIssues(d.issues || [])
          if (d.user?.name) setName(d.user.name)
          if (d.user?.email) setEmail(d.user.email)
          if (d.user?.phone) setPhone(d.user.phone)
        }
      )
      .catch(() => {
        messageApiRef.current.error("Không thể tải danh sách bộ phận hỗ trợ.")
      })
      .finally(() => setLoadingMeta(false))
  }, [])

  const departmentIssues = React.useMemo(() => {
    if (!departmentId) return []
    return allIssues.filter((i) => i.support_department_id === departmentId)
  }, [allIssues, departmentId])

  function handleDepartmentChange(newDeptId: number) {
    setDepartmentId(newDeptId)
    setIssueId(0)
  }

  function addFiles(incoming: FileList | File[]) {
    const arr = Array.from(incoming)
    const accepted: File[] = []

    for (const file of arr) {
      const ext = file.name.split(".").pop()?.toLowerCase() || ""
      if (!ALLOWED_EXT.has(ext)) {
        messageApi.warning(`File "${file.name}" không đúng định dạng cho phép.`)
        continue
      }
      if (file.size > MAX_FILE_SIZE) {
        messageApi.warning(`File "${file.name}" vượt quá giới hạn 10MB.`)
        continue
      }
      accepted.push(file)
    }

    if (accepted.length > 0) {
      setFiles((prev) => [...prev, ...accepted])
    }
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, idx) => idx !== index))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!name.trim()) {
      messageApi.warning("Vui lòng nhập họ và tên")
      return
    }
    if (!email.trim()) {
      messageApi.warning("Vui lòng nhập email")
      return
    }
    if (!title.trim()) {
      messageApi.warning("Vui lòng nhập tiêu đề")
      return
    }
    if (!departmentId) {
      messageApi.warning("Vui lòng chọn bộ phận hỗ trợ")
      return
    }
    if (!content.trim()) {
      messageApi.warning("Vui lòng nhập nội dung cần hỗ trợ")
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append("name", name.trim())
      formData.append("email", email.trim())
      if (phone.trim()) formData.append("phone", phone.trim())
      formData.append("title", title.trim())
      formData.append("support_department_id", String(departmentId))
      if (issueId > 0) formData.append("support_issue_id", String(issueId))
      formData.append("priority", priority)
      formData.append("content", content.trim())
      for (const file of files) {
        formData.append("attachments[]", file)
      }

      const res = await laravelApiFetch("/tickets", {
        method: "POST",
        body: formData,
      })
      const d = (await res.json()) as {
        ok?: boolean
        message?: string
        error?: string
        errors?: Record<string, string[]>
        ticket?: { id: number; ticket_number: string }
      }

      if (!res.ok) {
        const firstErr = d.errors ? Object.values(d.errors).flat()[0] : null
        messageApi.error(firstErr || d.error || d.message || "Tạo phiên chat thất bại.")
        return
      }

      messageApi.success(d.message || "Tạo phiên chat thành công!")
      if (d.ticket?.id) {
        router.push(`/tickets/${d.ticket.id}`)
      } else {
        router.push("/tickets")
      }
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppLayout>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
        {/* Header */}
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6 dark:border-white/[0.06]">
          <h1 className="flex items-center gap-2 text-[18px] font-extrabold text-slate-900 dark:text-white">
            <MessageSquarePlus className="size-5 text-blue-600 dark:text-blue-400" />
            Tạo Phiên Chat
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
            Tạo phiên chat mới để nhận hỗ trợ từ admin
          </p>
        </div>

        {loadingMeta ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <Spin size="large" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
            {/* Section 1: Thông Tin Cá Nhân */}
            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-slate-900 dark:text-white">
                <User className="size-4.5 text-blue-600 dark:text-blue-400" />
                Thông Tin Cá Nhân
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Họ và Tên <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nhập họ và tên"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập địa chỉ email"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Số điện thoại (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Nhập số điện thoại liên hệ"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Thông Tin Yêu Cầu */}
            <div className="space-y-4 border-t border-slate-100 pt-6 dark:border-white/[0.06]">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-slate-900 dark:text-white">
                <Info className="size-4.5 text-blue-600 dark:text-blue-400" />
                Thông Tin Yêu Cầu
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Tiêu đề */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Tiêu đề <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Tóm tắt ngắn gọn vấn đề của bạn"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                  />
                </div>

                {/* Bộ phận hỗ trợ */}
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Bộ phận hỗ trợ <span className="text-rose-500">*</span>
                  </label>
                  <SearchableSelect
                    size="sm"
                    value={departmentId}
                    onChange={handleDepartmentChange}
                    searchPlaceholder="Tìm bộ phận..."
                    options={[
                      { value: 0, label: "-- Chọn bộ phận --" },
                      ...departments.map((d) => ({ value: d.id, label: d.name })),
                    ]}
                  />
                </div>

                {/* Vấn đề cần hỗ trợ */}
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Vấn đề cần hỗ trợ
                  </label>
                  <SearchableSelect
                    size="sm"
                    value={issueId}
                    onChange={setIssueId}
                    searchPlaceholder="Tìm vấn đề..."
                    options={[
                      { value: 0, label: "-- Chọn vấn đề --" },
                      ...departmentIssues.map((i) => ({ value: i.id, label: i.name })),
                    ]}
                  />
                </div>

                {/* Mức độ cần hỗ trợ */}
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Mức độ cần hỗ trợ <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PRIORITY_OPTIONS.map((opt) => {
                      const active = priority === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setPriority(opt.value)}
                          className={cn(
                            "inline-flex h-9 items-center rounded-lg border px-3.5 text-[12.5px] font-semibold transition",
                            active
                              ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                              : cn(opt.idleCls, "hover:opacity-85")
                          )}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Nội dung cần hỗ trợ */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Nội dung cần hỗ trợ <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                  />
                  <p className="text-[12px] text-slate-500 dark:text-slate-400">
                    Cung cấp thông tin chi tiết sẽ giúp chúng tôi hỗ trợ bạn tốt hơn
                  </p>
                </div>

                {/* Tệp đính kèm */}
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Tệp đính kèm (ảnh, file...)
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragOver(true)
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragOver(false)
                      if (e.dataTransfer.files?.length) {
                        addFiles(e.dataTransfer.files)
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition",
                      dragOver
                        ? "border-blue-500 bg-blue-500/5"
                        : "border-slate-200 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-500/[0.03] dark:border-white/15 dark:bg-white/[0.02]"
                    )}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          addFiles(e.target.files)
                        }
                        e.target.value = ""
                      }}
                    />
                    <Upload className="mb-2 size-8 text-slate-400" />
                    <p className="text-[13px] text-slate-600 dark:text-slate-300">
                      Kéo thả file vào đây hoặc{" "}
                      <strong className="text-blue-600 dark:text-blue-400">click để chọn</strong>
                    </p>
                    <p className="mt-1 text-[12px] text-slate-400">
                      Chấp nhận: ảnh, tài liệu (pdf, doc, xls, txt). Tối đa 10MB/file
                    </p>
                  </div>

                  {files.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {files.map((file, idx) => {
                        const isImage = file.type.startsWith("image/")
                        return (
                          <div
                            key={`${file.name}-${idx}`}
                            className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12.5px] dark:border-white/10 dark:bg-white/[0.03]"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              {isImage ? (
                                <ImageIcon className="size-4 shrink-0 text-blue-500" />
                              ) : (
                                <FileText className="size-4 shrink-0 text-slate-500" />
                              )}
                              <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                                {file.name}
                              </span>
                              <span className="shrink-0 font-mono text-[11.5px] text-slate-400">
                                ({formatFileSize(file.size)})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFile(idx)}
                              className="rounded p-1 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                              aria-label="Xóa file"
                            >
                              <X className="size-4" />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-5 dark:border-white/[0.06]">
              <Link
                href="/tickets"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
              >
                <XCircle className="size-4" />
                Hủy
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-[13px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <MessageSquarePlus className="size-4" />
                {submitting ? "Đang tạo..." : "Tạo Phiên Chat"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppLayout>
  )
}
