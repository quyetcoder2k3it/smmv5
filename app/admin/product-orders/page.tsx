"use client"

import * as React from "react"
import Link from "next/link"
import { Spin } from "antd"
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Inbox,
  Package,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface ProductOrderRow {
  id: number
  quantity: number
  total_price: number
  status: string
  status_text: string
  created_at: string
  user: {
    id: number | null
    username: string
    email: string
    name: string
  }
  product: {
    id: number | null
    name: string
    category_name: string
  }
}

interface ProductOption {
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
  return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ₫`
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "pending":
      return "bg-[#FEF3C7] text-[#B45309] dark:bg-[#3A2B12] dark:text-[#FBBF24]"
    case "completed":
      return "bg-[#DCFCE7] text-[#15803D] dark:bg-[#123320] dark:text-[#4ADE80]"
    case "cancelled":
      return "bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#3A1616] dark:text-[#F87171]"
    default:
      return "bg-[#F1F5F9] text-[#475569] dark:bg-[#1E293B] dark:text-[#94A3B8]"
  }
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

export default function AdminProductOrdersPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()

  const [orders, setOrders] = React.useState<ProductOrderRow[]>([])
  const [products, setProducts] = React.useState<ProductOption[]>([])
  const [pagination, setPagination] = React.useState<Pagination>({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  })
  const [loading, setLoading] = React.useState(true)
  const [selectedIds, setSelectedIds] = React.useState<number[]>([])

  const [draftSearch, setDraftSearch] = React.useState("")
  const [draftStatus, setDraftStatus] = React.useState("")
  const [draftProductId, setDraftProductId] = React.useState("")

  const [appliedSearch, setAppliedSearch] = React.useState("")
  const [appliedStatus, setAppliedStatus] = React.useState("")
  const [appliedProductId, setAppliedProductId] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [version, setVersion] = React.useState(0)

  React.useEffect(() => {
    let active = true
    setLoading(true)

    const params = new URLSearchParams()
    params.set("page", String(page))
    if (appliedSearch) params.set("search", appliedSearch)
    if (appliedStatus) params.set("status", appliedStatus)
    if (appliedProductId) params.set("product_id", appliedProductId)

    laravelApiFetch(`/admin/product-orders?${params.toString()}`)
      .then(async (res) => {
        const data = await parse<{
          orders?: ProductOrderRow[]
          products?: ProductOption[]
          pagination?: Pagination
        }>(res, "Không thể tải danh sách đơn hàng sản phẩm.")
        if (!active) return
        setOrders(data.orders || [])
        setProducts(data.products || [])
        if (data.pagination) setPagination(data.pagination)
        setSelectedIds([])
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [appliedProductId, appliedSearch, appliedStatus, messageApi, page, version])

  function handleFilterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    setAppliedSearch(draftSearch.trim())
    setAppliedStatus(draftStatus)
    setAppliedProductId(draftProductId)
  }

  function handleResetFilters() {
    setDraftSearch("")
    setDraftStatus("")
    setDraftProductId("")
    setAppliedSearch("")
    setAppliedStatus("")
    setAppliedProductId("")
    setPage(1)
  }

  const allSelected = orders.length > 0 && orders.every((o) => selectedIds.includes(o.id))

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedIds(orders.map((o) => o.id))
    } else {
      setSelectedIds([])
    }
  }

  function toggleOne(id: number, checked: boolean) {
    setSelectedIds((prev) => (checked ? Array.from(new Set([...prev, id])) : prev.filter((item) => item !== id)))
  }

  function handleDeleteOne(order: ProductOrderRow) {
    confirmModal?.confirm({
      title: "Xác nhận xóa đơn hàng",
      content: `Bạn có chắc chắn muốn xóa đơn hàng #${order.id}? Nếu đơn chưa hủy, tiền sẽ được hoàn về tài khoản người dùng và nhả tài khoản về kho.`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const res = await laravelApiFetch(`/admin/product-orders/${order.id}`, {
            method: "DELETE",
          })
          const data = await parse<{ message?: string }>(res, "Có lỗi xảy ra khi xóa đơn hàng!")
          messageApi.success(data.message || "Xóa đơn hàng thành công!")
          setVersion((v) => v + 1)
        } catch (err: unknown) {
          messageApi.error(err instanceof Error ? err.message : "Có lỗi xảy ra khi xóa đơn hàng!")
        }
      },
    })
  }

  function handleBulkDelete() {
    if (selectedIds.length === 0) return
    confirmModal?.confirm({
      title: "Xóa các đơn hàng đã chọn",
      content: `Bạn có chắc chắn muốn xóa ${selectedIds.length} đơn hàng đã chọn? Đơn chưa hủy sẽ được hoàn tiền về tài khoản người dùng.`,
      okText: "Xóa đã chọn",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const res = await laravelApiFetch("/admin/product-orders/bulk-delete", {
            method: "POST",
            body: JSON.stringify({ order_ids: selectedIds }),
          })
          const data = await parse<{ message?: string }>(res, "Có lỗi xảy ra khi xóa đơn hàng!")
          messageApi.success(data.message || "Đã xóa đơn hàng thành công!")
          setSelectedIds([])
          setVersion((v) => v + 1)
        } catch (err: unknown) {
          messageApi.error(err instanceof Error ? err.message : "Có lỗi xảy ra khi xóa đơn hàng!")
        }
      },
    })
  }

  const hasFilters = Boolean(appliedSearch || appliedStatus || appliedProductId)

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-[22px] font-bold text-[#1D2630] dark:text-white">Quản lý đơn hàng sản phẩm</h1>
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý và xem chi tiết các đơn hàng sản phẩm</p>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
            <Package className="h-4 w-4 text-[#4680FF]" />
            <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Danh sách đơn hàng</h2>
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
                    placeholder="ID, tên người dùng, email, sản phẩm..."
                    className={`${INPUT} pl-9`}
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Trạng thái
                </label>
                <select value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)} className={INPUT}>
                  <option value="">Tất cả</option>
                  <option value="pending">Đang chờ</option>
                  <option value="completed">Hoàn thành</option>
                  <option value="cancelled">Đã hủy</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white">
                  Sản phẩm
                </label>
                <select value={draftProductId} onChange={(e) => setDraftProductId(e.target.value)} className={INPUT}>
                  <option value="">Tất cả</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white transition hover:bg-[#3568D9]"
                >
                  <Filter className="h-4 w-4" />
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

            {/* Bulk Actions */}
            {selectedIds.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={handleBulkDelete}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#DC2626] px-4 text-[13px] font-semibold text-white transition hover:bg-[#B91C1C]"
                >
                  <Trash2 className="h-4 w-4" />
                  Xóa đã chọn ({selectedIds.length})
                </button>
              </div>
            )}

            {/* Table */}
            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center">
                <Spin size="large" />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-[#E7EAEE] dark:border-[#303B47]">
                  <table className="w-full min-w-[960px] text-left text-[13px]">
                    <thead className="bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wide text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                      <tr>
                        <th className="w-[50px] px-4 py-3">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={(e) => toggleSelectAll(e.target.checked)}
                            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4680FF]"
                          />
                        </th>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Người dùng</th>
                        <th className="px-4 py-3">Sản phẩm</th>
                        <th className="px-4 py-3">Số lượng</th>
                        <th className="px-4 py-3">Tổng tiền</th>
                        <th className="px-4 py-3">Trạng thái</th>
                        <th className="px-4 py-3">Ngày đặt</th>
                        <th className="px-4 py-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7EAEE] dark:divide-[#303B47]">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="px-4 py-12 text-center text-[#5B6B79] dark:text-[#8996A4]">
                            <Inbox className="mx-auto mb-2 h-10 w-10 text-[#8996A4]" />
                            <p className="text-[14px] font-medium">Chưa có đơn hàng nào</p>
                          </td>
                        </tr>
                      ) : (
                        orders.map((order) => (
                          <tr
                            key={order.id}
                            className="transition hover:bg-[#F8FAFC]/80 dark:hover:bg-[#232D39]/50"
                          >
                            <td className="px-4 py-3">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(order.id)}
                                onChange={(e) => toggleOne(order.id, e.target.checked)}
                                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4680FF]"
                              />
                            </td>
                            <td className="px-4 py-3 font-medium text-[#5B6B79] dark:text-[#8996A4]">#{order.id}</td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-[#1D2630] dark:text-white">{order.user.username}</div>
                              {order.user.email && (
                                <div className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                                  {order.user.email}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-[#1D2630] dark:text-white">{order.product.name}</div>
                              {order.product.category_name && (
                                <div className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                                  {order.product.category_name}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">{order.quantity}</td>
                            <td className="px-4 py-3 font-bold whitespace-nowrap text-[#4680FF]">
                              {formatVnd(order.total_price)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={`inline-block rounded-lg px-2.5 py-1 text-[12px] font-semibold ${getStatusBadgeClass(
                                  order.status
                                )}`}
                              >
                                {order.status_text}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-[#5B6B79] dark:text-[#8996A4]">
                              {order.created_at}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <Link
                                  href={`/admin/product-orders/${order.id}`}
                                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 text-[12px] font-semibold text-[#0284C7] transition hover:bg-[#E0F2FE] dark:border-[#1E445D] dark:bg-[#112636] dark:text-[#38BDF8]"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  Xem
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOne(order)}
                                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 text-[12px] font-semibold text-[#DC2626] transition hover:bg-[#FEE2E2] dark:border-[#532222] dark:bg-[#2F1616] dark:text-[#F87171]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Xóa
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
                    <div>
                      Trang <strong className="text-[#1D2630] dark:text-white">{pagination.current_page}</strong> /{" "}
                      {pagination.last_page} (Tổng {pagination.total} đơn hàng)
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
