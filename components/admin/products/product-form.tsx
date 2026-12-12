"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Spin } from "antd"
import { AlertCircle, ArrowLeft, Code2, Eye, Save, Upload, X } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface CategoryOption {
  id: number
  name: string
}

interface ProductDetail {
  id: number
  product_category_id: number | null
  name: string
  slug: string
  sku: string
  image_url: string | null
  price: number
  sale_price: number | null
  order: number
  delivery_type: "auto" | "manual"
  product_type: "normal" | "tut"
  description: string
  content: string
  tut_content: string
  is_active: boolean
  is_featured: boolean
}

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] font-medium text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 disabled:bg-[#F3F5F7] disabled:text-[#5B6B79] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white dark:disabled:bg-[#1B232D]"
const TEXTAREA =
  "w-full rounded-xl border border-[#DBE0E5] bg-white p-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 disabled:bg-[#F3F5F7] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white dark:disabled:bg-[#1B232D]"
const LABEL = "mb-1.5 block text-[13px] font-semibold text-[#1D2630] dark:text-white"
const HINT = "mt-1 block text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]"

function formatPriceInput(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return ""
  const digits = String(Math.round(Number(value) || 0)).replace(/[^\d]/g, "")
  if (!digits) return ""
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

function formatLiveDigits(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "")
  return digits ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : ""
}

function unformatPrice(value: string): string {
  return value.replace(/[^\d]/g, "")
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

function HtmlEditorField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  disabled,
  rows = 8,
}: {
  label: string
  value: string
  onChange: (val: string) => void
  placeholder: string
  hint: string
  disabled?: boolean
  rows?: number
}) {
  const [preview, setPreview] = React.useState(false)

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[13px] font-semibold text-[#1D2630] dark:text-white">{label}</label>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DBE0E5] px-2.5 py-1 text-[11.5px] font-semibold text-[#5B6B79] hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:text-[#8996A4]"
        >
          {preview ? (
            <>
              <Code2 className="h-3.5 w-3.5" />
              Source code
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Xem trước HTML
            </>
          )}
        </button>
      </div>
      {preview ? (
        <div
          className="min-h-[160px] rounded-xl border border-[#DBE0E5] bg-[#F8F9FA] p-3.5 text-[13px] text-[#1D2630] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
          dangerouslySetInnerHTML={{
            __html: value.trim() || `<span class="text-[#8996A4]">Chưa có nội dung</span>`,
          }}
        />
      ) : (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`${TEXTAREA} font-mono`}
        />
      )}
      <span className={HINT}>{hint}</span>
    </div>
  )
}

