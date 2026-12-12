"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Spin } from "antd"
import { ArrowLeft, Save, Send, Trash2 } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface ProductOrderDetail {
  id: number
  quantity: number
  total_price: number
  status: string
  status_text: string
  created_at_full: string
  contact_info: string
  delivered_data: string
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
  product_item: {
    id: number
    username: string
    password: string
    two_factor: string | null
  } | null
}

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
    errors?: Record<string, string[]>
  }
  if (!res.ok) {
    const first = data.errors ? Object.values(data.errors).flat().join(", ") : ""
    throw new Error(first || data.message || data.error || fallback)
  }
  return data
}

export default function AdminProductOrderShowPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const orderId = Number(params?.id)

  const [loading, setLoading] = React.useState(true)
  const [order, setOrder] = React.useState<ProductOrderDetail | null>(null)

  const [deliveredData, setDeliveredData] = React.useState("")
  const [markCompleted, setMarkCompleted] = React.useState(true)
  const [delivering, setDelivering] = React.useState(false)

  const [statusValue, setStatusValue] = React.useState("pending")
  const [updatingStatus, setUpdatingStatus] = React.useState(false)

  React.useEffect(() => {
    if (!Number.isFinite(orderId)) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    laravelApiFetch(`/admin/product-orders/${orderId}`)
      .then(async (res) => {
        const data = await parse<{ order?: ProductOrderDetail }>(res, "Không thể tải chi tiết đơn hàng.")
        if (!active || !data.order) return
        setOrder(data.order)
        setDeliveredData(data.order.delivered_data || "")
        setStatusValue(data.order.status || "pending")
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [messageApi, orderId])

  async function handleDeliver(e: React.FormEvent) {
    e.preventDefault()
    if (!deliveredData.trim()) {
      messageApi.warning("Vui lòng nhập thông tin tài khoản hoặc ghi chú bàn giao.")
      return
    }

    setDelivering(true)
    try {
      const res = await laravelApiFetch(`/admin/product-orders/${orderId}/deliver`, {
        method: "POST",
        body: JSON.stringify({
          delivered_data: deliveredData,
          mark_completed: markCompleted,
        }),
      })
      const data = await parse<{ message?: string; order?: ProductOrderDetail }>(
        res,
        "Không thể gửi thông tin bàn giao."
      )
      if (data.order) {
        setOrder(data.order)
        setStatusValue(data.order.status)
      }
      messageApi.success(data.message || "Đã gửi thông tin tài khoản bàn giao cho khách hàng thành công!")
    } catch (err: unknown) {
      messageApi.error(err instanceof Error ? err.message : "Đã có lỗi xảy ra")
    } finally {
      setDelivering(false)
    }
  }

  async function handleUpdateStatus(e: React.FormEvent) {
    e.preventDefault()
    setUpdatingStatus(true)
    try {
      const res = await laravelApiFetch(`/admin/product-orders/${orderId}/update-status`, {
        method: "POST",
        body: JSON.stringify({ status: statusValue }),
      })
      const data = await parse<{ message?: string; order?: ProductOrderDetail }>(
        res,
        "Không thể cập nhật trạng thái đơn hàng."
      )
      if (data.order) {
        setOrder(data.order)
        setStatusValue(data.order.status)
      }
      messageApi.success(data.message || "Cập nhật trạng thái đơn hàng thành công!")
    } catch (err: unknown) {
      messageApi.error(err instanceof Error ? err.message : "Đã có lỗi xảy ra")
    } finally {
      setUpdatingStatus(false)
    }
  }

  function handleDeleteOrder() {
    confirmModal?.confirm({
      title: "Xác nhận xóa đơn hàng",
      content: `Bạn có chắc chắn muốn xóa đơn hàng #${orderId}? Nếu đơn chưa hủy, tiền sẽ được hoàn về ví người dùng và nhả tài khoản về kho.`,
      okText: "Xóa đơn hàng",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const res = await laravelApiFetch(`/admin/product-orders/${orderId}`, {
            method: "DELETE",
          })
          const data = await parse<{ message?: string }>(res, "Có lỗi xảy ra khi xóa đơn hàng!")
          messageApi.success(data.message || "Xóa đơn hàng thành công!")
          router.push("/admin/product-orders")
        } catch (err: unknown) {
          messageApi.error(err instanceof Error ? err.message : "Có lỗi xảy ra khi xóa đơn hàng!")
        }
      },
    })
  }

  const hasDeliverySection = Boolean(order && (order.contact_info || order.product_item || order.delivered_data))

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold text-[#1D2630] dark:text-white">
              Chi tiết đơn hàng #{order?.id ?? orderId}
            </h1>
            <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Xem và quản lý đơn hàng sản phẩm</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDeleteOrder}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#DC2626] px-4 text-[13px] font-semibold text-white transition hover:bg-[#B91C1C]"
            >
              <Trash2 className="h-4 w-4" />
              Xóa đơn hàng
            </button>
            <Link
              href="/admin/product-orders"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DBE0E5] bg-white px-4 text-[13px] font-semibold text-[#1D2630] transition hover:bg-[#F8F9FA] dark:border-[#3E4853] dark:bg-[#1D2630] dark:text-white dark:hover:bg-[#26323F]"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </Link>
          </div>
        </div>

        {loading || !order ? (
          <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-[#E7EAEE] bg-white dark:border-[#303B47] dark:bg-[#1D2630]">
            {loading ? <Spin size="large" /> : <span className="text-[14px] text-[#5B6B79]">Không tìm thấy đơn hàng</span>}
          </div>
        ) : (
          <>
            {/* Order & User Info */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
                <div className="border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
                  <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Thông tin đơn hàng</h2>
                </div>
                <div className="p-6">
                  <table className="w-full text-[13px]">
                    <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#27313D]">
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">ID:</td>
                        <td className="py-2.5 font-semibold text-[#1D2630] dark:text-white">#{order.id}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Sản phẩm:</td>
                        <td className="py-2.5 font-semibold text-[#1D2630] dark:text-white">{order.product.name}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Danh mục:</td>
                        <td className="py-2.5 text-[#1D2630] dark:text-white">{order.product.category_name || "N/A"}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Số lượng:</td>
                        <td className="py-2.5 text-[#1D2630] dark:text-white">{order.quantity}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Tổng tiền:</td>
                        <td className="py-2.5 font-bold text-[#4680FF]">{formatVnd(order.total_price)}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Trạng thái:</td>
                        <td className="py-2.5">
                          <span
                            className={`inline-block rounded-lg px-2.5 py-1 text-[12px] font-semibold ${getStatusBadgeClass(
                              order.status
                            )}`}
                          >
                            {order.status_text}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Ngày đặt:</td>
                        <td className="py-2.5 text-[#1D2630] dark:text-white">{order.created_at_full}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
                <div className="border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
                  <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Thông tin người dùng</h2>
                </div>
                <div className="p-6">
                  <table className="w-full text-[13px]">
                    <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#27313D]">
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Username:</td>
                        <td className="py-2.5 font-semibold text-[#1D2630] dark:text-white">{order.user.username}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Email:</td>
                        <td className="py-2.5 text-[#1D2630] dark:text-white">{order.user.email || "N/A"}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 text-[#5B6B79] dark:text-[#8996A4]">Tên:</td>
                        <td className="py-2.5 text-[#1D2630] dark:text-white">{order.user.name || "N/A"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Delivery Detail Section */}
            {hasDeliverySection && (
              <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
                <div className="border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
                  <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Chi tiết giao hàng</h2>
                </div>
                <div className="space-y-4 p-6 text-[13px]">
                  {order.contact_info && (
                    <div>
                      <h3 className="mb-2 font-semibold text-[#1D2630] dark:text-white">
                        Thông tin liên lạc khách cung cấp
                      </h3>
                      <div className="rounded-xl border border-dashed border-[#38BDF8] bg-[#F0F9FF] p-4 text-[#0284C7] dark:border-[#0369A1] dark:bg-[#112636] dark:text-[#7DD3FC]">
                        <p className="whitespace-pre-wrap">{order.contact_info}</p>
                      </div>
                    </div>
                  )}

                  {order.delivered_data && (
                    <div>
                      <h3 className="mb-2 font-semibold text-[#1D2630] dark:text-white">
                        Thông tin tài khoản / Ghi chú đã gửi
                      </h3>
                      <div className="rounded-xl border border-dashed border-[#FBBF24] bg-[#FFFBEB] p-4 text-[#1D2630] dark:border-[#92400E] dark:bg-[#2B2212] dark:text-[#FDE68A]">
                        <pre className="whitespace-pre-wrap font-mono">{order.delivered_data}</pre>
                      </div>
                    </div>
                  )}

                  {order.product_item && (
                    <div>
                      <h3 className="mb-2 font-semibold text-[#1D2630] dark:text-white">Tài khoản đã giao</h3>
                      <div className="space-y-1 rounded-xl border border-dashed border-[#4ADE80] bg-[#F0FDF4] p-4 text-[#15803D] dark:border-[#166534] dark:bg-[#122B1A] dark:text-[#86EFAC]">
                        <p>
                          <strong>Username:</strong> {order.product_item.username}
                        </p>
                        <p>
                          <strong>Password:</strong> {order.product_item.password}
                        </p>
                        {order.product_item.two_factor && (
                          <p>
                            <strong>2FA:</strong> {order.product_item.two_factor}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Deliver Account / Notes */}
            <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
              <div className="border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
                <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">
                  Gửi thông tin tài khoản / Kết quả bàn giao
                </h2>
              </div>
              <form onSubmit={handleDeliver} className="space-y-4 p-6">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold text-[#1D2630] dark:text-white">
                    Nội dung tài khoản bàn giao cho khách
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={deliveredData}
                    onChange={(e) => setDeliveredData(e.target.value)}
                    placeholder={
                      "Nhập email, mật khẩu, mã 2FA hoặc ghi chú bàn giao...\nVD:\nemail@gmail.com\nMatKhau123\n2FA_KEY"
                    }
                    className="w-full rounded-xl border border-[#DBE0E5] bg-white p-3 font-mono text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-[#1D2630] dark:text-white">
                    <input
                      type="checkbox"
                      checked={markCompleted}
                      onChange={(e) => setMarkCompleted(e.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4680FF]"
                    />
                    Tự động chuyển trạng thái đơn sang Hoàn thành
                  </label>
                  <button
                    type="submit"
                    disabled={delivering}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#16A34A] px-5 text-[13px] font-semibold text-white transition hover:bg-[#15803D] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {delivering ? "Đang gửi..." : "Gửi thông tin tài khoản"}
                  </button>
                </div>
              </form>
            </div>

            {/* Update Status */}
            <div className="rounded-2xl border border-[#E7EAEE] bg-white shadow-sm dark:border-[#303B47] dark:bg-[#1D2630]">
              <div className="border-b border-[#E7EAEE] px-6 py-4 dark:border-[#303B47]">
                <h2 className="text-[15px] font-bold text-[#1D2630] dark:text-white">Cập nhật trạng thái</h2>
              </div>
              <form onSubmit={handleUpdateStatus} className="p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-4">
                    <label className="mb-1.5 block text-[13px] font-semibold text-[#1D2630] dark:text-white">
                      Trạng thái mới
                    </label>
                    <select
                      value={statusValue}
                      onChange={(e) => setStatusValue(e.target.value)}
                      required
                      className="h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
                    >
                      <option value="pending">Đang chờ</option>
                      <option value="completed">Hoàn thành</option>
                      <option value="cancelled">Đã hủy</option>
                    </select>
                  </div>
                  <div className="md:col-span-8">
                    <button
                      type="submit"
                      disabled={updatingStatus}
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#4680FF] px-5 text-[13px] font-semibold text-white transition hover:bg-[#3568D9] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {updatingStatus ? "Đang cập nhật..." : "Cập nhật"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  )
}
