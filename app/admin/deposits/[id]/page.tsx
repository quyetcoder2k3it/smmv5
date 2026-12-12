"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Spin } from "antd"
import { ArrowLeft, Check, Code2, Copy, Info, User, X } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface DepositDetail {
  id: number
  invoice_code: string
  invoice_content: string
  status: number
  amount: number
  bonus_amount: number
  bonus_percent: number
  bonus_percent_display: string
  received_amount: number
  method_type: "fpayaz" | "binance" | "card" | "bank"
  method_label: string
  bank_name: string | null
  bank_account_number: string | null
  card_source_name: string | null
  card_source_account_name: string | null
  telco: string | null
  serial: string | null
  pin: string | null
  usd_amount: number | string | null
  usd_rate: number | string | null
  created_at_display: string | null
  expires_at_display: string | null
  is_expired: boolean
  completed_at_display: string | null
  transaction_id: string | null
  transaction_data: unknown
  user: {
    id: number
    name: string | null
    username: string | null
    email: string | null
    balance: number
    total_deposit: number
  } | null
}

const CARD = "overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]"
const nf = new Intl.NumberFormat("vi-VN")
const money = (n: number) => `${nf.format(n)}₫`

export default function AdminDepositDetailPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()

  const [deposit, setDeposit] = React.useState<DepositDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [version, setVersion] = React.useState(0)

  React.useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    laravelApiFetch(`/admin/deposits/${id}`)
      .then(async (res) => {
        const d = (await res.json().catch(() => ({}))) as { deposit?: DepositDetail; error?: string }
        if (!res.ok) throw new Error(d.error || "Không thể tải thông tin giao dịch.")
        if (!active) return
        setDeposit(d.deposit || null)
      })
      .catch((err: unknown) => {
        if (active) messageApi.error(err instanceof Error ? err.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [id, messageApi, version])

  function updateStatus(status: 1 | 2, addBalance: boolean) {
    if (!deposit) return
    const text =
      status === 1
        ? addBalance
          ? "Duyệt thành công và CỘNG TIỀN cho khách hàng?"
          : "Duyệt thành công (KHÔNG cộng tiền)?"
        : "Bạn có chắc muốn HỦY giao dịch này?"

    const execute = async () => {
      setSubmitting(true)
      try {
        const res = await laravelApiFetch(`/admin/deposits/${deposit.id}/update-status`, {
          method: "POST",
          body: JSON.stringify({ status, add_balance: addBalance }),
        })
        const d = (await res.json().catch(() => ({}))) as { status?: string; message?: string; error?: string }
        if (!res.ok) throw new Error(d.error || d.message || "Có lỗi xảy ra khi xử lý yêu cầu.")
        messageApi.success(d.message || "Cập nhật trạng thái thành công!")
        setVersion((v) => v + 1)
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Có lỗi xảy ra khi xử lý yêu cầu.")
      } finally {
        setSubmitting(false)
      }
    }

    if (!confirmModal) {
      if (window.confirm(text)) void execute()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận?",
      content: text,
      okText: "Xác nhận",
      cancelText: "Hủy",
      okButtonProps: status === 2 ? { danger: true } : undefined,
      onOk: execute,
    })
  }

  function copyJson() {
    if (!deposit?.transaction_data) return
    const json = JSON.stringify(deposit.transaction_data, null, 2)
    navigator.clipboard
      .writeText(json)
      .then(() => messageApi.success("Đã sao chép dữ liệu giao dịch"))
      .catch(() => messageApi.error("Không thể sao chép JSON"))
  }

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <tr className="border-b border-[#DBE0E5]/50 last:border-0 dark:border-[#3E4853]/60">
      <td className="w-[40%] py-2.5 pr-3 text-[12.5px] text-[#5B6B79] dark:text-[#8996A4]">{label}</td>
      <td className="py-2.5 text-[13px] text-[#1D2630] dark:text-white">{children}</td>
    </tr>
  )

  return (
    <AdminLayout title="Chi tiết nạp tiền" breadcrumb="Admin / Thanh toán / Lịch sử nạp tiền / Chi tiết">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Chi tiết nạp tiền</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Thông tin chi tiết giao dịch nạp tiền</p>
        </div>
        <Link
          href={deposit?.method_type === "card" ? "/admin/deposits/cards" : "/admin/deposits"}
          className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3.5 text-[12.5px] font-semibold text-[#1D2630] hover:bg-[#F8FAFC] dark:border-[#3E4853] dark:text-white dark:hover:bg-[#131920]"
        >
          <ArrowLeft className="size-4" /> Quay lại
        </Link>
      </div>

      <Spin spinning={loading}>
        {deposit ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <section className={CARD}>
              <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
                <Info className="size-4.5 text-[#4680FF]" />
                <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Thông tin giao dịch</h2>
              </div>
              <div className="p-5">
                <table className="w-full">
                  <tbody>
                    <Row label="Mã hóa đơn:">
                      <span className="font-semibold">{deposit.invoice_code}</span>
                    </Row>
                    <Row label="Trạng thái:">
                      {deposit.status === 0 ? (
                        <span className="rounded-md bg-[#F59E0B]/15 px-2 py-0.5 text-[11.5px] font-semibold text-[#B45309]">Chờ xử lý</span>
                      ) : deposit.status === 1 ? (
                        <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11.5px] font-semibold text-[#21976C]">Đã nạp</span>
                      ) : (
                        <span className="rounded-md bg-[#EF4444]/15 px-2 py-0.5 text-[11.5px] font-semibold text-[#DC2626]">Hủy</span>
                      )}
                    </Row>
                    <Row label="Số tiền:">
                      <span className="font-semibold text-[#2CA87F]">{money(deposit.amount)}</span>
                    </Row>
                    {deposit.bonus_amount > 0 && (
                      <Row label="Khuyến mãi:">
                        <span className="font-semibold text-[#2CA87F]">+{money(deposit.bonus_amount)}</span>
                        {deposit.bonus_percent > 0 && (
                          <span className="ml-2 text-[12px] text-[#8996A4]">({deposit.bonus_percent_display})</span>
                        )}
                      </Row>
                    )}
                    <Row label="Thực nhận:">
                      <span className="font-semibold text-[#4680FF]">{money(deposit.received_amount)}</span>
                      {deposit.status !== 1 && <span className="ml-2 text-[12px] text-[#8996A4]">(sau khi xác nhận)</span>}
                    </Row>
                    <Row label="Nội dung:">
                      <span className="font-semibold">{deposit.invoice_content || "-"}</span>
                    </Row>

                    {deposit.method_type === "fpayaz" ? (
                      <>
                        <Row label="Phương thức nạp:">
                          <span className="rounded-md bg-[#2CA87F]/15 px-2 py-0.5 text-[11.5px] font-bold text-[#21976C]">
                            USDT Auto (FPAYAZ)
                          </span>
                        </Row>
                        {deposit.usd_amount !== null && (
                          <Row label="Số tiền USD:">
                            <span className="font-semibold text-[#2CA87F]">${Number(deposit.usd_amount).toFixed(2)} USD</span>
                          </Row>
                        )}
                        {deposit.usd_rate !== null && (
                          <Row label="Tỉ giá quy đổi:">
                            <span className="text-[#5B6B79]">{nf.format(Number(deposit.usd_rate))}₫/USD</span>
                          </Row>
                        )}
                      </>
                    ) : deposit.method_type === "binance" ? (
                      <>
                        <Row label="Phương thức nạp:">
                          <span className="rounded-md bg-[#F59E0B]/15 px-2 py-0.5 text-[11.5px] font-bold text-[#B45309]">Binance Pay</span>
                        </Row>
                        <Row label="Tài khoản nhận:">
                          <div className="font-semibold">{deposit.card_source_name}</div>
                          {deposit.card_source_account_name && (
                            <div className="text-[12px] text-[#8996A4]">({deposit.card_source_account_name})</div>
                          )}
                        </Row>
                      </>
                    ) : deposit.method_type === "card" ? (
                      <>
                        <Row label="Loại thẻ:">
                          <span className="rounded-md bg-[#06B6D4]/15 px-2 py-0.5 text-[11.5px] font-semibold uppercase text-[#0891B2]">
                            {deposit.telco}
                          </span>
                        </Row>
                        <Row label="Số seri:">
                          <span className="font-semibold text-[#4680FF]">{deposit.serial}</span>
                        </Row>
                        <Row label="Mã thẻ:">
                          <span className="font-semibold text-[#EF4444]">{deposit.pin}</span>
                        </Row>
                      </>
                    ) : (
                      <Row label="Ngân hàng:">
                        <span className="rounded-md bg-[#06B6D4]/15 px-2 py-0.5 text-[11.5px] font-semibold text-[#0891B2]">
                          {deposit.bank_name || "N/A"}
                        </span>
                        <span className="ml-2 text-[12px] text-[#8996A4]">({deposit.bank_account_number || "N/A"})</span>
                      </Row>
                    )}

                    <Row label="Thời gian tạo:">{deposit.created_at_display || "-"}</Row>
                    <Row label="Hết hạn:">
                      {deposit.expires_at_display ? (
                        <>
                          <span>{deposit.expires_at_display}</span>
                          {deposit.is_expired && (
                            <span className="ml-2 rounded-md bg-[#EF4444]/15 px-2 py-0.5 text-[11px] font-semibold text-[#DC2626]">
                              Đã hết hạn
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[#8996A4]">Không giới hạn</span>
                      )}
                    </Row>
                    {deposit.completed_at_display && <Row label="Hoàn thành:">{deposit.completed_at_display}</Row>}
                    {deposit.transaction_id && (
                      <Row label="ID giao dịch:">
                        <span className="font-semibold">{deposit.transaction_id}</span>
                      </Row>
                    )}
                  </tbody>
                </table>

                {deposit.status === 0 && (
                  <div className="mt-5 border-t border-[#DBE0E5]/70 pt-4 dark:border-[#3E4853]">
                    <h3 className="mb-3 text-[13px] font-bold text-[#1D2630] dark:text-white">Thao tác duyệt tay:</h3>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => updateStatus(1, true)}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#2CA87F] text-[13px] font-semibold text-white hover:bg-[#21976C] disabled:opacity-60"
                      >
                        <Check className="size-4" /> Duyệt + Cộng tiền
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => updateStatus(1, false)}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#2CA87F] text-[13px] font-semibold text-[#2CA87F] hover:bg-[#2CA87F]/10 disabled:opacity-60"
                      >
                        <Check className="size-4" /> Duyệt (Không cộng tiền)
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => updateStatus(2, false)}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#EF4444] text-[13px] font-semibold text-white hover:bg-[#DC2626] disabled:opacity-60"
                      >
                        <X className="size-4" /> Hủy bỏ giao dịch
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="flex flex-col gap-4">
              <section className={CARD}>
                <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
                  <User className="size-4.5 text-[#4680FF]" />
                  <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Thông tin thành viên</h2>
                </div>
                <div className="p-5">
                  <table className="w-full">
                    <tbody>
                      <Row label="Tên:">
                        <span className="font-semibold">{deposit.user?.name || "Thành viên không tồn tại"}</span>
                      </Row>
                      <Row label="Username:">{deposit.user?.username || "N/A"}</Row>
                      <Row label="Email:">{deposit.user?.email || "N/A"}</Row>
                      <Row label="Số dư hiện tại:">
                        <span className="font-semibold text-[#2CA87F]">{money(deposit.user?.balance ?? 0)}</span>
                      </Row>
                      <Row label="Tổng nạp:">
                        <span className="font-semibold">{money(deposit.user?.total_deposit ?? 0)}</span>
                      </Row>
                    </tbody>
                  </table>
                </div>
              </section>

              {Boolean(deposit.transaction_data) && (
                <section className={CARD}>
                  <div className="flex items-center justify-between border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
                    <div className="flex items-center gap-2">
                      <Code2 className="size-4.5 text-[#4680FF]" />
                      <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">Dữ liệu giao dịch</h2>
                    </div>
                    <button
                      type="button"
                      onClick={copyJson}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#4680FF] px-2.5 py-1 text-[12px] font-semibold text-[#4680FF] hover:bg-[#4680FF]/10"
                    >
                      <Copy className="size-3.5" /> Sao chép JSON
                    </button>
                  </div>
                  <div className="p-5">
                    <pre className="max-h-80 overflow-auto rounded-xl bg-[#F8FAFC] p-3.5 font-mono text-[12px] text-[#1D2630] dark:bg-[#131920] dark:text-white">
                      {JSON.stringify(deposit.transaction_data, null, 2)}
                    </pre>
                  </div>
                </section>
              )}
            </div>
          </div>
        ) : (
          !loading && <div className="py-12 text-center text-[13px] text-[#8996A4]">Không tìm thấy giao dịch nạp tiền.</div>
        )}
      </Spin>
    </AdminLayout>
  )
}