export function AdminProductForm({
  mode,
  productId,
}: {
  mode: "create" | "edit"
  productId?: number
}) {
  const router = useRouter()
  const messageApi = useNotify()

  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [categories, setCategories] = React.useState<CategoryOption[]>([])
  const [isChildSite, setIsChildSite] = React.useState(false)

  const [categoryId, setCategoryId] = React.useState("")
  const [name, setName] = React.useState("")
  const [slug, setSlug] = React.useState("")
  const [sku, setSku] = React.useState("")
  const [price, setPrice] = React.useState("")
  const [salePrice, setSalePrice] = React.useState("")
  const [order, setOrder] = React.useState("0")
  const [description, setDescription] = React.useState("")
  const [content, setContent] = React.useState("")
  const [deliveryType, setDeliveryType] = React.useState<"auto" | "manual">("manual")
  const [productType, setProductType] = React.useState<"normal" | "tut">("normal")
  const [tutContent, setTutContent] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [isFeatured, setIsFeatured] = React.useState(false)

  const [existingImageUrl, setExistingImageUrl] = React.useState<string | null>(null)
  const [imageFile, setImageFile] = React.useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(imageFile)
    setImagePreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  React.useEffect(() => {
    let active = true
    setLoading(true)

    const endpoint = mode === "edit" && productId ? `/admin/products/${productId}` : "/admin/products/meta"
    laravelApiFetch(endpoint)
      .then(async (res) => {
        const data = await parse<{
          categories?: CategoryOption[]
          is_child_site?: boolean
          product?: ProductDetail
        }>(res, "Không thể tải thông tin sản phẩm.")
        if (!active) return
        setCategories(data.categories || [])
        setIsChildSite(Boolean(data.is_child_site))

        if (mode === "edit" && data.product) {
          const p = data.product
          setCategoryId(p.product_category_id ? String(p.product_category_id) : "")
          setName(p.name || "")
          setSlug(p.slug || "")
          setSku(p.sku || "")
          setPrice(formatPriceInput(p.price))
          setSalePrice(p.sale_price !== null ? formatPriceInput(p.sale_price) : "")
          setOrder(String(p.order ?? 0))
          setDescription(p.description || "")
          setContent(p.content || "")
          setDeliveryType(p.delivery_type === "auto" ? "auto" : "manual")
          setProductType(p.product_type === "tut" ? "tut" : "normal")
          setTutContent(p.tut_content || "")
          setIsActive(Boolean(p.is_active))
          setIsFeatured(Boolean(p.is_featured))
          setExistingImageUrl(p.image_url)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
        }
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [messageApi, mode, productId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const rawPrice = unformatPrice(price)
    const rawSalePrice = unformatPrice(salePrice)

    if (!categoryId) {
      messageApi.warning("Vui lòng chọn danh mục")
      return
    }
    if (!name.trim()) {
      messageApi.warning("Vui lòng nhập tên sản phẩm")
      return
    }
    if (!rawPrice) {
      messageApi.warning("Vui lòng nhập giá sản phẩm")
      return
    }
    if (rawSalePrice && Number(rawSalePrice) >= Number(rawPrice)) {
      messageApi.warning("Giá khuyến mãi phải nhỏ hơn giá gốc.")
      return
    }

    const fd = new FormData()
    fd.append("product_category_id", categoryId)
    fd.append("name", name.trim())
    if (slug.trim()) fd.append("slug", slug.trim())
    if (sku.trim()) fd.append("sku", sku.trim())
    fd.append("price", rawPrice)
    if (rawSalePrice) fd.append("sale_price", rawSalePrice)
    fd.append("order", order.trim() || "0")
    fd.append("description", description)
    fd.append("content", content)
    fd.append("delivery_type", productType === "tut" ? "manual" : deliveryType)
    fd.append("product_type", productType)
    if (productType === "tut" && tutContent.trim()) {
      fd.append("tut_content", tutContent)
    }
    fd.append("is_active", isActive ? "1" : "0")
    fd.append("is_featured", isFeatured ? "1" : "0")
    if (imageFile) {
      fd.append("image", imageFile)
    }

    setSaving(true)
    try {
      const endpoint = mode === "edit" && productId ? `/admin/products/${productId}` : "/admin/products"
      const res = await laravelApiFetch(endpoint, {
        method: "POST",
        body: fd,
      })
      const data = await parse<{ message?: string }>(
        res,
        mode === "edit" ? "Không thể cập nhật sản phẩm." : "Không thể thêm sản phẩm."
      )
      messageApi.success(
        data.message || (mode === "edit" ? "Cập nhật sản phẩm thành công!" : "Thêm sản phẩm thành công!")
      )
      router.push("/admin/products")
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
              {mode === "edit" ? "Sửa sản phẩm" : "Thêm sản phẩm"}
            </h1>
            <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
              {mode === "edit" ? "Chỉnh sửa thông tin sản phẩm" : "Thêm sản phẩm mới"}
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

        {mode === "edit" && isChildSite && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#F3D29C] bg-[#FFF8EB] px-4 py-3 text-[13px] text-[#946200] dark:border-[#6B4E1B] dark:bg-[#2B2212] dark:text-[#F7C873]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>Lưu ý:</strong> Bạn đang ở giao diện site con. Thông tin sản phẩm được đồng bộ từ site mẹ; site
              con không có quyền chỉnh sửa sản phẩm thủ công.
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-[#E7EAEE] bg-white p-6 shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center">
              <Spin size="large" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {productType !== "tut" || mode === "edit" ? (
                  <div>
                    <label className={LABEL}>
                      Danh mục sản phẩm <span className="text-[#DC2626]">*</span>
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      disabled={isChildSite}
                      required
                      className={`${FIELD} font-semibold`}
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className={LABEL}>
                      Danh mục sản phẩm <span className="text-[#DC2626]">*</span>
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      required
                      className={`${FIELD} font-semibold`}
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className={LABEL}>
                    Tên sản phẩm <span className="text-[#DC2630]">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: iPhone 15 Pro Max"
                    disabled={isChildSite}
                    required
                    className={FIELD}
                  />
                </div>

                <div>
                  <label className={LABEL}>Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="Tự động tạo từ tên nếu để trống"
                    disabled={isChildSite}
                    className={FIELD}
                  />
                  <span className={HINT}>Slug sẽ được tạo tự động từ tên nếu để trống</span>
                </div>

                <div>
                  <label className={LABEL}>SKU</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Ví dụ: IPHONE15PM-256GB"
                    disabled={isChildSite}
                    className={FIELD}
                  />
                  <span className={HINT}>Mã SKU duy nhất cho sản phẩm</span>
                </div>

                <div>
                  <label className={LABEL}>
                    Giá sản phẩm (₫) <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={price}
                    onChange={(e) => setPrice(formatLiveDigits(e.target.value))}
                    placeholder="0"
                    disabled={isChildSite}
                    required
                    className={FIELD}
                  />
                  <span className={HINT}>Ví dụ: 10.000</span>
                </div>

                <div>
                  <label className={LABEL}>Giá khuyến mãi (₫)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={salePrice}
                    onChange={(e) => setSalePrice(formatLiveDigits(e.target.value))}
                    placeholder="0"
                    disabled={isChildSite}
                    className={FIELD}
                  />
                  <span className={HINT}>Để trống nếu không có khuyến mãi. Ví dụ: 9.000</span>
                </div>

                <div>
                  <label className={LABEL}>Thứ tự hiển thị</label>
                  <input
                    type="number"
                    min={0}
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    placeholder="0"
                    disabled={isChildSite}
                    className={FIELD}
                  />
                  <span className={HINT}>Thứ tự hiển thị (số nhỏ hơn sẽ hiển thị trước)</span>
                </div>
              </div>

              {/* Image */}
              <div>
                <label className={LABEL}>Hình ảnh sản phẩm</label>
                {existingImageUrl && !imagePreviewUrl && (
                  <div className="mb-3">
                    <img
                      src={existingImageUrl}
                      alt={name || "Hình ảnh sản phẩm"}
                      className="max-h-[200px] max-w-[200px] rounded-xl border border-[#DBE0E5] object-cover p-1 dark:border-[#3E4853]"
                    />
                    <p className="mt-1 text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">Hình ảnh hiện tại</p>
                  </div>
                )}

                {!isChildSite && (
                  <>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-[13px] text-[#5B6B79] transition hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920] dark:text-[#8996A4]">
                      <Upload className="h-4 w-4 shrink-0" />
                      <span className="truncate">{imageFile ? imageFile.name : "Chọn hình ảnh sản phẩm..."}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                    <span className={HINT}>
                      Hỗ trợ: jpeg, png, jpg, gif, svg, webp (tối đa 2MB).
                      {mode === "edit" ? " Để trống nếu không muốn thay đổi." : ""}
                    </span>
                  </>
                )}

                {imagePreviewUrl && (
                  <div className="mt-3">
                    <img
                      src={imagePreviewUrl}
                      alt="Preview"
                      className="max-h-[200px] max-w-[200px] rounded-xl border border-[#DBE0E5] object-cover p-1 dark:border-[#3E4853]"
                    />
                    {mode === "edit" && (
                      <p className="mt-1 text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">Hình ảnh mới</p>
                    )}
                  </div>
                )}
              </div>

              {/* Description & Warranty */}
              <HtmlEditorField
                label="Thông tin của sản phẩm"
                value={description}
                onChange={setDescription}
                placeholder="Nhập thông tin của sản phẩm..."
                hint='Hỗ trợ định dạng HTML - Nhấn nút "Source code" để chỉnh sửa HTML trực tiếp'
                disabled={isChildSite}
                rows={8}
              />

              <HtmlEditorField
                label="Chính sách bảo hành"
                value={content}
                onChange={setContent}
                placeholder="Nhập chính sách bảo hành..."
                hint='Hỗ trợ định dạng HTML - Nhấn nút "Source code" để chỉnh sửa HTML trực tiếp'
                disabled={isChildSite}
                rows={8}
              />

              {/* Delivery Type & Product Type */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={LABEL}>
                    Loại giao hàng <span className="text-[#DC2626]">*</span>
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={productType === "tut" ? false : deliveryType === "auto"}
                      disabled={isChildSite || productType === "tut"}
                      onChange={(e) => setDeliveryType(e.target.checked ? "auto" : "manual")}
                      className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4680FF]"
                    />
                    <span className="text-[13px] font-semibold text-[#1D2630] dark:text-white">
                      Tự động add sản phẩm (không cần nhập thông tin)
                    </span>
                  </label>
                  <span className={HINT}>
                    Tắt: Cần admin liên hệ (nhập thông tin liên lạc). Bật: Tự động add sản phẩm.
                  </span>
                </div>

                <div>
                  <label className={LABEL}>Kiểu sản phẩm</label>
                  <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-[#DBE0E5] dark:border-[#3E4853]">
                    <button
                      type="button"
                      disabled={isChildSite}
                      onClick={() => setProductType("normal")}
                      className={`px-3 py-2 text-[13px] font-semibold transition ${
                        productType === "normal"
                          ? "bg-[#4680FF] text-white"
                          : "bg-white text-[#5B6B79] hover:bg-[#F8F9FA] dark:bg-[#131920] dark:text-[#8996A4]"
                      }`}
                    >
                      Sản phẩm thường
                    </button>
                    <button
                      type="button"
                      disabled={isChildSite}
                      onClick={() => setProductType("tut")}
                      className={`border-l border-[#DBE0E5] px-3 py-2 text-[13px] font-semibold transition dark:border-[#3E4853] ${
                        productType === "tut"
                          ? "bg-[#4680FF] text-white"
                          : "bg-white text-[#5B6B79] hover:bg-[#F8F9FA] dark:bg-[#131920] dark:text-[#8996A4]"
                      }`}
                    >
                      Bán TUT / hướng dẫn
                    </button>
                  </div>
                  <span className={HINT}>
                    Chọn <strong>Bán TUT / hướng dẫn</strong> cho các sản phẩm kiểu &quot;tut rip fb&quot;, &quot;tip
                    change fb&quot;… Nội dung TUT chỉ hiện cho khách sau khi mua.
                  </span>
                </div>
              </div>

              {productType === "tut" && (
                <HtmlEditorField
                  label="Nội dung TUT / hướng dẫn"
                  value={tutContent}
                  onChange={setTutContent}
                  placeholder="Nhập nội dung TUT..."
                  hint="Khách mua đơn TUT có thể copy nội dung này trong lịch sử đơn hàng."
                  disabled={isChildSite}
                  rows={7}
                />
              )}

              {/* Active & Featured */}
              <div className="space-y-2.5 pt-1">
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isActive}
                    disabled={isChildSite}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4680FF]"
                  />
                  <span className="text-[13px] font-semibold text-[#1D2630] dark:text-white">
                    Kích hoạt sản phẩm
                  </span>
                </label>

                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    disabled={isChildSite}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4680FF]"
                  />
                  <span className="text-[13px] font-semibold text-[#1D2630] dark:text-white">
                    Sản phẩm nổi bật
                  </span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-[#E7EAEE] pt-5 dark:border-[#303B47]">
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
                    {saving ? "Đang lưu..." : mode === "edit" ? "Cập nhật" : "Lưu"}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
