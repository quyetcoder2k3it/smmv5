"use client"

import * as React from "react"
import Link from "next/link"
import { Spin } from "antd"
import {
  ChevronLeft,
  ChevronRight,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface ProductRow {
  id: number
  product_category_id: number | null
  category_name: string
  name: string
  slug: string
  sku: string
  image_url: string | null
  price: number
  sale_price: number | null
  order: number
  delivery_type: "auto" | "manual"
  product_type: "normal" | "tut"
  is_active: boolean
  is_featured: boolean
  total_items: number
  available_stock: number
  sold_count: number
}

interface CategoryOption {
  id: number
  name: string
}

interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

const INPUT =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

function formatVnd(amount: number | null | undefined): string {
  const n = Math.round(Number(amount) || 0)
  return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}₫`
}

async function parse<T>(res: Response, fallback: string): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & {
    message?: string
    error?: string
  }
  if (!res.ok) {
    throw new Error(data.message || data.error || fallback)
  }
  return data
}

export default function AdminProductsPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()

  const [products, setProducts] = React.useState<ProductRow[]>([])
  const [categories, setCategories] = React.useState<CategoryOption[]>([])
  const [pagination, setPagination] = React.useState<Pagination>({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  })
  const [isChildSite, setIsChildSite] = React.useState(false)
  const [loading, setLoading] = React.useState(true)

  const [draftSearch, setDraftSearch] = React.useState("")
  const [draftCategoryId, setDraftCategoryId] = React.useState("")
  const [draftIsActive, setDraftIsActive] = React.useState("")

  const [appliedSearch, setAppliedSearch] = React.useState("")
  const [appliedCategoryId, setAppliedCategoryId] = React.useState("")
  const [appliedIsActive, setAppliedIsActive] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [version, setVersion] = React.useState(0)

  React.useEffect(() => {
    let active = true
    setLoading(true)

    const params = new URLSearchParams()
    params.set("page", String(page))
    if (appliedSearch) params.set("search", appliedSearch)
    if (appliedCategoryId) params.set("category_id", appliedCategoryId)
    if (appliedIsActive !== "") params.set("is_active", appliedIsActive)

    laravelApiFetch(`/admin/products?${params.toString()}`)
      .then(async (res) => {
        const data = await parse<{
          products?: ProductRow[]
          categories?: CategoryOption[]
          pagination?: Pagination
          is_child_site?: boolean
        }>(res, "Không thể tải danh sách sản phẩm.")
        if (!active) return
        setProducts(data.products || [])
        setCategories(data.categories || [])
        if (data.pagination) setPagination(data.pagination)
        setIsChildSite(Boolean(data.is_child_site))
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [appliedCategoryId, appliedIsActive, appliedSearch, messageApi, page, version])

  function handleFilterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    setAppliedSearch(draftSearch.trim())
    setAppliedCategoryId(draftCategoryId)
    setAppliedIsActive(draftIsActive)
  }

  function handleResetFilters() {
    setDraftSearch("")
    setDraftCategoryId("")
    setDraftIsActive("")
    setAppliedSearch("")
    setAppliedCategoryId("")
    setAppliedIsActive("")
    setPage(1)
  }

  function handleDelete(p: ProductRow) {
    confirmModal?.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa sản phẩm "${p.name}"? Hành động này không thể hoàn tác!`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const res = await laravelApiFetch(`/admin/products/${p.id}`, {
            method: "DELETE",
          })
          const data = await parse<{ message?: string }>(res, "Không thể xóa sản phẩm.")
          messageApi.success(data.message || "Xóa sản phẩm thành công!")
          setVersion((v) => v + 1)
        } catch (err: unknown) {
          messageApi.error(err instanceof Error ? err.message : "Có lỗi xảy ra khi xóa sản phẩm")
        }
      },
    })
  }

  const hasFilters = Boolean(appliedSearch || appliedCategoryId || appliedIsActive !== "")

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold text-[#1D2630] dark:text-white">Quản lý sản phẩm</h1>
            <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý các sản phẩm bán hàng</p>
          </div>
          {!isChildSite && (
            <Link
              href="/admin/products/create"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#3568D9]"
            >
              <Plus className="h-4 w-4" />
              Thêm sản phẩm
            </Link>
          )}
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
          <div className="border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
            <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Danh sách sản phẩm</h2>
          </div>

          <div className="space-y-5 p-6">
            {/* Filter Form */}
            <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
              <div className="md:col-span-4">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Tìm kiếm
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8996A4]" />
                  <input
                    type="text"
                    value={draftSearch}
                    onChange={(e) => setDraftSearch(e.target.value)}
                    placeholder="Tên sản phẩm, SKU..."
                    className={`${INPUT} pl-9`}
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Lọc theo danh mục
                </label>
                <select
                  value={draftCategoryId}
                  onChange={(e) => setDraftCategoryId(e.target.value)}
                  className={`${INPUT} font-semibold`}
                >
                  <option value="">-- Tất cả danh mục --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Trạng thái
                </label>
                <select
                  value={draftIsActive}
                  onChange={(e) => setDraftIsActive(e.target.value)}
                  className={INPUT}
                >
                  <option value="">-- Tất cả --</option>
                  <option value="1">Hoạt động</option>
                  <option value="0">Tạm dừng</option>
                </select>
              </div>

              <div className="flex gap-2 md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white transition hover:bg-[#3568D9]"
                >
                  <Search className="h-4 w-4" />
                  Lọc
                </button>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    title="Đặt lại bộ lọc"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DBE0E5] bg-white text-[#5B6B79] hover:bg-[#F8F9FA] dark:border-[#3E4853] dark:bg-[#131920] dark:text-[#8996A4]"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>

            {/* Table */}
            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center">
                <Spin size="large" />
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DBE0E5] py-14 text-center dark:border-[#3E4853]">
                <Package className="mb-3 h-12 w-12 text-[#8996A4]" />
                <p className="text-[14px] font-medium text-[#5B6B79] dark:text-[#8996A4]">Chưa có sản phẩm nào</p>
                {!isChildSite && !hasFilters && (
                  <Link
                    href="/admin/products/create"
                    className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white transition hover:bg-[#3568D9]"
                  >
                    <Plus className="h-4 w-4" />
                    Thêm sản phẩm đầu tiên
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-[#E7EAEE] dark:border-[#303B47]">
                  <table className="w-full min-w-[960px] text-left text-[13px]">
                    <thead className="bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wide text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Hình ảnh</th>
                        <th className="px-4 py-3">Tên sản phẩm</th>
                        <th className="px-4 py-3">Danh mục</th>
                        <th className="px-4 py-3">Giá</th>
                        <th className="px-4 py-3">Tồn kho</th>
                        <th className="px-4 py-3">Đã bán</th>
                        <th className="px-4 py-3">Trạng thái</th>
                        <th className="px-4 py-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7EAEE] dark:divide-[#303B47]">
                      {products.map((p) => (
                        <tr
                          key={p.id}
                          className="transition hover:bg-[#F8FAFC]/80 dark:hover:bg-[#232D39]/50"
                        >
                          <td className="px-4 py-3 font-medium text-[#5B6B79] dark:text-[#8996A4]">#{p.id}</td>
                          <td className="px-4 py-3">
                            {p.image_url ? (
                              <img
                                src={p.image_url}
                                alt={p.name}
                                className="h-[50px] w-[50px] rounded-lg border border-[#E7EAEE] object-cover dark:border-[#3E4853]"
                              />
                            ) : (
                              <div className="flex h-[50px] w-[50px] items-center justify-center rounded-lg bg-[#F1F5F9] text-[#8996A4] dark:bg-[#131920]">
                                <Package className="h-5 w-5" />
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#1D2630] dark:text-white">{p.name}</div>
                            {p.is_featured && (
                              <span className="mt-1 inline-block rounded-md bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-semibold text-[#D97706] dark:bg-[#3A2B12] dark:text-[#FBBF24]">
                                Nổi bật
                              </span>
                            )}
                            {p.sku && (
                              <div className="mt-0.5 text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                                SKU: {p.sku}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-block rounded-lg bg-[#E8F1FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB] dark:bg-[#1A2D4D] dark:text-[#60A5FA]">
                              {p.category_name || "-"}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {p.sale_price !== null && p.sale_price > 0 ? (
                              <div>
                                <div className="text-[11.5px] text-[#8996A4] line-through">
                                  {formatVnd(p.price)}
                                </div>
                                <div className="font-bold text-[#DC2626] dark:text-[#F87171]">
                                  {formatVnd(p.sale_price)}
                                </div>
                              </div>
                            ) : (
                              <span className="font-bold text-[#1D2630] dark:text-white">
                                {formatVnd(p.price)}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {p.delivery_type === "manual" ? (
                              <span className="inline-block rounded-lg bg-[#E0F2FE] px-2.5 py-1 text-[12px] font-semibold text-[#0284C7] dark:bg-[#123348] dark:text-[#38BDF8]">
                                Cần liên hệ
                              </span>
                            ) : p.available_stock > 0 ? (
                              <span className="inline-block rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[12px] font-semibold text-[#15803D] dark:bg-[#123320] dark:text-[#4ADE80]">
                                {p.available_stock} / {p.total_items} tổng
                              </span>
                            ) : (
                              <span className="inline-block rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-[12px] font-semibold text-[#B91C1C] dark:bg-[#3A1616] dark:text-[#F87171]">
                                Hết hàng
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-block rounded-lg bg-[#E0F2FE] px-2.5 py-1 text-[12px] font-semibold text-[#0369A1] dark:bg-[#143045] dark:text-[#38BDF8]">
                              {p.sold_count}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {p.is_active ? (
                              <span className="inline-block rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[12px] font-semibold text-[#15803D] dark:bg-[#123320] dark:text-[#4ADE80]">
                                Hoạt động
                              </span>
                            ) : (
                              <span className="inline-block rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-[12px] font-semibold text-[#B91C1C] dark:bg-[#3A1616] dark:text-[#F87171]">
                                Tạm dừng
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {!isChildSite && p.delivery_type === "auto" && (
                                <Link
                                  href={`/admin/products/${p.id}/add-items`}
                                  title="Thêm sản phẩm vào kho"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] transition hover:bg-[#DCFCE7] dark:border-[#1E462A] dark:bg-[#122B1A] dark:text-[#4ADE80]"
                                >
                                  <Plus className="h-4 w-4" />
                                </Link>
                              )}
                              <Link
                                href={`/admin/products/${p.id}/edit`}
                                title="Sửa"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] transition hover:bg-[#DBEAFE] dark:border-[#1E3A5F] dark:bg-[#16273B] dark:text-[#60A5FA]"
                              >
                                <Pencil className="h-4 w-4" />
                              </Link>
                              {!isChildSite && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(p)}
                                  title="Xóa"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] transition hover:bg-[#FEE2E2] dark:border-[#532222] dark:bg-[#2F1616] dark:text-[#F87171]"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
                    <div>
                      Trang <strong className="text-[#1D2630] dark:text-white">{pagination.current_page}</strong> /{" "}
                      {pagination.last_page} (Tổng {pagination.total} sản phẩm)
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={pagination.current_page <= 1}
                        onClick={() => setPage((curr) => Math.max(1, curr - 1))}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#DBE0E5] px-3 font-semibold text-[#1D2630] disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Trước
                      </button>
                      <button
                        type="button"
                        disabled={pagination.current_page >= pagination.last_page}
                        onClick={() => setPage((curr) => Math.min(pagination.last_page, curr + 1))}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#DBE0E5] px-3 font-semibold text-[#1D2630] disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
                      >
                        Sau
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
