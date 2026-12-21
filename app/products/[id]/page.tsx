"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Spin } from "antd"
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Hand,
  Headphones,
  Home,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Star,
  X,
  Zap,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { useI18n } from "@/components/providers/i18n-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { cn } from "@/lib/utils"

interface ProductCategoryItem {
  id: number
  name: string
  slug: string
  icon?: string | null
}

interface ProductItemRow {
  id: number
  category_id: number
  name: string
  image?: string | null
  description?: string | null
  content?: string | null
  product_type?: string
  is_featured?: boolean
  delivery_type: string
  price: number
  sale_price?: number | null
  stock: number
}

export default function ProductDetailPurchasePage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const initialProductId = Number(params?.id || 0)
  const messageApi = useNotify()
  const { formatPrice } = useCurrency()
  const { pick } = useI18n()

  const [loading, setLoading] = React.useState(true)
  const [categories, setCategories] = React.useState<ProductCategoryItem[]>([])
  const [products, setProducts] = React.useState<ProductItemRow[]>([])
  const [selectedId, setSelectedId] = React.useState<number>(initialProductId)

  const [quantity, setQuantity] = React.useState<number>(1)
  const [contactInfo, setContactInfo] = React.useState("")
  const [descExpanded, setDescExpanded] = React.useState(false)

  // Confirm modal & purchase result
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [agreePolicy, setAgreePolicy] = React.useState(true)
  const [buying, setBuying] = React.useState(false)
  const [purchaseResult, setPurchaseResult] = React.useState<{
    order_code: string
    delivered_data: string
  } | null>(null)

  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi

  React.useEffect(() => {
    if (initialProductId > 0) setSelectedId(initialProductId)
  }, [initialProductId])

  const loadData = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/products")
      const d = (await res.json()) as {
        categories?: ProductCategoryItem[]
        products?: ProductItemRow[]
      }
      const pList = d.products || []
      setCategories(d.categories || [])
      setProducts(pList)
      setSelectedId((curr) => {
        if (pList.some((x) => x.id === curr)) return curr
        return pList[0]?.id || 0
      })
    } catch {
      messageApiRef.current.error("Không thể tải thông tin sản phẩm.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  const categoryNameById = React.useMemo(() => {
    const map = new Map<number, string>()
    for (const c of categories) map.set(c.id, c.name)
    return map
  }, [categories])

  const selectedProduct = React.useMemo(
    () => products.find((p) => p.id === selectedId) || null,
    [products, selectedId]
  )

  React.useEffect(() => {
    if (selectedProduct?.name) {
      document.title = selectedProduct.name
    }
  }, [selectedProduct?.name])

  const currentCategory = React.useMemo(
    () => categories.find((c) => c.id === selectedProduct?.category_id) || null,
    [categories, selectedProduct]
  )

  const siblingProducts = React.useMemo(() => {
    if (!selectedProduct) return []
    return products.filter((p) => p.category_id === selectedProduct.category_id)
  }, [products, selectedProduct])

  const relatedProducts = React.useMemo(() => {
    if (!selectedProduct) return []
    const others = products.filter((p) => p.id !== selectedProduct.id)
    const sameCat = others.filter((p) => p.category_id === selectedProduct.category_id)
    const diffCat = others.filter((p) => p.category_id !== selectedProduct.category_id)
    return [...sameCat, ...diffCat].slice(0, 4)
  }, [products, selectedProduct])

  const isManual = selectedProduct?.delivery_type === "manual"
  const isOutOfStock = Boolean(selectedProduct && !isManual && selectedProduct.stock <= 0)
  const hasDiscount = Boolean(
    selectedProduct?.sale_price &&
      selectedProduct.sale_price > 0 &&
      selectedProduct.sale_price < selectedProduct.price
  )
  const unitPrice = selectedProduct
    ? hasDiscount
      ? selectedProduct.sale_price!
      : selectedProduct.price
    : 0
  const discountPct =
    selectedProduct && hasDiscount
      ? Math.max(1, Math.round(((selectedProduct.price - selectedProduct.sale_price!) / selectedProduct.price) * 100))
      : 0
  const maxQty = isManual ? 1000 : Math.max(1, selectedProduct?.stock || 1)
  const totalPrice = unitPrice * Math.max(1, quantity)

  function handleSelectProduct(prod: ProductItemRow) {
    setSelectedId(prod.id)
    setQuantity(1)
  }

  function openConfirm() {
    if (!selectedProduct) return
    if (isOutOfStock) {
      messageApi.warning("Sản phẩm này hiện đã hết hàng.")
      return
    }
    if (isManual && !contactInfo.trim()) {
      messageApi.warning("Vui lòng nhập thông tin liên hệ (Zalo/Telegram/SĐT) trước khi mua.")
      return
    }
    setAgreePolicy(true)
    setConfirmOpen(true)
  }

  async function handleConfirmPurchase() {
    if (!selectedProduct) return
    if (!agreePolicy) {
      messageApi.warning("Vui lòng đồng ý với chính sách bảo hành trước khi xác nhận.")
      return
    }
    setBuying(true)
    try {
      const res = await laravelApiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          productId: selectedProduct.id,
          quantity: Math.max(1, quantity),
          contactInfo: isManual ? contactInfo.trim() : undefined,
        }),
      })
      const d = (await res.json()) as {
        ok?: boolean
        message?: string
        order_code?: string
        delivered_data?: string
        error?: string
      }
      if (!res.ok) {
        messageApi.error(d.error || "Mua sản phẩm thất bại.")
        return
      }
      messageApi.success(d.message || "Mua sản phẩm thành công!")
      setConfirmOpen(false)
      setPurchaseResult({
        order_code: d.order_code || "",
        delivered_data: d.delivered_data || "",
      })
      void loadData()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setBuying(false)
    }
  }

  function copyText(text: string, label = "Đã sao chép!") {
    navigator.clipboard.writeText(text).then(
      () => messageApi.success(label),
      () => messageApi.warning("Không thể sao chép.")
    )
  }

  const mainImageUrl = getUploadThumbnailUrl(
    selectedProduct?.image || currentCategory?.icon || null,
    960,
    false
  )

  return (
    <AppLayout>
      {loading ? (
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spin size="large" />
        </div>
      ) : !selectedProduct ? (
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-2xs dark:border-white/10 dark:bg-[#14161b]">
          <Package className="mx-auto mb-3 size-10 text-slate-400" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Không tìm thấy sản phẩm
          </h2>
          <Link
            href="/products"
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-500 px-5 text-[13px] font-bold text-white hover:bg-rose-600"
          >
            <ArrowLeft className="size-4" />
            Quay lại cửa hàng
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Breadcrumb (1:1 ảnh mẫu) */}
          <nav className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-500 dark:text-slate-400">
            <Link href="/home" className="hover:text-slate-900 dark:hover:text-white">
              <Home className="size-3.5" />
            </Link>
            <ChevronRight className="size-3.5 opacity-60" />
            <Link href="/products" className="hover:text-slate-900 dark:hover:text-white">
              Sản phẩm
            </Link>
            {currentCategory && (
              <>
                <ChevronRight className="size-3.5 opacity-60" />
                <Link href="/products" className="hover:text-slate-900 dark:hover:text-white">
                  {currentCategory.name}
                </Link>
              </>
            )}
            <ChevronRight className="size-3.5 opacity-60" />
            <span className="font-semibold text-slate-900 dark:text-white">
              {selectedProduct.name}
            </span>
          </nav>

          {/* Main 2-Column Layout (Left 8 cols: Banner + Details | Right 4 cols: Sticky Purchase Panel) */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* LEFT COLUMN (8 cols) */}
            <div className="space-y-5 lg:col-span-8">
              {/* Banner Thumbnail Card */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 shadow-2xs dark:border-white/[0.08]">
                <div className="relative aspect-[16/9] w-full">
                  {mainImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mainImageUrl}
                      alt={selectedProduct.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-slate-600">
                      <Package className="size-16" />
                    </div>
                  )}

                  {hasDiscount && (
                    <div
                      style={{ width: 58, height: 58 }}
                      className="absolute right-4 bottom-4 flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg ring-2 ring-white/25"
                    >
                      <span className="text-[13px] leading-none font-extrabold">
                        -{discountPct}%
                      </span>
                      <span className="mt-0.5 text-[8.5px] leading-none font-bold tracking-wider uppercase opacity-90">
                        GIẢM
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Chi tiết gói + Lưu ý / Chính sách bảo hành Card */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                <div className="space-y-4 p-5 sm:p-6">
                  <div>
                    <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                      Chi tiết gói
                    </h2>
                    <div className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                      {selectedProduct.name}
                    </div>
                  </div>

                  {/* Description with collapsible Xem thêm */}
                  {selectedProduct.description ? (
                    <div className="relative">
                      <div
                        className={cn(
                          "prose prose-sm max-w-none text-[13.5px] leading-relaxed text-slate-700 dark:prose-invert dark:text-slate-300",
                          !descExpanded && "max-h-[320px] overflow-hidden"
                        )}
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(selectedProduct.description),
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setDescExpanded((v) => !v)}
                        className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-slate-600 transition hover:text-rose-500 dark:text-slate-300 dark:hover:text-rose-400"
                      >
                        {descExpanded ? (
                          <>
                            Thu gọn <ChevronUp className="size-4" />
                          </>
                        ) : (
                          <>
                            Xem thêm <ChevronDown className="size-4" />
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <p className="text-[13px] text-slate-400">Chưa có mô tả chi tiết cho gói này.</p>
                  )}

                  {/* Policy / Lưu ý Box */}
                  {selectedProduct.content && (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
                      <div className="mb-1.5 flex items-center gap-2 text-[13px] font-bold text-slate-800 dark:text-slate-100">
                        <ShieldCheck className="size-4 text-emerald-500" />
                        Chính sách bảo hành & Lưu ý
                      </div>
                      <div
                        className="prose prose-sm max-w-none text-[13px] text-slate-600 dark:prose-invert dark:text-slate-300"
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(selectedProduct.content),
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Review Row Footer (giống ảnh 2) */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-3.5 text-[12.5px] text-slate-500 sm:px-6 dark:border-white/[0.06] dark:text-slate-400">
                  <strong className="text-slate-800 dark:text-white">Đánh giá</strong>
                  <Star className="size-3.5 text-slate-400" />
                  <span>Chưa có đánh giá nào · Khách đã mua có thể đánh giá từ trang lịch sử đơn hàng.</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (4 cols — Sticky Purchase Panel giống ảnh 1 & 2) */}
            <div className="lg:sticky lg:top-20 lg:col-span-4">
              <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
                {/* Category + Title + Delivery */}
                <div>
                  {currentCategory && (
                    <div className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
                      {currentCategory.name}
                    </div>
                  )}
                  <h1 className="mt-0.5 text-[22px] leading-tight font-extrabold text-slate-900 dark:text-white">
                    {selectedProduct.name}
                  </h1>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                    {isManual ? (
                      <>
                        <Hand className="size-3.5" />
                        <span>Làm tay · Xử lý trong ngày</span>
                      </>
                    ) : (
                      <>
                        <Zap className="size-3.5 fill-current text-emerald-500" />
                        <span className="font-semibold text-emerald-500">
                          {pick("Instant Delivery", "Giao ngay")}
                        </span>
                        <span>
                          {pick(
                            `· In stock: ${selectedProduct.stock}`,
                            `· Kho còn ${selectedProduct.stock}`
                          )}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Price Line */}
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-[26px] font-extrabold text-rose-500">
                    {formatPrice(unitPrice)}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="font-mono text-[14px] text-slate-400 line-through dark:text-slate-500">
                        {formatPrice(selectedProduct.price)}
                      </span>
                      <span className="rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-[11.5px] font-bold text-rose-500">
                        -{discountPct}%
                      </span>
                    </>
                  )}
                </div>

                {/* Chọn gói (Radio Cards giống ảnh mẫu) */}
                {siblingProducts.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[12.5px] font-bold text-slate-700 dark:text-slate-200">
                      Chọn gói
                    </div>
                    <div className="space-y-2">
                      {siblingProducts.map((prod) => {
                        const active = prod.id === selectedProduct.id
                        const prodHasDiscount = Boolean(
                          prod.sale_price && prod.sale_price > 0 && prod.sale_price < prod.price
                        )
                        const prodPrice = prodHasDiscount ? prod.sale_price! : prod.price
                        const prodManual = prod.delivery_type === "manual"

                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => handleSelectProduct(prod)}
                            className={cn(
                              "flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition",
                              active
                                ? "border-rose-500/80 bg-rose-500/[0.06] dark:border-rose-500/70 dark:bg-rose-500/[0.08]"
                                : "border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={cn(
                                  "flex size-4 shrink-0 items-center justify-center rounded-full border",
                                  active
                                    ? "border-rose-500 bg-rose-500"
                                    : "border-slate-300 dark:border-white/25"
                                )}
                              >
                                {active && <span className="size-1.5 rounded-full bg-white" />}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-[13px] font-bold text-slate-900 dark:text-white">
                                  {prod.name}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                  {prodManual ? (
                                    <>
                                      <Hand className="size-3" />
                                      <span>Làm tay · Xử lý trong ngày</span>
                                    </>
                                  ) : (
                                    <>
                                      <Zap className="size-3 text-emerald-500" />
                                      <span>
                                        {pick(
                                          `Instant Delivery · Stock ${prod.stock}`,
                                          `Giao ngay · Kho ${prod.stock}`
                                        )}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 text-right font-mono">
                              <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                                {formatPrice(prodPrice)}
                              </div>
                              {prodHasDiscount && (
                                <div className="text-[11px] text-slate-400 line-through">
                                  {formatPrice(prod.price)}
                                </div>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Số lượng (left label, right stepper giống ảnh mẫu) */}
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
                  <div>
                    <div className="text-[13px] font-bold text-slate-800 dark:text-slate-100">
                      Số lượng
                    </div>
                    <div className="font-mono text-[11.5px] text-slate-400">
                      1 – {maxQty.toLocaleString("vi-VN")}
                    </div>
                  </div>
                  <div className="inline-flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#0e1015]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="flex h-9 w-9 items-center justify-center text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={quantity}
                      onChange={(e) => {
                        const n = Number(e.target.value.replace(/[^\d]/g, "") || 1)
                        setQuantity(Math.max(1, Math.min(maxQty, n)))
                      }}
                      style={{ width: 48 }}
                      className="h-9 bg-transparent text-center font-mono text-[13.5px] font-bold text-slate-900 focus:outline-none dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      className="flex h-9 w-9 items-center justify-center text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                </div>

                {/* Thông tin đơn làm tay */}
                {isManual && (
                  <div className="space-y-1.5 border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
                    <div className="text-[13px] font-bold text-slate-800 dark:text-slate-100">
                      Thông tin đơn làm tay
                    </div>
                    <label className="block text-[12px] text-slate-500 dark:text-slate-400">
                      Thông tin liên hệ
                    </label>
                    <input
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="Zalo / Telegram / SĐT..."
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-white"
                    />
                  </div>
                )}

                {/* Price Summary Box */}
                <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-[13px] dark:border-white/[0.07] dark:bg-white/[0.03]">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Tạm tính</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200/70 pt-2 dark:border-white/[0.07]">
                    <span className="font-bold text-slate-900 dark:text-white">Tổng cộng</span>
                    <span className="font-mono text-[17px] font-extrabold text-slate-900 dark:text-white">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Primary CTA Button (Coral/Rose giống ảnh mẫu) */}
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={openConfirm}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 text-[14px] font-bold text-white shadow-sm transition hover:from-rose-600 hover:to-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isOutOfStock ? "Hết hàng" : "Mua ngay"}
                </button>

                <Link
                  href="/tickets"
                  className="flex items-center justify-center gap-1.5 text-[12px] text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                  <Headphones className="size-3.5" />
                  Hỗ trợ qua phiếu yêu cầu
                </Link>
              </div>
            </div>
          </div>

          {/* Sản phẩm liên quan (4-col grid giống ảnh 2) */}
          {relatedProducts.length > 0 && (
            <div className="space-y-4 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[17px] font-extrabold text-slate-900 dark:text-white">
                    Sản phẩm liên quan
                  </h2>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                    Cùng chuyên mục, có thể bạn quan tâm.
                  </p>
                </div>
                <Link
                  href="/products"
                  className="inline-flex h-9 items-center rounded-xl bg-rose-500 px-4 text-[12.5px] font-bold text-white transition hover:bg-rose-600"
                >
                  Xem tất cả
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.map((p) => {
                  const imgUrl = getUploadThumbnailUrl(p.image, 520, false)
                  const pHasDiscount = Boolean(
                    p.sale_price && p.sale_price > 0 && p.sale_price < p.price
                  )
                  const pActivePrice = pHasDiscount ? p.sale_price! : p.price
                  const pDiscountPct = pHasDiscount
                    ? Math.max(1, Math.round(((p.price - p.sale_price!) / p.price) * 100))
                    : 0
                  const pIsAuto = p.delivery_type !== "manual"
                  const pCatName = categoryNameById.get(p.category_id) || "Sản phẩm"

                  return (
                    <div
                      key={p.id}
                      onClick={() => router.push(`/products/${p.id}`)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-rose-500/40 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#14161b]"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                        {imgUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imgUrl}
                            alt={p.name}
                            className="size-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-slate-600">
                            <Package className="size-10" />
                          </div>
                        )}

                        {pHasDiscount && (
                          <div
                            style={{ width: 46, height: 46 }}
                            className="absolute right-2.5 bottom-2.5 flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md ring-2 ring-white/25"
                          >
                            <span className="text-[11px] leading-none font-extrabold">
                              -{pDiscountPct}%
                            </span>
                            <span className="mt-0.5 text-[7.5px] leading-none font-bold tracking-wider uppercase opacity-90">
                              GIẢM
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                          {pIsAuto && (
                            <>
                              <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-500">
                                <Zap className="size-3 fill-current" />
                                Giao ngay
                              </span>
                              <span>·</span>
                            </>
                          )}
                          <span className="truncate">{pCatName}</span>
                        </div>
                        <h3 className="mt-1 line-clamp-2 text-[14.5px] leading-snug font-bold text-slate-900 transition group-hover:text-rose-500 dark:text-white dark:group-hover:text-rose-400">
                          {p.name}
                        </h3>
                        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-3">
                          <span className="font-mono text-[15px] font-extrabold text-rose-500">
                            {formatPrice(pActivePrice)}
                          </span>
                          {pHasDiscount && (
                            <span className="font-mono text-[12px] text-slate-400 line-through">
                              {formatPrice(p.price)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Compact 480px Confirm Order Modal */}
      {confirmOpen && selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={() => !buying && setConfirmOpen(false)}
        >
          <div
            style={{ maxWidth: 480 }}
            className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#15171c]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
              <h3 className="text-[15.5px] font-bold text-slate-900 dark:text-white">
                Xác nhận đơn hàng
              </h3>
              <button
                type="button"
                disabled={buying}
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="size-4.5" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-[13px]">
              <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-200">
                <div>
                  <strong>Sản phẩm:</strong> {selectedProduct.name}
                </div>
                <div>
                  <strong>Số lượng:</strong> {quantity}
                </div>
                {isManual && contactInfo.trim() && (
                  <div>
                    <strong>Thông tin liên hệ:</strong> {contactInfo.trim()}
                  </div>
                )}
                <div className="pt-1 text-rose-500">
                  <strong>Tổng thanh toán:</strong>{" "}
                  <span className="font-mono text-[16px] font-extrabold">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 select-none">
                <input
                  type="checkbox"
                  checked={agreePolicy}
                  onChange={(e) => setAgreePolicy(e.target.checked)}
                  className="size-4 rounded border-slate-300 accent-rose-500"
                />
                <span className="text-[13px] font-medium text-slate-700 dark:text-slate-200">
                  Tôi đồng ý với chính sách bảo hành
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={buying}
                  onClick={() => setConfirmOpen(false)}
                  className="inline-flex h-9 items-center rounded-xl border border-slate-200 px-4 text-[13px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={buying}
                  onClick={handleConfirmPurchase}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-500 px-5 text-[13px] font-bold text-white hover:bg-rose-600 disabled:opacity-60"
                >
                  {buying ? <Spin size="small" /> : <Check className="size-4" />}
                  Xác nhận mua
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Success + Delivered Data Modal */}
      {purchaseResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={() => setPurchaseResult(null)}
        >
          <div
            style={{ maxWidth: 480 }}
            className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#15171c]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.08]">
              <h3 className="text-[15px] font-bold text-emerald-600 dark:text-emerald-400">
                {pick(
                  `Purchase Successful #${purchaseResult.order_code}`,
                  `Mua thành công #${purchaseResult.order_code}`
                )}
              </h3>
              <button
                type="button"
                onClick={() => setPurchaseResult(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <div className="space-y-3 p-5 text-[13px]">
              <pre className="max-h-60 overflow-auto rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 font-mono text-[12px] whitespace-pre-wrap text-slate-800 dark:border-white/10 dark:bg-[#0d0f14] dark:text-emerald-300">
                {purchaseResult.delivered_data ||
                  "Đơn hàng đã được ghi nhận. Nhân viên sẽ liên hệ giao hàng cho bạn!"}
              </pre>
              <div className="flex items-center justify-end gap-2">
                {purchaseResult.delivered_data && (
                  <button
                    type="button"
                    onClick={() => copyText(purchaseResult.delivered_data, "Đã copy dữ liệu!")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-[13px] font-bold text-white hover:bg-blue-700"
                  >
                    <Copy className="size-3.5" />
                    Sao chép
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPurchaseResult(null)}
                  className="inline-flex h-9 items-center rounded-xl border border-slate-300 bg-slate-600 px-4 text-[13px] font-bold text-white hover:bg-slate-700 dark:border-white/15 dark:bg-white/10"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
