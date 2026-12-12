"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Spin, Switch } from "antd"
import {
  Flame,
  Folder,
  Hand,
  History,
  Layers,
  Package,
  Search,
  SearchX,
  X,
  Zap,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { useNotify } from "@/components/providers/antd-provider"
import { useCurrency } from "@/components/providers/currency-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { getUploadThumbnailUrl } from "@/lib/image-optimization"
import { cn } from "@/lib/utils"

interface ProductCategoryItem {
  id: number
  name: string
  slug: string
  icon?: string | null
  description?: string | null
}

interface ProductItemRow {
  id: number
  category_id: number
  name: string
  image?: string | null
  description?: string | null
  is_featured?: boolean
  delivery_type: string
  price: number
  sale_price?: number | null
  stock: number
}

interface ProductOrderRow {
  id: number
  order_code: string
  product_name: string
  quantity: number
  total_price: number
  delivered_data: string
  created_at: string
}

type SortKey = "popular" | "price_asc" | "price_desc" | "newest"

export default function ProductsPage() {
  const router = useRouter()
  const messageApi = useNotify()
  const { formatPrice } = useCurrency()

  const [loading, setLoading] = React.useState(true)
  const [categories, setCategories] = React.useState<ProductCategoryItem[]>([])
  const [products, setProducts] = React.useState<ProductItemRow[]>([])
  const [orders, setOrders] = React.useState<ProductOrderRow[]>([])

  // Filter states (1:1 ảnh mẫu)
  const [keyword, setKeyword] = React.useState("")
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<number>(0)
  const [deliveryFilter, setDeliveryFilter] = React.useState<"" | "auto" | "manual">("")
  const [onlyFeatured, setOnlyFeatured] = React.useState(false)
  const [onlySale, setOnlySale] = React.useState(false)
  const [minPrice, setMinPrice] = React.useState("")
  const [maxPrice, setMaxPrice] = React.useState("")
  const [sortBy, setSortBy] = React.useState<SortKey>("popular")

  // Buy modal
  const [buyProduct, setBuyProduct] = React.useState<ProductItemRow | null>(null)
  const [buyQty, setBuyQty] = React.useState<number>(1)
  const [buying, setBuying] = React.useState(false)

  // Delivered data viewer modal
  const [viewOrder, setViewOrder] = React.useState<ProductOrderRow | null>(null)

  const messageApiRef = React.useRef(messageApi)
  messageApiRef.current = messageApi

  const loadData = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await laravelApiFetch("/products")
      const d = (await res.json()) as {
        categories?: ProductCategoryItem[]
        products?: ProductItemRow[]
        orders?: ProductOrderRow[]
        error?: string
      }
      if (d.error) {
        messageApiRef.current.error(d.error)
      } else {
        setCategories(d.categories || [])
        setProducts(d.products || [])
        setOrders(d.orders || [])
      }
    } catch {
      messageApiRef.current.error("Không thể tải danh sách sản phẩm.")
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

  const filteredProducts = React.useMemo(() => {
    const q = keyword.trim().toLowerCase()
    const minP = minPrice.trim() !== "" ? Number(minPrice.replace(/[^\d]/g, "")) : null
    const maxP = maxPrice.trim() !== "" ? Number(maxPrice.replace(/[^\d]/g, "")) : null

    const list = products.filter((p) => {
      const effectivePrice = p.sale_price && p.sale_price > 0 ? p.sale_price : p.price
      if (selectedCategoryId > 0 && p.category_id !== selectedCategoryId) return false
      if (deliveryFilter && p.delivery_type !== deliveryFilter) return false
      if (onlyFeatured && !p.is_featured) return false
      if (onlySale && !(p.sale_price && p.sale_price > 0 && p.sale_price < p.price)) return false
      if (minP !== null && !Number.isNaN(minP) && effectivePrice < minP) return false
      if (maxP !== null && !Number.isNaN(maxP) && effectivePrice > maxP) return false
      if (q) {
        const catName = (categoryNameById.get(p.category_id) || "").toLowerCase()
        if (
          !p.name.toLowerCase().includes(q) &&
          !(p.description || "").toLowerCase().includes(q) &&
          !catName.includes(q)
        ) {
          return false
        }
      }
      return true
    })

    const sorted = [...list]
    if (sortBy === "price_asc") {
      sorted.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price))
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price))
    } else if (sortBy === "newest") {
      sorted.sort((a, b) => b.id - a.id)
    } else {
      sorted.sort((a, b) => Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)))
    }
    return sorted
  }, [
    products,
    keyword,
    selectedCategoryId,
    deliveryFilter,
    onlyFeatured,
    onlySale,
    minPrice,
    maxPrice,
    sortBy,
    categoryNameById,
  ])

  const activePricePreset = React.useMemo(() => {
    if (minPrice === "" && maxPrice === "100000") return "under100"
    if (minPrice === "100000" && maxPrice === "500000") return "100to500"
    if (minPrice === "500000" && maxPrice === "") return "over500"
    return ""
  }, [minPrice, maxPrice])

  const activeChips = React.useMemo(() => {
    const chips: { id: string; label: string; clear: () => void }[] = []
    if (keyword.trim()) {
      chips.push({
        id: "keyword",
        label: `Từ khóa: ${keyword.trim()}`,
        clear: () => setKeyword(""),
      })
    }
    if (selectedCategoryId > 0) {
      chips.push({
        id: "cat",
        label: categoryNameById.get(selectedCategoryId) || "Chuyên mục",
        clear: () => setSelectedCategoryId(0),
      })
    }
    if (deliveryFilter === "auto") {
      chips.push({ id: "delivery", label: "Giao ngay", clear: () => setDeliveryFilter("") })
    } else if (deliveryFilter === "manual") {
      chips.push({ id: "delivery", label: "Làm tay", clear: () => setDeliveryFilter("") })
    }
    if (onlyFeatured) {
      chips.push({ id: "featured", label: "Nổi bật", clear: () => setOnlyFeatured(false) })
    }
    if (onlySale) {
      chips.push({ id: "sale", label: "Đang giảm giá", clear: () => setOnlySale(false) })
    }
    if (minPrice.trim() && maxPrice.trim()) {
      chips.push({
        id: "price",
        label: `${formatPrice(Number(minPrice))} – ${formatPrice(Number(maxPrice))}`,
        clear: () => {
          setMinPrice("")
          setMaxPrice("")
        },
      })
    } else if (minPrice.trim()) {
      chips.push({
        id: "minPrice",
        label: `Từ ${formatPrice(Number(minPrice))}`,
        clear: () => setMinPrice(""),
      })
    } else if (maxPrice.trim()) {
      chips.push({
        id: "maxPrice",
        label: `Đến ${formatPrice(Number(maxPrice))}`,
        clear: () => setMaxPrice(""),
      })
    }
    return chips
  }, [
    keyword,
    selectedCategoryId,
    deliveryFilter,
    onlyFeatured,
    onlySale,
    minPrice,
    maxPrice,
    categoryNameById,
    formatPrice,
  ])

  function resetAllFilters() {
    setKeyword("")
    setSelectedCategoryId(0)
    setDeliveryFilter("")
    setOnlyFeatured(false)
    setOnlySale(false)
    setMinPrice("")
    setMaxPrice("")
    setSortBy("popular")
  }

  function copyText(text: string, label = "Đã sao chép!") {
    navigator.clipboard.writeText(text).then(
      () => messageApi.success(label),
      () => messageApi.warning("Không thể sao chép.")
    )
  }

  async function handleConfirmBuy(e: React.FormEvent) {
    e.preventDefault()
    if (!buyProduct) return
    const qty = Math.max(1, Number(buyQty || 1))
    setBuying(true)
    try {
      const res = await laravelApiFetch("/products", {
        method: "POST",
        body: JSON.stringify({ productId: buyProduct.id, quantity: qty }),
      })
      const d = (await res.json()) as {
        ok?: boolean
        message?: string
        order_code?: string
        error?: string
      }
      if (!res.ok) {
        messageApi.error(d.error || "Mua sản phẩm thất bại.")
        return
      }
      messageApi.success(d.message || `Mua thành công đơn #${d.order_code || ""}!`)
      setBuyProduct(null)
      setBuyQty(1)
      void loadData()
    } catch {
      messageApi.error("Không thể kết nối máy chủ.")
    } finally {
      setBuying(false)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-4">
        {/* Title + Count badge + Link lịch sử mua hàng */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h1 className="text-[20px] font-extrabold tracking-tight text-slate-900 dark:text-white">
              Tất cả sản phẩm
            </h1>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-rose-500/15 px-2 py-0.5 font-mono text-[12px] font-bold text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
              {filteredProducts.length}
            </span>
          </div>
          <Link
            href="/products/orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-4 text-[13px] font-bold text-white shadow-xs transition hover:from-rose-600 hover:to-red-600"
          >
            <History className="size-3.5" />
            Lịch sử mua hàng
          </Link>
        </div>

        {/* 2-Row Filter Bar Card (1:1 ảnh mẫu) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
          {/* Row 1: Search + Category + Delivery Pills + Sale Switch */}
          <div className="flex flex-wrap items-center gap-2.5 p-3.5">
            {/* Search */}
            <div style={{ flex: "2 1 240px", minWidth: 0 }}>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm trong kết quả: Netflix, Canva..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none dark:border-white/10 dark:bg-[#0e1015] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Category */}
            <div style={{ flex: "1 1 180px", minWidth: 0 }}>
              <SearchableSelect
                size="sm"
                value={selectedCategoryId}
                onChange={(v) => setSelectedCategoryId(v)}
                searchPlaceholder="Tìm chuyên mục..."
                options={[
                  {
                    value: 0,
                    label: "Tất cả chuyên mục",
                    renderTrigger: (
                      <div className="flex items-center gap-2">
                        <Layers className="size-4 shrink-0 text-slate-400" />
                        <span className="truncate font-medium">Tất cả chuyên mục</span>
                      </div>
                    ),
                    renderOption: (
                      <div className="flex items-center gap-2.5">
                        <Layers className="size-4 shrink-0 text-slate-400" />
                        <span className="font-semibold">Tất cả chuyên mục</span>
                      </div>
                    ),
                  },
                  ...categories.map((c) => {
                    const iconUrl = getUploadThumbnailUrl(c.icon, 24, false)
                    const iconNode = iconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={iconUrl}
                        alt={c.name}
                        className="size-5 shrink-0 rounded object-contain"
                      />
                    ) : (
                      <Folder className="size-4 shrink-0 text-slate-400" />
                    )
                    return {
                      value: c.id,
                      label: c.name,
                      renderTrigger: (
                        <div className="flex items-center gap-2">
                          {iconNode}
                          <span className="truncate font-medium">{c.name}</span>
                        </div>
                      ),
                      renderOption: (
                        <div className="flex items-center gap-2.5">
                          {iconNode}
                          <span className="font-semibold">{c.name}</span>
                        </div>
                      ),
                    }
                  }),
                ]}
              />
            </div>

            {/* Delivery & Featured pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDeliveryFilter((prev) => (prev === "auto" ? "" : "auto"))}
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-[13px] font-semibold transition",
                  deliveryFilter === "auto"
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-white/20"
                )}
              >
                <Zap className="size-3.5" />
                Giao ngay
              </button>

              <button
                type="button"
                onClick={() => setDeliveryFilter((prev) => (prev === "manual" ? "" : "manual"))}
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-[13px] font-semibold transition",
                  deliveryFilter === "manual"
                    ? "border-rose-500/60 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-white/20"
                )}
              >
                <Hand className="size-3.5" />
                Làm tay
              </button>

              <button
                type="button"
                onClick={() => setOnlyFeatured((prev) => !prev)}
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-[13px] font-semibold transition",
                  onlyFeatured
                    ? "border-amber-500/60 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-white/20"
                )}
              >
                <Flame className="size-3.5" />
                Nổi bật
              </button>
            </div>

            {/* Sale Switch */}
            <label className="ml-auto inline-flex h-10 cursor-pointer items-center gap-2 select-none">
              <Switch
                size="small"
                checked={onlySale}
                onChange={setOnlySale}
                style={{ backgroundColor: onlySale ? "#f43f5e" : undefined }}
              />
              <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                Đang giảm giá
              </span>
            </label>
          </div>

          {/* Row 2: Khoảng giá + Presets + Sắp xếp */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-3.5 py-3 dark:border-white/[0.06]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                Khoảng giá
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value.replace(/[^\d]/g, ""))}
                placeholder="Giá từ"
                style={{ width: 112 }}
                className={cn(
                  "h-9 rounded-lg border bg-white px-3 font-mono text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none dark:bg-[#0e1015] dark:text-white",
                  minPrice
                    ? "border-rose-500"
                    : "border-slate-200 focus:border-rose-500 dark:border-white/10"
                )}
              />
              <span className="text-slate-400">–</span>
              <input
                type="text"
                inputMode="numeric"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d]/g, ""))}
                placeholder="Giá đến"
                style={{ width: 112 }}
                className={cn(
                  "h-9 rounded-lg border bg-white px-3 font-mono text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none dark:bg-[#0e1015] dark:text-white",
                  maxPrice
                    ? "border-rose-500"
                    : "border-slate-200 focus:border-rose-500 dark:border-white/10"
                )}
              />

              {[
                { key: "under100", label: "Dưới 100k", min: "", max: "100000" },
                { key: "100to500", label: "100k – 500k", min: "100000", max: "500000" },
                { key: "over500", label: "Trên 500k", min: "500000", max: "" },
              ].map((preset) => {
                const active = activePricePreset === preset.key
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => {
                      if (active) {
                        setMinPrice("")
                        setMaxPrice("")
                      } else {
                        setMinPrice(preset.min)
                        setMaxPrice(preset.max)
                      }
                    }}
                    className={cn(
                      "inline-flex h-9 items-center rounded-full border px-3.5 text-[12.5px] font-semibold transition",
                      active
                        ? "border-rose-500/60 bg-rose-500/15 text-rose-500"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                    )}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[12.5px] text-slate-500 dark:text-slate-400">Sắp xếp:</span>
              <div style={{ width: 170 }}>
                <SearchableSelect
                  size="sm"
                  value={sortBy}
                  onChange={(v) => setSortBy(v as SortKey)}
                  options={[
                    { value: "popular", label: "Phổ biến" },
                    { value: "newest", label: "Mới nhất" },
                    { value: "price_asc", label: "Giá thấp → cao" },
                    { value: "price_desc", label: "Giá cao → thấp" },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Chips Row (1:1 ảnh 2) */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <span
                key={chip.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-3 py-1 text-[12px] font-semibold text-rose-500"
              >
                {chip.label}
                <button
                  type="button"
                  onClick={chip.clear}
                  className="rounded-full p-0.5 hover:bg-rose-500/20"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-2 text-[12.5px] font-semibold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Xoá tất cả
            </button>
          </div>
        )}

        {/* Product Grid or Empty State */}
        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <Spin size="large" />
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Empty State giống hệt ảnh 2 */
          <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-2xs dark:border-white/[0.08] dark:bg-[#14161b]">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-white/[0.04]">
              <SearchX className="size-8 text-rose-500/80" />
            </div>
            <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
              Không có sản phẩm khớp bộ lọc
            </h3>
            <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
              {activeChips.length > 0
                ? "Thử bỏ bớt một điều kiện bên dưới."
                : "Hiện chưa có sản phẩm nào được đăng bán."}
            </p>

            {activeChips.length > 0 && (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {activeChips.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={chip.clear}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[12.5px] font-semibold text-slate-700 transition hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                    >
                      Bỏ {chip.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-5 text-[13px] font-bold text-white shadow-xs transition hover:from-rose-600 hover:to-red-600"
                >
                  Đặt lại bộ lọc
                </button>
              </>
            )}
          </div>
        ) : (
          /* 4-Column Modern Product Grid (1:1 ảnh 1) */
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((p) => {
              const imgUrl = getUploadThumbnailUrl(p.image, 560, false)
              const hasDiscount = Boolean(p.sale_price && p.sale_price > 0 && p.sale_price < p.price)
              const activePrice = hasDiscount ? p.sale_price! : p.price
              const discountPct = hasDiscount
                ? Math.max(1, Math.round(((p.price - p.sale_price!) / p.price) * 100))
                : 0
              const isAuto = p.delivery_type !== "manual"
              const isOutOfStock = isAuto && p.stock <= 0
              const catName = categoryNameById.get(p.category_id) || "Sản phẩm"

              return (
                <div
                  key={p.id}
                  onClick={() => {
                    router.push(`/products/${p.id}`)
                  }}
                  className={cn(
                    "group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-rose-500/40 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#14161b]",
                    isOutOfStock && "opacity-75"
                  )}
                >
                  {/* 16:9 Banner Thumbnail + Circular Red Discount Badge */}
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
                        <Package className="size-11" />
                      </div>
                    )}

                    {/* Circular Red Discount Badge (chỉ hiện khi có giá sale < giá gốc) */}
                    {hasDiscount && (
                      <div
                        style={{ width: 46, height: 46 }}
                        className="absolute right-2.5 bottom-2.5 flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md ring-2 ring-white/25"
                      >
                        <span className="text-[11px] leading-none font-extrabold">
                          -{discountPct}%
                        </span>
                        <span className="mt-0.5 text-[7.5px] leading-none font-bold tracking-wider uppercase opacity-90">
                          GIẢM
                        </span>
                      </div>
                    )}

                    {isOutOfStock && (
                      <span className="absolute top-2.5 left-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-bold text-rose-400">
                        Hết hàng
                      </span>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col p-4">
                    {/* Meta line: ⚡ Giao ngay · Category */}
                    <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                      {isAuto ? (
                        <>
                          <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-500">
                            <Zap className="size-3 fill-current" />
                            Giao ngay
                          </span>
                          <span>·</span>
                        </>
                      ) : null}
                      <span className="truncate">{catName}</span>
                    </div>

                    {/* Title */}
                    <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug font-bold text-slate-900 transition group-hover:text-rose-500 dark:text-white dark:group-hover:text-rose-400">
                      {p.name}
                    </h3>

                    {/* Price Row (bottom) */}
                    <div className="mt-auto flex flex-wrap items-baseline justify-between gap-2 pt-3.5">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-mono text-[15.5px] font-extrabold text-rose-500">
                          {formatPrice(activePrice)}
                        </span>
                        {hasDiscount && (
                          <span className="font-mono text-[12px] text-slate-400 line-through dark:text-slate-500">
                            {formatPrice(p.price)}
                          </span>
                        )}
                      </div>
                      {isAuto && (
                        <span className="font-mono text-[11px] text-slate-400">
                          Kho: {p.stock}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
