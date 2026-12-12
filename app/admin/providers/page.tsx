"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import Image from "next/image"
import {
  Building2,
  CheckCircle2,
  CirclePause,
  Pencil,
  PlugZap,
  Plus,
  RefreshCw,
  Server,
  Trash2,
  Wallet,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface ProviderRow {
  id: number
  name: string
  domain: string
  currency: "USD" | "VND"
  exchange_rate: number | null
  pricing_type: "per_1000" | "per_1"
  balance: number
  balance_vnd: number
  is_active: boolean
  favicon_url: string | null
}

interface ProviderDetails extends ProviderRow {
  api_key: string
}

interface ProviderStats {
  total: number
  active: number
  inactive: number
  total_balance_vnd: number
}

interface ProviderFields {
  name: string
  domain: string
  api_key: string
  currency: "USD" | "VND"
  exchange_rate: string
  pricing_type: "per_1000" | "per_1"
  is_active: boolean
}

const EMPTY_STATS: ProviderStats = { total: 0, active: 0, inactive: 0, total_balance_vnd: 0 }
const EMPTY_FIELDS: ProviderFields = {
  name: "",
  domain: "",
  api_key: "",
  currency: "USD",
  exchange_rate: "",
  pricing_type: "per_1000",
  is_active: true,
}

const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

function formatVnd(value: number): string {
  return `${Number(value || 0).toLocaleString("vi-VN")}₫`
}

function formatBalance(value: number, currency: ProviderRow["currency"]): string {
  const formatted = Number(value || 0).toLocaleString(
    "vi-VN",
    currency === "USD" ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }
  )
  return `${formatted} ${currency}`
}

