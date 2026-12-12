"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Modal, Progress, Spin } from "antd"
import { ArrowLeft, Download, Pencil, Search } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface Option { id: number; name: string }
interface PlatformOption extends Option { icon_url: string | null }

interface ApiService {
  service: number | string
  name: string
  rate: number | string
  min?: number | string
  max?: number | string
  type?: string
  refill?: boolean
  cancel?: boolean
  desc?: string
  description?: string
}

interface Row {
  id: string
  apiName: string
  name: string
  desc: string
  rate: number
  min: string
  max: string
  type: string
  refill: boolean
  cancel: boolean
  checked: boolean
}

interface Group {
  apiName: string
  name: string
  services: Row[]
}

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const CARD = "rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]"
const nf = new Intl.NumberFormat("vi-VN")
const BATCH_SIZE = 50
const strip = (h: string) => h.replace(/<[^>]+>/g, "").trim()

export default function AdminServiceImportPage() {
  const router = useRouter()
  const messageApi = useNotify()
  const [providers, setProviders] = React.useState<Option[]>([])
  const [platforms, setPlatforms] = React.useState<PlatformOption[]>([])
  const [providerId, setProviderId] = React.useState("")
  const [platformId, setPlatformId] = React.useState("")
  const [loadingMeta, setLoadingMeta] = React.useState(true)
  const [fetching, setFetching] = React.useState(false)
  const [groups, setGroups] = React.useState<Group[] | null>(null)
  const [meta, setMeta] = React.useState({ currency: "VND", rate: 1, pricing: "per_1000" })
  const [search, setSearch] = React.useState("")
  const [importing, setImporting] = React.useState(false)
  const [progress, setProgress] = React.useState({ percent: 0, text: "" })
  const [descEdit, setDescEdit] = React.useState<{ g: number; s: number; value: string } | null>(null)
  const [editing, setEditing] = React.useState<{ kind: "cat" | "svc"; g: number; s: number; value: string } | null>(null)

  React.useEffect(() => {
    laravelApiFetch("/admin/services/import-meta")
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) {
          messageApi.error(data.error || "Không thể tải dữ liệu.")
          router.replace("/admin/services")
          return
        }
        setProviders(data.providers || [])
        setPlatforms(data.platforms || [])
      })
      .catch((e: unknown) => messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ."))
      .finally(() => setLoadingMeta(false))
  }, [messageApi, router])

  async function fetchServices(e: React.FormEvent) {
    e.preventDefault()
    if (!providerId || !platformId) return messageApi.warning("Vui lòng chọn nhà cung cấp và nền tảng")
    setFetching(true)
    setGroups(null)
    try {
      const res = await laravelApiFetch("/admin/services/import-from-api/fetch", {
        method: "POST",
        body: JSON.stringify({ provider_id: Number(providerId), platform_id: Number(platformId) }),
      })
      const data = await res.json()
      if (!res.ok || data.status !== "success") {
        const first = data.errors ? Object.values(data.errors as Record<string, string[]>).flat().join(", ") : ""
        throw new Error(first || data.message || "Đã có lỗi xảy ra")
      }
      setMeta({
        currency: data.data.provider_currency || "VND",
        rate: parseFloat(data.data.provider_exchange_rate) || 1,
        pricing: data.data.provider_pricing_type || "per_1000",
      })
      const list: Group[] = (data.data.categories as { name: string; services: ApiService[] }[]).map((c) => ({
        apiName: c.name,
        name: c.name,
        services: c.services.map((s) => ({
          id: String(s.service ?? ""),
          apiName: s.name || "",
          name: s.name || "",
          desc: s.desc || s.description || "",
          rate: parseFloat(String(s.rate || 0)),
          min: String(s.min || "0"),
          max: String(s.max || "0"),
          type: s.type || "Default",
          refill: !!s.refill,
          cancel: !!s.cancel,
          checked: false,
        })),
      }))
      setGroups(list)
      messageApi.success(`Tìm thấy ${data.data.categories_count || 0} danh mục và ${data.data.services_count || 0} dịch vụ`)
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Đã có lỗi xảy ra")
    } finally {
      setFetching(false)
    }
  }

  const patchService = (g: number, s: number, patch: Partial<Row>) =>
    setGroups((cur) =>
      cur?.map((grp, gi) => (gi !== g ? grp : { ...grp, services: grp.services.map((r, si) => (si === s ? { ...r, ...patch } : r)) })) ?? null
    )
  const setGroupChecked = (g: number, v: boolean) =>
    setGroups((cur) => cur?.map((grp, gi) => (gi !== g ? grp : { ...grp, services: grp.services.map((r) => ({ ...r, checked: v })) })) ?? null)
  const setAll = (v: boolean) =>
    setGroups((cur) => cur?.map((grp) => ({ ...grp, services: grp.services.map((r) => ({ ...r, checked: v })) })) ?? null)

  const selectedCount = groups?.reduce((n, g) => n + g.services.filter((s) => s.checked).length, 0) ?? 0

  function priceText(rate: number) {
    const r = meta.pricing === "per_1" ? rate * 1000 : rate
    if (meta.currency === "USD") return `$${r.toFixed(2)} (${nf.format(Math.round(r * meta.rate))}đ)`
    return `${nf.format(Math.round(r))}đ`
  }

  function commitEdit() {
    if (!editing) return
    const v = editing.value.trim()
    if (v) {
      if (editing.kind === "cat") setGroups((cur) => cur?.map((g, gi) => (gi === editing.g ? { ...g, name: v } : g)) ?? null)
      else patchService(editing.g, editing.s, { name: v })
    }
    setEditing(null)
  }

  async function startImport() {
    if (!groups) return
    const chosen = groups
      .map((g) => ({ ...g, services: g.services.filter((s) => s.checked) }))
      .filter((g) => g.services.length > 0)
    if (chosen.length === 0) return messageApi.warning("Vui lòng chọn ít nhất một dịch vụ")

    const flat: { json: string; name: string; apiName: string }[] = []
    chosen.forEach((g) =>
      g.services.forEach((s) =>
        flat.push({
          json: JSON.stringify({ service: s.id, name: s.name, api_name: s.apiName, category: g.apiName, desc: s.desc }),
          name: s.name,
          apiName: s.apiName,
        })
      )
    )

    const totalBatches = Math.ceil(flat.length / BATCH_SIZE)
    let imported = 0
    let skipped = 0
    let importedCats = 0
    setImporting(true)
    try {
      for (let b = 0; b < totalBatches; b++) {
        setProgress({ percent: Math.round((b / totalBatches) * 100), text: `Đang xử lý lô ${b + 1}/${totalBatches}...` })
        const slice = flat.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE)
        const fd = new FormData()
        fd.append("provider_id", providerId)
        fd.append("platform_id", platformId)
        if (b === 0) {
          chosen.forEach((g) => {
            fd.append("categories[]", g.apiName)
            fd.append("category_names[]", g.name)
            fd.append("category_api_names[]", g.apiName)
          })
        }
        slice.forEach((s) => {
          fd.append("services[]", s.json)
          fd.append("service_names[]", s.name)
          fd.append("service_api_names[]", s.apiName)
        })
        fd.append("batch_index", String(b))
        fd.append("is_batch", "1")

        const res = await laravelApiFetch("/admin/services/import-from-api/process", { method: "POST", body: fd })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || data.status === "error") {
          const first = data.errors ? Object.values(data.errors as Record<string, string[]>).flat().join(", ") : ""
          throw new Error(`${first || data.message || "Đã có lỗi xảy ra"}. Đã import: ${imported} dịch vụ`)
        }
        if (b === 0) importedCats = data.data?.imported_categories || 0
        imported += data.data?.imported_services || 0
        skipped += data.data?.skipped_services || 0
      }
      setProgress({ percent: 100, text: "Hoàn thành!" })
      messageApi.success(`Import thành công! Đã tạo ${importedCats} danh mục và ${imported} dịch vụ. Bỏ qua: ${skipped} dịch vụ (đã tồn tại).`)
      setTimeout(() => router.push("/admin/services"), 1200)
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Đã có lỗi xảy ra")
      setImporting(false)
    }
  }

  const q = search.trim().toLowerCase()
  const matches = (r: Row) => !q || `${r.id} ${r.name} ${r.desc}`.toLowerCase().includes(q)

  return (
    <AdminLayout>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Nhập dịch vụ từ API</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Chọn nhà cung cấp và nền tảng để lấy danh sách dịch vụ</p>
        </div>
        <Link href="/admin/services" className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3.5 text-[12.5px] font-semibold dark:border-[#3E4853] dark:text-white">
          <ArrowLeft className="size-4" /> Quay lại
        </Link>
      </div>

      <Spin spinning={loadingMeta}>
        <form onSubmit={fetchServices} className={`${CARD} mb-4 grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto]`}>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold dark:text-white">Nhà cung cấp <span className="text-[#EF4444]">*</span></label>
            <select className={FIELD} value={providerId} onChange={(e) => setProviderId(e.target.value)}>
              <option value="">— Chọn nhà cung cấp —</option>
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold dark:text-white">Nền tảng <span className="text-[#EF4444]">*</span></label>
            <select className={FIELD} value={platformId} onChange={(e) => setPlatformId(e.target.value)}>
              <option value="">— Chọn nền tảng —</option>
              {platforms.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={fetching || importing} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white disabled:opacity-60">
              <Search className="size-4" /> {fetching ? "Đang tải..." : "Lấy dịch vụ"}
            </button>
          </div>
        </form>
      </Spin>

      {fetching && (
        <div className={`${CARD} p-10 text-center text-[13px] text-[#5B6B79]`}><Spin /> <div className="mt-2">Đang tải dịch vụ từ API...</div></div>
      )}

      {groups && (
        <section className={CARD}>
          <div className="flex flex-wrap items-center gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853]">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-[#8996A4]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm kiếm dịch vụ..." className={`${FIELD} pl-9`} />
            </div>
            <button type="button" onClick={() => setAll(true)} className="h-9.5 rounded-xl border border-[#DBE0E5] px-3 text-[12.5px] font-semibold dark:border-[#3E4853] dark:text-white">Chọn tất cả</button>
            <button type="button" onClick={() => setAll(false)} className="h-9.5 rounded-xl border border-[#DBE0E5] px-3 text-[12.5px] font-semibold dark:border-[#3E4853] dark:text-white">Bỏ chọn</button>
            <span className="text-[12.5px] font-semibold text-[#4680FF]">Đã chọn: {selectedCount}</span>
            <button type="button" onClick={startImport} disabled={importing || selectedCount === 0} className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white disabled:opacity-50">
              <Download className="size-4" /> Import dịch vụ
            </button>
          </div>

          {importing && (
            <div className="border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853]">
              <Progress percent={progress.percent} status="active" />
              <div className="mt-1 text-[12px] text-[#5B6B79]">{progress.text}</div>
            </div>
          )}

          {groups.length === 0 && (
            <div className="p-10 text-center text-[13px] text-[#5B6B79]">Không tìm thấy dịch vụ nào phù hợp với nền tảng đã chọn.</div>
          )}

          {groups.map((g, gi) => {
            const visible = g.services.map((r, si) => ({ r, si })).filter(({ r }) => matches(r))
            if (visible.length === 0) return null
            const checked = g.services.filter((s) => s.checked).length
            return (
              <div key={g.apiName} className="border-b border-[#DBE0E5]/70 last:border-0 dark:border-[#3E4853]">
                <div className="flex items-center gap-3 bg-[#F8FAFC] px-4 py-2.5 dark:bg-[#131920]">
                  <input
                    type="checkbox"
                    checked={checked === g.services.length}
                    ref={(el) => { if (el) el.indeterminate = checked > 0 && checked < g.services.length }}
                    onChange={(e) => setGroupChecked(gi, e.target.checked)}
                  />
                  {editing?.kind === "cat" && editing.g === gi ? (
                    <input
                      autoFocus
                      className={`${FIELD} max-w-sm`}
                      value={editing.value}
                      onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                      onBlur={commitEdit}
                      onKeyDown={(e) => e.key === "Enter" && commitEdit()}
                    />
                  ) : (
                    <button type="button" title="Click để sửa tên" onClick={() => setEditing({ kind: "cat", g: gi, s: 0, value: g.name })} className="text-left text-[13px] font-semibold dark:text-white">
                      {g.name}
                    </button>
                  )}
                  <span className="rounded-full bg-[#4680FF] px-2 py-0.5 text-[10.5px] font-semibold text-white">{g.services.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-[12.5px]">
                    <thead>
                      <tr className="text-[11.5px] text-[#5B6B79]">
                        <th className="w-10 px-4 py-2" />
                        <th className="px-2 py-2">ID</th>
                        <th className="px-2 py-2">Tên dịch vụ</th>
                        <th className="px-2 py-2">Mô tả</th>
                        <th className="px-2 py-2">Giá</th>
                        <th className="px-2 py-2">Min/Max</th>
                        <th className="px-2 py-2">BH/Hủy</th>
                      </tr>
                    </thead>
                    <tbody className="dark:text-white">
                      {visible.map(({ r, si }) => (
                        <tr key={`${r.id}-${si}`} className="border-t border-[#DBE0E5]/50 dark:border-[#3E4853]">
                          <td className="px-4 py-2"><input type="checkbox" checked={r.checked} onChange={(e) => patchService(gi, si, { checked: e.target.checked })} /></td>
                          <td className="px-2 py-2"><span className="rounded bg-[#F1F3F5] px-1.5 py-0.5 text-[11px] dark:bg-[#131920]">{r.id}</span></td>
                          <td className="px-2 py-2">
                            {editing?.kind === "svc" && editing.g === gi && editing.s === si ? (
                              <input
                                autoFocus
                                className={FIELD}
                                value={editing.value}
                                onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                                onBlur={commitEdit}
                                onKeyDown={(e) => e.key === "Enter" && commitEdit()}
                              />
                            ) : (
                              <button type="button" title="Click để sửa tên" onClick={() => setEditing({ kind: "svc", g: gi, s: si, value: r.name })} className="text-left font-semibold">
                                {r.name}
                              </button>
                            )}
                          </td>
                          <td className="max-w-[200px] px-2 py-2">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-[11.5px] text-[#8996A4]" title={strip(r.desc).slice(0, 200)}>
                                {r.desc ? strip(r.desc).slice(0, 40) + (strip(r.desc).length > 40 ? "…" : "") : "Không có mô tả"}
                              </span>
                              <button type="button" title="Sửa mô tả" onClick={() => setDescEdit({ g: gi, s: si, value: r.desc })} className="rounded border border-[#DBE0E5] p-1 dark:border-[#3E4853]">
                                <Pencil className="size-3" />
                              </button>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2 text-[#5B6B79]">{priceText(r.rate)}</td>
                          <td className="whitespace-nowrap px-2 py-2 text-[#5B6B79]">{r.min}/{r.max}</td>
                          <td className="px-2 py-2">
                            {r.refill && <span className="mr-1 rounded bg-[#2CA87F]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#2CA87F]">BH</span>}
                            {r.cancel && <span className="rounded bg-[#EF4444]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#EF4444]">Hủy</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </section>
      )}

      <Modal
        open={descEdit !== null}
        title="Sửa mô tả dịch vụ"
        width={640}
        onCancel={() => setDescEdit(null)}
        onOk={() => {
          if (descEdit) patchService(descEdit.g, descEdit.s, { desc: descEdit.value })
          setDescEdit(null)
        }}
        okText="Lưu"
        cancelText="Hủy"
        destroyOnHidden
      >
        <textarea
          rows={10}
          className={`${FIELD} h-auto py-2 font-mono`}
          value={descEdit?.value ?? ""}
          onChange={(e) => descEdit && setDescEdit({ ...descEdit, value: e.target.value })}
          placeholder="Nhập mô tả..."
        />
      </Modal>
    </AdminLayout>
  )
}
