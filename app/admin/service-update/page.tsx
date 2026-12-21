"use client"

import * as React from "react"
import { Spin } from "antd"
import { ArrowDown, ArrowUp, ArrowRight, Plus, RefreshCw, Trash2 } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

type Data = Record<string, unknown>

interface LogRow {
  id: number
  log_type: "service" | "product" | "product_category"
  action: "added" | "updated" | "deleted"
  created_at: string | null
  provider_name: string | null
  category_name: string
  entity_id: string | null
  name: string
  change_types: string[]
  old_data: Data
  new_data: Data
}

interface Option {
  id: number
  name: string
}

interface CategoryOption {
  id: number
  platform_id: number
  label: string
}

interface Pagination {
  current_page: number
  last_page: number
  total: number
}

interface Response {
  logs?: LogRow[]
  providers?: Option[]
  platforms?: Option[]
  categories?: CategoryOption[]
  product_categories?: Option[]
  pagination?: Pagination
  error?: string
}

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

const nf = new Intl.NumberFormat("vi-VN")
const num = (v: unknown) => nf.format(Number(v ?? 0))
const money = (v: unknown) => `${num(v)}₫`
const trunc = (v: unknown, n = 40) => {
  const s = String(v ?? "-")
  return s.length > n ? `${s.slice(0, n)}...` : s
}

const BADGE = "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  const map: Record<string, string> = {
    success: "bg-[#2CA87F]/10 text-[#2CA87F]",
    danger: "bg-[#EF4444]/10 text-[#EF4444]",
    warning: "bg-[#F59E0B]/10 text-[#B45309]",
    info: "bg-[#06B6D4]/10 text-[#0891B2]",
    primary: "bg-[#4680FF]/10 text-[#4680FF]",
    secondary: "bg-[#8996A4]/15 text-[#5B6B79]",
  }
  return <span className={`${BADGE} ${map[color]}`}>{children}</span>
}

function Diff({ label, old, children }: { label: string; old: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] text-[#8996A4]">{label}:</div>
      <div className="flex flex-col text-[12px]">
        <span className="text-[#8996A4] line-through">{old}</span>
        {children}
      </div>
    </div>
  )
}

function YesNo({ label, o, n }: { label: string; o: unknown; n: unknown }) {
  return (
    <div>
      <div className="text-[11px] text-[#8996A4]">{label}:</div>
      <div className="flex items-center gap-1">
        <Badge color={o ? "danger" : "success"}>{o ? "Có" : "Không"}</Badge>
        <ArrowRight className="size-3 text-[#8996A4]" />
        <Badge color={n ? "success" : "danger"}>{n ? "Có" : "Không"}</Badge>
      </div>
    </div>
  )
}

function ActionBadges({ log }: { log: LogRow }) {
  const ct = log.change_types || []
  const t = log.log_type
  if (log.action === "added") {
    return (
      <Badge color="success">
        <Plus className="size-3" />
        {t === "product" ? "Sản phẩm mới" : t === "product_category" ? "Danh mục mới" : "Dịch vụ mới"}
      </Badge>
    )
  }
  if (log.action === "deleted") {
    return (
      <Badge color="danger">
        <Trash2 className="size-3" />
        {t === "product" ? "Xóa SP" : t === "product_category" ? "Xóa Danh mục" : "Xóa dịch vụ"}
      </Badge>
    )
  }
  return (
    <div className="flex flex-col items-start gap-1">
      {t === "product" && <Badge color="primary">Thay đổi SP</Badge>}
      {t === "product_category" && <Badge color="info">Thay đổi DM</Badge>}
      {ct.includes("price_increased") && <Badge color="danger"><ArrowUp className="size-3" />Tăng giá</Badge>}
      {ct.includes("price_decreased") && <Badge color="success"><ArrowDown className="size-3" />Giảm giá</Badge>}
      {ct.includes("name_changed") && <Badge color="info">Đổi tên</Badge>}
      {ct.includes("status_changed") && <Badge color="warning">Trạng thái</Badge>}
      {(ct.includes("image_changed") || ct.includes("icon_changed")) && <Badge color="secondary">Hình ảnh</Badge>}
      {t === "service" && ct.includes("refill_changed") && <Badge color="success">Refill</Badge>}
      {t === "service" && ct.includes("cancel_changed") && <Badge color="danger">Cancel</Badge>}
    </div>
  )
}