export default function AdminProvidersPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [providers, setProviders] = React.useState<ProviderRow[]>([])
  const [stats, setStats] = React.useState<ProviderStats>(EMPTY_STATS)
  const [loading, setLoading] = React.useState(true)
  const [refreshVersion, setRefreshVersion] = React.useState(0)
  const [formOpen, setFormOpen] = React.useState(false)
  const [editingProvider, setEditingProvider] = React.useState<ProviderRow | null>(null)
  const [fields, setFields] = React.useState<ProviderFields>(EMPTY_FIELDS)
  const [saving, setSaving] = React.useState(false)
  const [testingId, setTestingId] = React.useState<number | null>(null)
  const [deletingId, setDeletingId] = React.useState<number | null>(null)
  const [syncing, setSyncing] = React.useState(false)

  React.useEffect(() => {
    let active = true
    laravelApiFetch("/admin/providers")
      .then(async (response) => {
        const data = (await response.json()) as {
          providers?: ProviderRow[]
          stats?: ProviderStats
          error?: string
        }
        if (!response.ok) throw new Error(data.error || "Không thể tải danh sách nhà cung cấp.")
        if (!active) return
        setProviders(data.providers || [])
        setStats(data.stats || EMPTY_STATS)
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

  function refresh() {
    setLoading(true)
    setRefreshVersion((version) => version + 1)
  }

  async function parseResponse<T>(response: Response): Promise<T> {
    const data = (await response.json()) as T & { message?: string; error?: string }
    if (!response.ok) {
      throw new Error(data.error || data.message || "Thao tác thất bại.")
    }
    return data
  }

  function confirmAction(
    title: string,
    description: string,
    okText: string,
    action: () => Promise<void>,
    danger = false
  ) {
    if (!confirmModal) {
      if (window.confirm(`${title}\n${description}`)) void action()
      return
    }
    confirmModal.confirm({
      title,
      content: description,
      okText,
      cancelText: "Hủy",
      okButtonProps: { danger },
      onOk: action,
    })
  }

  function openCreateForm() {
    setEditingProvider(null)
    setFields(EMPTY_FIELDS)
    setFormOpen(true)
  }

  async function openEditForm(provider: ProviderRow) {
    try {
      const response = await laravelApiFetch(`/admin/providers/${provider.id}`)
      const data = await parseResponse<{ provider: ProviderDetails }>(response)
      setEditingProvider(provider)
      setFields({
        name: data.provider.name,
        domain: data.provider.domain,
        api_key: data.provider.api_key,
        currency: data.provider.currency,
        exchange_rate: data.provider.exchange_rate === null ? "" : String(data.provider.exchange_rate),
        pricing_type: data.provider.pricing_type,
        is_active: data.provider.is_active,
      })
      setFormOpen(true)
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể tải thông tin nhà cung cấp.")
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (fields.currency === "USD" && (!fields.exchange_rate || Number(fields.exchange_rate) <= 0)) {
      messageApi.warning("Vui lòng nhập tỷ giá quy đổi lớn hơn 0.")
      return
    }

    setSaving(true)
    try {
      const path = editingProvider ? `/admin/providers/${editingProvider.id}` : "/admin/providers"
      const response = await laravelApiFetch(path, {
        method: editingProvider ? "PUT" : "POST",
        body: JSON.stringify({
          name: fields.name.trim(),
          domain: fields.domain.trim(),
          api_key: fields.api_key.trim(),
          currency: fields.currency,
          exchange_rate: fields.currency === "USD" ? Number(fields.exchange_rate) : null,
          pricing_type: fields.pricing_type,
          is_active: fields.is_active,
        }),
      })
      const data = await parseResponse<{ status?: string; message?: string }>(response)
      messageApi.success(data.message || (editingProvider ? "Cập nhật nhà cung cấp thành công!" : "Thêm nhà cung cấp thành công!"))
      setFormOpen(false)
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể lưu nhà cung cấp.")
    } finally {
      setSaving(false)
    }
  }

  async function testConnection(provider: ProviderRow) {
    setTestingId(provider.id)
    try {
      const response = await laravelApiFetch(`/admin/providers/${provider.id}/test-connection`, {
        method: "POST",
      })
      const data = await parseResponse<{
        status?: string
        message?: string
        balance?: number
        currency?: string
      }>(response)
      if (data.status === "error") throw new Error(data.message || "Không thể kết nối API nhà cung cấp.")
      const balance = data.balance === undefined ? "" : ` Số dư: ${formatBalance(data.balance, provider.currency)}.`
      messageApi.success(`${data.message || "Kết nối thành công!"}${balance}`)
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể kiểm tra kết nối.")
    } finally {
      setTestingId(null)
    }
  }

  async function deleteProvider(provider: ProviderRow) {
    setDeletingId(provider.id)
    try {
      const response = await laravelApiFetch(`/admin/providers/${provider.id}`, { method: "DELETE" })
      const data = await parseResponse<{ message?: string }>(response)
      messageApi.success(data.message || "Xóa nhà cung cấp thành công!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể xóa nhà cung cấp.")
    } finally {
      setDeletingId(null)
    }
  }

  async function syncBalances() {
    setSyncing(true)
    try {
      const response = await laravelApiFetch("/admin/providers/sync-balance", { method: "POST" })
      const data = await parseResponse<{ message?: string }>(response)
      messageApi.success(data.message || "Đã đồng bộ số dư nhà cung cấp.")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể đồng bộ số dư.")
    } finally {
      setSyncing(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý nhà cung cấp</h1>
        <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
          Quản lý các nhà cung cấp dịch vụ SMM và kết nối API
        </p>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Tổng nhà cung cấp", value: stats.total, icon: Server, tone: "text-[#4680FF] bg-[#4680FF]/10" },
          { label: "Đang hoạt động", value: stats.active, icon: CheckCircle2, tone: "text-[#21976C] bg-[#2CA87F]/10" },
          { label: "Tạm dừng", value: stats.inactive, icon: CirclePause, tone: "text-[#DC2626] bg-[#DC2626]/10" },
          { label: "Tổng số dư (VND)", value: formatVnd(stats.total_balance_vnd), icon: Wallet, tone: "text-[#21976C] bg-[#2CA87F]/10" },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-2xl border border-[#DBE0E5] bg-white p-4 shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]"
            >
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}>
                <Icon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">{stat.label}</span>
                <span className="mt-0.5 block truncate text-xl font-bold text-[#1D2630] dark:text-white">
                  {typeof stat.value === "number" ? stat.value.toLocaleString("vi-VN") : stat.value}
                </span>
              </span>
            </div>
          )
        })}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DBE0E5]/70 px-4 py-3.5 dark:border-[#3E4853]">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#1D2630] dark:text-white">
            <Building2 className="size-4 text-[#4680FF]" />
            Danh sách nhà cung cấp
            <span className="rounded-full bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-bold text-[#4680FF]">
              {providers.length}
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                confirmAction(
                  "Đồng bộ số dư nhà cung cấp?",
                  "Số dư của tất cả nhà cung cấp đang hoạt động sẽ được cập nhật từ API.",
                  "Đồng bộ",
                  syncBalances
                )
              }
              disabled={syncing || providers.length === 0}
              className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3.5 text-[12.5px] font-semibold text-[#1D2630] hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:text-white"
            >
              <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Đang đồng bộ..." : "Đồng bộ số dư"}
            </button>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
            >
              <Plus className="size-3.5" />
              Thêm nhà cung cấp
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <Spin size="large" />
            </div>
          ) : providers.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-4 text-center">
              <Building2 className="mb-3 size-10 text-[#8996A4]/50" />
              <p className="text-sm font-bold text-[#1D2630] dark:text-white">Chưa có nhà cung cấp nào</p>
              <p className="mt-1 text-[12px] text-[#8996A4]">Thêm nhà cung cấp đầu tiên để kết nối API</p>
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12px] font-semibold text-white"
              >
                <Plus className="size-3.5" />
                Thêm nhà cung cấp
              </button>
            </div>
          ) : (
            <table className="w-full min-w-[900px] text-left text-[12.5px]">
              <thead className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                <tr>
                  <th className="px-4 py-3">Nhà cung cấp / Domain</th>
                  <th className="px-4 py-3 text-center">Tiền tệ</th>
                  <th className="px-4 py-3 text-center">Tỷ giá</th>
                  <th className="px-4 py-3 text-center">Loại giá</th>
                  <th className="px-4 py-3 text-right">Số dư</th>
                  <th className="px-4 py-3 text-center">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                {providers.map((provider) => (
                  <tr key={provider.id} className="hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {provider.favicon_url ? (
                          <Image
                            src={provider.favicon_url}
                            alt=""
                            width={32}
                            height={32}
                            unoptimized
                            className="size-8 shrink-0 rounded-lg border border-[#DBE0E5] object-contain dark:border-[#3E4853]"
                            onError={(event) => {
                              event.currentTarget.style.display = "none"
                            }}
                          />
                        ) : (
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#4680FF]/10 text-[#4680FF]">
                            <Server className="size-4" />
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate font-bold text-[#1D2630] dark:text-white">{provider.name}</span>
                          <span className="block max-w-[330px] truncate text-[10.5px] text-[#8996A4]" title={provider.domain}>
                            {provider.domain}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        provider.currency === "USD"
                          ? "bg-[#06B6D4]/10 text-[#0891B2]"
                          : "bg-[#2CA87F]/10 text-[#21976C]"
                      }`}>
                        {provider.currency}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-[11px] text-[#5B6B79] dark:text-[#8996A4]">
                      {provider.currency === "USD" && provider.exchange_rate
                        ? `1 USD = ${Number(provider.exchange_rate).toLocaleString("vi-VN")} VND`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="rounded-md bg-[#64748B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#64748B] dark:text-[#CBD5E1]">
                        {provider.pricing_type === "per_1000" ? "Rate/1000" : "Rate/1"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono font-bold text-[#1D2630] dark:text-white">
                        {formatBalance(provider.balance, provider.currency)}
                      </span>
                      {provider.currency === "USD" && provider.exchange_rate && (
                        <span className="mt-0.5 block text-[10px] text-[#8996A4]">
                          ≈ {formatVnd(provider.balance_vnd)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        provider.is_active
                          ? "bg-[#2CA87F]/10 text-[#21976C]"
                          : "bg-[#DC2626]/10 text-[#DC2626]"
                      }`}>
                        {provider.is_active ? "Hoạt động" : "Tạm dừng"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Test kết nối"
                          disabled={testingId === provider.id || deletingId === provider.id}
                          onClick={() => void testConnection(provider)}
                          className="inline-flex size-8 items-center justify-center rounded-lg bg-[#E9F0FF] text-[#4680FF] hover:bg-[#4680FF] hover:text-white disabled:opacity-50 dark:bg-[#4680FF]/20"
                        >
                          <PlugZap className="size-4" />
                        </button>
                        <button
                          type="button"
                          title="Sửa"
                          disabled={deletingId === provider.id}
                          onClick={() => void openEditForm(provider)}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-[#DBE0E5] text-[#5B6B79] hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:text-[#8996A4]"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Xóa"
                          disabled={deletingId === provider.id}
                          onClick={() =>
                            confirmAction(
                              "Xác nhận xóa",
                              "Bạn có chắc chắn muốn xóa nhà cung cấp này? Hành động này không thể hoàn tác.",
                              "Xóa",
                              () => deleteProvider(provider),
                              true
                            )
                          }
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-[#DBE0E5] text-[#DC2626] hover:border-[#DC2626] hover:bg-[#DC2626]/5 disabled:opacity-50 dark:border-[#3E4853]"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <Modal
        open={formOpen}
        onCancel={() => {
          if (!saving) setFormOpen(false)
        }}
        centered
        mask={{ closable: !saving }}
        title={editingProvider ? "Sửa nhà cung cấp" : "Thêm nhà cung cấp"}
        footer={null}
        destroyOnHidden
      >
        <form onSubmit={handleSave} className="space-y-3.5 pt-2">
          <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
            {editingProvider ? "Chỉnh sửa thông tin nhà cung cấp" : "Thêm nhà cung cấp dịch vụ SMM mới"}
          </p>
          <label className="block text-[12.5px] font-semibold">
            Tên nhà cung cấp <span className="text-red-500">*</span>
            <input
              type="text"
              required
              maxLength={255}
              value={fields.name}
              onChange={(event) => setFields((current) => ({ ...current, name: event.target.value }))}
              placeholder="Ví dụ: TuongTacSale"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>
          <label className="block text-[12.5px] font-semibold">
            Domain API <span className="text-red-500">*</span>
            <input
              type="text"
              required
              maxLength={255}
              value={fields.domain}
              onChange={(event) => setFields((current) => ({ ...current, domain: event.target.value }))}
              placeholder="https://tuongtacsale.com/api/v2"
              className={`${FIELD_CLASS} mt-1`}
            />
            <span className="mt-1 block text-[10.5px] font-normal text-[#8996A4]">
              Domain API của nhà cung cấp (ví dụ: https://tuongtacsale.com/api/v2)
            </span>
          </label>
          <label className="block text-[12.5px] font-semibold">
            API Key <span className="text-red-500">*</span>
            <input
              type="text"
              required
              value={fields.api_key}
              onChange={(event) => setFields((current) => ({ ...current, api_key: event.target.value }))}
              placeholder="API Key từ nhà cung cấp"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-[12.5px] font-semibold">
              Loại tiền tệ <span className="text-red-500">*</span>
              <select
                required
                value={fields.currency}
                onChange={(event) => {
                  const currency = event.target.value as ProviderFields["currency"]
                  setFields((current) => ({
                    ...current,
                    currency,
                    exchange_rate: currency === "VND" ? "" : current.exchange_rate,
                  }))
                }}
                className={`${FIELD_CLASS} mt-1`}
              >
                <option value="USD">USD (Đô la Mỹ)</option>
                <option value="VND">VND (Việt Nam Đồng)</option>
              </select>
            </label>
            {fields.currency === "USD" && (
              <label className="block text-[12.5px] font-semibold">
                Tỷ giá (1 USD = ? VND) <span className="text-red-500">*</span>
                <input
                  type="number"
                  required
                  min={0.01}
                  step={0.01}
                  value={fields.exchange_rate}
                  onChange={(event) => setFields((current) => ({ ...current, exchange_rate: event.target.value }))}
                  placeholder="25000"
                  className={`${FIELD_CLASS} mt-1`}
                />
              </label>
            )}
          </div>
          <label className="block text-[12.5px] font-semibold">
            Loại tính giá <span className="text-red-500">*</span>
            <select
              required
              value={fields.pricing_type}
              onChange={(event) => setFields((current) => ({
                ...current,
                pricing_type: event.target.value as ProviderFields["pricing_type"],
              }))}
              className={`${FIELD_CLASS} mt-1`}
            >
              <option value="per_1000">Trên 1000 đơn vị (Rate = giá cho 1000 đơn vị)</option>
              <option value="per_1">Trên 1 đơn vị (Rate = giá cho 1 đơn vị)</option>
            </select>
            <span className="mt-1 block text-[10.5px] font-normal text-[#8996A4]">
              Cách nhà cung cấp tính giá: trên 1000 đơn vị hoặc trên 1 đơn vị
            </span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold">
            <input
              type="checkbox"
              checked={fields.is_active}
              onChange={(event) => setFields((current) => ({ ...current, is_active: event.target.checked }))}
              className="size-4 accent-[#4680FF]"
            />
            Kích hoạt nhà cung cấp
          </label>
          <div className="flex justify-end gap-2 border-t border-[#DBE0E5]/70 pt-3 dark:border-[#3E4853]">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="h-9 rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold dark:border-[#3E4853]"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white disabled:opacity-55"
            >
              {saving ? "Đang lưu..." : editingProvider ? "Cập nhật" : "Lưu"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
