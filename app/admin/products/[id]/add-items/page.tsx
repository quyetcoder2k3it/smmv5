"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Modal, Spin } from "antd"
import { ArrowLeft, Info, Plus, Save, Upload, X } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface ProductSummary {
  id: number
  name: string
  price: number
  sale_price: number | null
  total_items: number
  available_stock: number
  sold_count: number
}

function formatVnd(amount: number | null | undefined): string {
  const n = Math.round(Number(amount) || 0)
  return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}₫`
}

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

export default function AdminProductAddItemsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const messageApi = useNotify()
  const productId = Number(params?.id)

  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [product, setProduct] = React.useState<ProductSummary | null>(null)
  const [isChildSite, setIsChildSite] = React.useState(false)
  const [itemsText, setItemsText] = React.useState("")
  const [txtFile, setTxtFile] = React.useState<File | null>(null)
  const [resultModal, setResultModal] = React.useState<{
    message: string
    duplicates: string[]
  } | null>(null)

  React.useEffect(() => {
    if (!Number.isFinite(productId)) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    laravelApiFetch(`/admin/products/${productId}/add-items`)
      .then(async (res) => {
        const data = await parse<{ product?: ProductSummary; is_child_site?: boolean }>(
          res,
          "Không thể tải thông tin kho sản phẩm."
        )
        if (!active) return
        setProduct(data.product || null)
        setIsChildSite(Boolean(data.is_child_site))
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [messageApi, productId])

  function handleTxtChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setTxtFile(file)
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const content = typeof ev.target?.result === "string" ? ev.target.result : ""
      if (content) {
        setItemsText((prev) => prev + (prev ? "\n" : "") + content)
      }
    }
    reader.readAsText(file)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!itemsText.trim() && !txtFile) {
      messageApi.warning("Vui lòng nhập sản phẩm hoặc upload file")
      return
    }

    const fd = new FormData()
    fd.append("items", itemsText)
    if (txtFile) {
      fd.append("file", txtFile)
    }

    setSaving(true)
    try {
      const res = await laravelApiFetch(`/admin/products/${productId}/add-items`, {
        method: "POST",
        body: fd,
      })
      const data = await parse<{
        message?: string
        duplicates?: string[]
      }>(res, "Không thể thêm sản phẩm vào kho.")

      const msg = data.message || "Thêm sản phẩm thành công!"
      const duplicates = Array.isArray(data.duplicates) ? data.duplicates : []

      if (duplicates.length > 0) {
        setResultModal({ message: msg, duplicates })
      } else {
        messageApi.success(msg)
        router.push("/admin/products")
      }
    } catch (err: unknown) {
      messageApi.error(err instanceof Error ? err.message : "Đã có lỗi xảy ra")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold text-[#1D2630] dark:text-white">
              Thêm sản phẩm vào: {product?.name || `#${productId}`}
            </h1>
            <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
              Thêm các tài khoản sản phẩm (định dạng: tk|mk|2fa)
            </p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DBE0E5] bg-white px-4 text-[13px] font-semibold text-[#1D2630] transition hover:bg-[#F8F9FA] dark:border-[#3E4853] dark:bg-[#1D2630] dark:text-white dark:hover:bg-[#26323F]"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-[#E7EAEE] bg-white dark:border-[#303B47] dark:bg-[#1D2630]">
            <Spin size="large" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Form Column */}
            <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630] lg:col-span-8">
              <div className="flex items-center gap-2 border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
                <Plus className="h-4 w-4 text-[#4680FF]" />
                <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Thêm sản phẩm</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold text-[#1D2630] dark:text-white">
                    Nhập sản phẩm <span className="text-[#DC2626]">*</span>
                  </label>
                  <textarea
                    rows={14}
                    value={itemsText}
                    onChange={(e) => setItemsText(e.target.value)}
                    disabled={isChildSite}
                    placeholder={
                      "Nhập định dạng: tk|mk|2fa\nMỗi dòng là một sản phẩm\n\nVí dụ:\nusername1|password1|2fa_code1\nusername2|password2|2fa_code2\nusername3|password3"
                    }
                    className="w-full rounded-xl border border-[#DBE0E5] bg-white p-3 font-mono text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
                  />
                  <span className="mt-1 block text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                    Định dạng: <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[#DC2626] dark:bg-[#131920]">tk|mk|2fa</code>{" "}
                    (mỗi dòng là một sản phẩm). 2fa có thể để trống.
                  </span>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold text-[#1D2630] dark:text-white">
                    Hoặc upload file TXT
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-[13px] text-[#5B6B79] transition hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920] dark:text-[#8996A4]">
                    <Upload className="h-4 w-4 shrink-0" />
                    <span className="truncate">{txtFile ? txtFile.name : "Chọn file .txt..."}</span>
                    <input
                      type="file"
                      accept=".txt"
                      disabled={isChildSite}
                      className="hidden"
                      onChange={handleTxtChange}
                    />
                  </label>
                  <span className="mt-1 block text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                    File TXT với định dạng tương tự (tối đa 5MB)
                  </span>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-[13px] text-[#0369A1] dark:border-[#1E445D] dark:bg-[#112636] dark:text-[#7DD3FC]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <strong>Lưu ý:</strong>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                      <li>Hệ thống sẽ tự động kiểm tra và bỏ qua các sản phẩm trùng lặp</li>
                      <li>
                        Định dạng: <code className="font-mono font-semibold">username|password|2fa</code> (2fa có thể để
                        trống)
                      </li>
                      <li>Mỗi dòng là một sản phẩm</li>
                      <li>Các sản phẩm trùng lặp sẽ được hiển thị sau khi thêm</li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-[#E7EAEE] pt-4 dark:border-[#303B47]">
                  <Link
                    href="/admin/products"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DBE0E5] bg-white px-4 text-[13px] font-semibold text-[#5B6B79] hover:bg-[#F8F9FA] dark:border-[#3E4853] dark:bg-[#131920] dark:text-[#8996A4]"
                  >
                    <X className="h-4 w-4" />
                    Hủy
                  </Link>
                  {!isChildSite && (
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-5 text-[13px] font-semibold text-white transition hover:bg-[#3568D9] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {saving ? "Đang thêm..." : "Thêm sản phẩm"}
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Product Info Column */}
            <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630] lg:col-span-4 lg:self-start">
              <div className="flex items-center gap-2 border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
                <Info className="h-4 w-4 text-[#4680FF]" />
                <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Thông tin sản phẩm</h2>
              </div>

              <div className="space-y-4 p-6 text-[13px]">
                <div>
                  <span className="block text-[12px] text-[#5B6B79] dark:text-[#8996A4]">Tên sản phẩm</span>
                  <span className="font-semibold text-[#1D2630] dark:text-white">{product?.name || "-"}</span>
                </div>

                <div>
                  <span className="block text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                    Tổng số sản phẩm đã thêm
                  </span>
                  <span className="mt-1 inline-block rounded-lg bg-[#E0F2FE] px-2.5 py-1 text-[12px] font-semibold text-[#0284C7] dark:bg-[#123348] dark:text-[#38BDF8]">
                    {product?.total_items ?? 0}
                  </span>
                </div>

                <div>
                  <span className="block text-[12px] text-[#5B6B79] dark:text-[#8996A4]">Tồn kho (chưa bán)</span>
                  <span className="mt-1 inline-block rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[12px] font-semibold text-[#15803D] dark:bg-[#123320] dark:text-[#4ADE80]">
                    {product?.available_stock ?? 0}
                  </span>
                </div>

                <div>
                  <span className="block text-[12px] text-[#5B6B79] dark:text-[#8996A4]">Đã bán</span>
                  <span className="mt-1 inline-block rounded-lg bg-[#E8F1FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB] dark:bg-[#1A2D4D] dark:text-[#60A5FA]">
                    {product?.sold_count ?? 0}
                  </span>
                </div>

                <hr className="border-[#E7EAEE] dark:border-[#303B47]" />

                <div>
                  <span className="mb-1 block text-[12px] text-[#5B6B79] dark:text-[#8996A4]">Giá sản phẩm</span>
                  {product?.sale_price !== null && (product?.sale_price ?? 0) > 0 ? (
                    <div>
                      <span className="text-[12px] text-[#8996A4] line-through">{formatVnd(product?.price)}</span>
                      <div className="font-bold text-[#DC2626] dark:text-[#F87171]">
                        {formatVnd(product?.sale_price)}
                      </div>
                    </div>
                  ) : (
                    <span className="font-bold text-[#1D2630] dark:text-white">{formatVnd(product?.price)}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(resultModal)}
        title="Thành công"
        onOk={() => {
          setResultModal(null)
          router.push("/admin/products")
        }}
        onCancel={() => {
          setResultModal(null)
          router.push("/admin/products")
        }}
        okText="Đóng"
        cancelButtonProps={{ style: { display: "none" } }}
      >
        <p className="mb-3 font-medium">{resultModal?.message}</p>
        {resultModal && resultModal.duplicates.length > 0 && (
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-[#D97706]">
              Các sản phẩm trùng lặp ({resultModal.duplicates.length}):
            </p>
            <pre className="max-h-[220px] overflow-auto rounded-lg bg-[#F8FAFC] p-3 font-mono text-[12px] text-[#1D2630]">
              {resultModal.duplicates.join("\n")}
            </pre>
          </div>
        )}
      </Modal>
    </AdminLayout>
  )
}