function Details({ log }: { log: LogRow }) {
  const ct = log.change_types || []
  const o = log.old_data || {}
  const n = log.new_data || {}
  const a = log.action
  const upd = a === "updated"
  const blocks: React.ReactNode[] = []

  if (a === "added" && n.rate !== undefined)
    blocks.push(<div key="r"><div className="text-[11px] text-[#8996A4]">Giá:</div><span className="text-[12px] font-semibold text-[#2CA87F]">{money(n.rate)}</span></div>)
  else if (upd && (ct.includes("price_increased") || ct.includes("price_decreased"))) {
    const up = ct.includes("price_increased")
    blocks.push(
      <Diff key="r" label="Giá" old={money(o.rate)}>
        <span className={`inline-flex items-center gap-1 font-semibold ${up ? "text-[#EF4444]" : "text-[#2CA87F]"}`}>
          {up ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
          {money(n.rate)}
        </span>
      </Diff>
    )
  } else if (a === "deleted" && o.rate !== undefined)
    blocks.push(<div key="r"><div className="text-[11px] text-[#8996A4]">Giá:</div><span className="text-[12px] text-[#8996A4]">{money(o.rate)}</span></div>)

  if (upd && ct.includes("min_changed"))
    blocks.push(<Diff key="min" label="Min" old={num(o.min)}><span className="font-semibold text-[#B45309]">{num(n.min)}</span></Diff>)
  if (upd && ct.includes("max_changed"))
    blocks.push(<Diff key="max" label="Max" old={num(o.max)}><span className="font-semibold text-[#B45309]">{num(n.max)}</span></Diff>)

  if (a === "added" && (n.min !== undefined || n.max !== undefined))
    blocks.push(<div key="mm"><div className="text-[11px] text-[#8996A4]">Min-Max:</div><span className="text-[12px]">{num(n.min)} - {num(n.max)}</span></div>)
  else if (upd && ct.includes("min_max_changed") && !ct.includes("min_changed") && !ct.includes("max_changed"))
    blocks.push(<Diff key="mm" label="Min-Max" old={`${num(o.min)} - ${num(o.max)}`}><span className="font-semibold text-[#B45309]">{num(n.min)} - {num(n.max)}</span></Diff>)
  else if (a === "deleted" && (o.min !== undefined || o.max !== undefined))
    blocks.push(<div key="mm"><div className="text-[11px] text-[#8996A4]">Min-Max:</div><span className="text-[12px] text-[#8996A4]">{num(o.min)} - {num(o.max)}</span></div>)

  if (upd && ct.includes("name_changed"))
    blocks.push(<Diff key="nm" label="Tên dịch vụ" old={trunc(o.name)}><span className="font-semibold text-[#0891B2]">{trunc(n.name)}</span></Diff>)
  if (upd && ct.includes("api_service_name_changed"))
    blocks.push(<Diff key="api" label="Tên API" old={trunc(o.api_service_name)}><span className="font-semibold text-[#0891B2]">{trunc(n.api_service_name)}</span></Diff>)
  if (upd && ct.includes("desc_changed"))
    blocks.push(<div key="desc"><div className="text-[11px] text-[#8996A4]">Mô tả:</div><span className="text-[11px] text-[#8996A4]">Đã thay đổi</span></div>)
  if (upd && ct.includes("type_changed"))
    blocks.push(<Diff key="type" label="Loại dịch vụ" old={String(o.type ?? "-")}><span className="font-semibold text-[#5B6B79]">{String(n.type ?? "-")}</span></Diff>)
  if (upd && ct.includes("refill_changed")) blocks.push(<YesNo key="rf" label="Refill" o={o.refill} n={n.refill} />)
  if (upd && ct.includes("cancel_changed")) blocks.push(<YesNo key="cc" label="Cancel" o={o.cancel} n={n.cancel} />)
  if (upd && ct.includes("dripfeed_changed")) blocks.push(<YesNo key="df" label="Dripfeed" o={o.dripfeed} n={n.dripfeed} />)
  if (upd && ct.includes("status_changed")) blocks.push(<YesNo key="st" label="Trạng thái" o={o.is_active} n={n.is_active} />)

  if (blocks.length === 0) return <span className="text-[#8996A4]">-</span>
  return <div className="flex flex-col gap-2">{blocks}</div>
}

export default function AdminServiceUpdatePage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [logs, setLogs] = React.useState<LogRow[]>([])
  const [deletingAll, setDeletingAll] = React.useState(false)
  const [providers, setProviders] = React.useState<Option[]>([])
  const [platforms, setPlatforms] = React.useState<Option[]>([])
  const [categories, setCategories] = React.useState<CategoryOption[]>([])
  const [productCategories, setProductCategories] = React.useState<Option[]>([])
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [refreshVersion, setRefreshVersion] = React.useState(0)

  const [filters, setFilters] = React.useState({
    log_type: "",
    provider_id: "",
    platform_id: "",
    category_id: "",
    product_category_id: "",
    action: "",
    per_page: "20",
  })
  const [page, setPage] = React.useState(1)

  const setFilter = (key: keyof typeof filters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value, ...(key === "platform_id" ? { category_id: "" } : {}) }))
    setPage(1)
  }

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v))

    laravelApiFetch(`/admin/service-update?${params.toString()}`)
      .then(async (response) => {
        const data = (await response.json()) as Response
        if (!response.ok) throw new Error(data.error || "Không thể tải lịch sử cập nhật.")
        if (!active) return
        setLogs(data.logs || [])
        setProviders(data.providers || [])
        setPlatforms(data.platforms || [])
        setCategories(data.categories || [])
        setProductCategories(data.product_categories || [])
        setPagination(data.pagination || null)
      })
      .catch((e: unknown) => {
        if (active) messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [messageApi, filters, page, refreshVersion])

  const visibleCategories = filters.platform_id
    ? categories.filter((c) => String(c.platform_id) === filters.platform_id)
    : categories
  const showServiceFilters = filters.log_type === "" || filters.log_type === "service"
  const showProductFilters = filters.log_type === "product" || filters.log_type === "product_category"

  function confirmDeleteAll() {
    const hasFilter = Boolean(
      filters.log_type ||
        filters.provider_id ||
        filters.platform_id ||
        filters.category_id ||
        filters.product_category_id ||
        filters.action
    )
    const msg = hasFilter
      ? "Bạn có chắc chắn muốn xóa toàn bộ lịch sử cập nhật theo bộ lọc đang chọn? Hành động này không thể hoàn tác."
      : "Bạn có chắc chắn muốn xóa TẤT CẢ lịch sử cập nhật dịch vụ? Hành động này không thể hoàn tác."

    const runDelete = async () => {
      setDeletingAll(true)
      try {
        const res = await laravelApiFetch("/admin/service-update/delete-all", {
          method: "POST",
          body: JSON.stringify({
            log_type: filters.log_type || undefined,
            provider_id: filters.provider_id || undefined,
            platform_id: filters.platform_id || undefined,
            category_id: filters.category_id || undefined,
            product_category_id: filters.product_category_id || undefined,
            action: filters.action || undefined,
          }),
        })
        const data = (await res.json()) as { message?: string; error?: string }
        if (!res.ok) throw new Error(data.error || data.message || "Không thể xóa lịch sử cập nhật.")
        messageApi.success(data.message || "Đã xóa tất cả lịch sử cập nhật!")
        setPage(1)
        setRefreshVersion((v) => v + 1)
      } catch (e) {
        messageApi.error(e instanceof Error ? e.message : "Không thể xóa lịch sử cập nhật.")
      } finally {
        setDeletingAll(false)
      }
    }

    if (!confirmModal) {
      if (window.confirm(msg)) void runDelete()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa tất cả lịch sử",
      content: msg,
      okText: "Xóa tất cả",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: runDelete,
    })
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Lịch sử cập nhật dịch vụ</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Theo dõi thay đổi giá, số lượng và trạng thái dịch vụ / sản phẩm
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(pagination?.total ?? logs.length) > 0 && (
            <button
              type="button"
              disabled={deletingAll}
              onClick={confirmDeleteAll}
              className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#EF4444] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#DC2626] disabled:opacity-60"
            >
              <Trash2 className="size-4" />
              {deletingAll ? "Đang xóa..." : "Xóa tất cả"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setRefreshVersion((v) => v + 1)}
            className="inline-flex h-9.5 items-center rounded-xl border border-[#DBE0E5] px-3 dark:border-[#3E4853] dark:text-white"
            title="Làm mới"
          >
            <RefreshCw className="size-4" />
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="grid gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853] sm:grid-cols-2 lg:grid-cols-4">
          <select className={FIELD} value={filters.log_type} onChange={(e) => setFilter("log_type", e.target.value)}>
            <option value="">Tất cả loại</option>
            <option value="service">Dịch vụ</option>
            <option value="product">Sản phẩm</option>
            <option value="product_category">Danh mục SP</option>
          </select>
          {showServiceFilters && (
            <>
              <select className={FIELD} value={filters.provider_id} onChange={(e) => setFilter("provider_id", e.target.value)}>
                <option value="">Tất cả nhà cung cấp</option>
                {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select className={FIELD} value={filters.platform_id} onChange={(e) => setFilter("platform_id", e.target.value)}>
                <option value="">Tất cả nền tảng</option>
                {platforms.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select className={FIELD} value={filters.category_id} onChange={(e) => setFilter("category_id", e.target.value)}>
                <option value="">Tất cả danh mục</option>
                {visibleCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </>
          )}
          {showProductFilters && (
            <select className={FIELD} value={filters.product_category_id} onChange={(e) => setFilter("product_category_id", e.target.value)}>
              <option value="">Tất cả danh mục SP</option>
              {productCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
          <select className={FIELD} value={filters.action} onChange={(e) => setFilter("action", e.target.value)}>
            <option value="">Tất cả hành động</option>
            <option value="added">Dịch vụ mới</option>
            <option value="updated">Thay đổi</option>
            <option value="deleted">Xóa dịch vụ</option>
          </select>
          <select className={FIELD} value={filters.per_page} onChange={(e) => setFilter("per_page", e.target.value)}>
            {["10", "20", "50", "100"].map((n) => <option key={n} value={n}>{n} / trang</option>)}
          </select>
        </div>

        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#DBE0E5]/70 text-[11.5px] text-[#5B6B79] dark:border-[#3E4853] dark:text-[#8996A4]">
                  {["Thời gian", "Loại", "Nhà cung cấp", "Danh mục", "Service ID", "Tên dịch vụ", "Chi tiết thay đổi"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853] dark:text-white">
                {logs.length === 0 && !loading && (
                  <tr><td colSpan={7} className="py-12 text-center text-[#8996A4]">Chưa có lịch sử cập nhật</td></tr>
                )}
                {logs.map((log) => (
                  <tr key={log.id} className="align-top">
                    <td className="whitespace-nowrap px-4 py-3 text-[11.5px]">
                      {log.created_at?.split(" ").map((p, i) => <div key={i} className={i ? "text-[#8996A4]" : ""}>{p}</div>)}
                    </td>
                    <td className="px-4 py-3"><ActionBadges log={log} /></td>
                    <td className="px-4 py-3">{log.provider_name ? <Badge color="secondary">{log.provider_name}</Badge> : "-"}</td>
                    <td className="px-4 py-3">{log.category_name}</td>
                    <td className="px-4 py-3">{log.entity_id ? <Badge color="primary">{log.entity_id}</Badge> : "-"}</td>
                    <td className="max-w-[260px] px-4 py-3 font-medium">{log.name}</td>
                    <td className="px-4 py-3"><Details log={log} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Spin>

        {pagination && pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">
              Trang {pagination.current_page} / {pagination.last_page} ({nf.format(pagination.total)} bản ghi)
            </span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Trước</button>
              <button disabled={page >= pagination.last_page} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Sau</button>
            </div>
          </div>
        )}
      </section>
    </AdminLayout>
  )
}
