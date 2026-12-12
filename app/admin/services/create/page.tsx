"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Spin } from "antd"
import { ArrowLeft, Save } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface CategoryOpt { id: number; name: string; platform_name: string }
interface ProviderOpt { id: number; name: string; currency: string; is_manual: boolean }
interface LevelOpt { name: string; display_name: string; default_percent: number }
interface ApiService {
  service: number | string
  name: string
  rate: number | string
  min?: number | string
  max?: number | string
  type?: string
  refill?: boolean
  cancel?: boolean
  dripfeed?: boolean
  desc?: string
  description?: string
}
interface ApiCategory { name: string; services: ApiService[] }

const TYPES = [
  "Default", "Package", "Custom Comments", "Custom Comments Package", "Mentions Hashtag",
  "Mentions with Hashtags", "Mentions Custom List", "Mentions User Followers", "Mentions Media Likers",
  "Comment Likes", "Poll", "Comment Replies", "Invites from Groups", "Subscriptions", "Web Traffic", "SEO",
]

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const CARD = "rounded-2xl border border-[#DBE0E5] bg-white p-5 dark:border-[#3E4853] dark:bg-[#1D2630]"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"
const nf = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[13px] font-semibold text-[#1D2630] dark:text-white">
      <input type="checkbox" className="size-4" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

export default function AdminServiceCreatePage() {
  const router = useRouter()
  const messageApi = useNotify()
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [categories, setCategories] = React.useState<CategoryOpt[]>([])
  const [providers, setProviders] = React.useState<ProviderOpt[]>([])
  const [levels, setLevels] = React.useState<LevelOpt[]>([])

  const [providerId, setProviderId] = React.useState("")
  const [serviceId, setServiceId] = React.useState("")
  const [apiCategories, setApiCategories] = React.useState<ApiCategory[]>([])
  const [apiLoading, setApiLoading] = React.useState(false)
  const [apiFailed, setApiFailed] = React.useState(false)

  const [categoryId, setCategoryId] = React.useState("")
  const [name, setName] = React.useState("")
  const [customId, setCustomId] = React.useState("")
  const [iconType, setIconType] = React.useState("default")
  const [iconFile, setIconFile] = React.useState<File | null>(null)
  const [iconLink, setIconLink] = React.useState("")
  const [type, setType] = React.useState("Default")
  const [desc, setDesc] = React.useState("")
  const [originalRate, setOriginalRate] = React.useState("")
  const [rate, setRate] = React.useState("")
  const [min, setMin] = React.useState("1")
  const [max, setMax] = React.useState("1000")
  const [percents, setPercents] = React.useState<Record<string, string>>({})
  const [flags, setFlags] = React.useState({ dripfeed: false, enable_get_uid: false, enable_reaction: false, refill: false, cancel: false })
  const [isActive, setIsActive] = React.useState("1")

  const provider = providers.find((p) => String(p.id) === providerId)
  const isManual = !providerId || Boolean(provider?.is_manual)

  React.useEffect(() => {
    laravelApiFetch("/admin/services/create-meta")
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Không thể tải dữ liệu.")
        setCategories(data.categories || [])
        setProviders(data.providers || [])
        setLevels(data.levels || [])
        if (data.is_child_site) {
          messageApi.warning("Site con không có quyền thêm dịch vụ thủ công.")
          router.replace("/admin/services")
          return
        }
        const p: Record<string, string> = {}
        for (const l of (data.levels || []) as LevelOpt[]) p[l.name] = String(l.default_percent || 0)
        setPercents(p)
      })
      .catch((e: unknown) => messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ."))
      .finally(() => setLoading(false))
  }, [messageApi, router])

  React.useEffect(() => {
    setServiceId("")
    setApiCategories([])
    setApiFailed(false)
    if (isManual) return
    let active = true
    setApiLoading(true)
    laravelApiFetch("/admin/services/fetch-provider-categories", {
      method: "POST",
      body: JSON.stringify({ provider_id: Number(providerId) }),
    })
      .then(async (res) => {
        const data = await res.json()
        if (!active) return
        if (data.status === "success") setApiCategories(data.data.categories || [])
        else setApiFailed(true)
      })
      .catch(() => active && setApiFailed(true))
      .finally(() => active && setApiLoading(false))
    return () => {
      active = false
    }
  }, [providerId, isManual])

  function pickApiService(id: string) {
    setServiceId(id)
    if (!id) return
    for (const cat of apiCategories) {
      const s = cat.services.find((x) => String(x.service) === id)
      if (!s) continue
      setName(s.name || "")
      setOriginalRate(String(s.rate ?? ""))
      setRate(String(s.rate ?? ""))
      setMin(String(s.min || 1))
      setMax(String(s.max || 1000))
      setFlags((f) => ({ ...f, refill: !!s.refill, cancel: !!s.cancel, dripfeed: !!s.dripfeed }))
      const t = TYPES.find((x) => x.toLowerCase() === String(s.type || "Default").toLowerCase())
      setType(t || "Default")
      const d = s.desc || s.description
      if (d) setDesc(d)
      return
    }
  }

  const grouped = React.useMemo(() => {
    const m = new Map<string, CategoryOpt[]>()
    categories.forEach((c) => m.set(c.platform_name, [...(m.get(c.platform_name) || []), c]))
    return Array.from(m.entries())
  }, [categories])

  const baseRate = parseFloat(rate.replace(",", ".")) || 0

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!categoryId) return messageApi.warning("Vui lòng chọn danh mục")
    if (!isManual && !serviceId) return messageApi.warning("Vui lòng chọn Service ID")

    const fd = new FormData()
    if (!isManual) {
      fd.append("provider_id", providerId)
      fd.append("service_id", serviceId)
      fd.append("is_manual", "0")
    } else {
      fd.append("is_manual", "1")
    }
    fd.append("category_id", categoryId)
    fd.append("name", name)
    if (customId) fd.append("custom_id", customId)
    fd.append("icon_type", iconType)
    if (iconType === "upload" && iconFile) fd.append("icon_file", iconFile)
    if (iconType === "link") fd.append("icon_link", iconLink)
    fd.append("type", type)
    fd.append("desc", desc)
    fd.append("original_rate", originalRate)
    fd.append("rate", rate)
    fd.append("min", min)
    fd.append("max", max)
    ;(Object.keys(flags) as (keyof typeof flags)[]).forEach((k) => flags[k] && fd.append(k, "on"))
    fd.append("is_active", isActive)
    levels.forEach((l, i) => {
      fd.append(`level_prices[${i}][level]`, l.name)
      fd.append(`level_prices[${i}][price_increase_percent]`, percents[l.name] || "0")
    })

    setSaving(true)
    try {
      const res = await laravelApiFetch("/admin/services", { method: "POST", body: fd })
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string; errors?: Record<string, string[]> }
      if (!res.ok) {
        const first = data.errors ? Object.values(data.errors).flat().join(", ") : ""
        throw new Error(first || data.message || data.error || "Không thể thêm dịch vụ.")
      }
      messageApi.success(data.message || "Thêm dịch vụ thành công!")
      router.push("/admin/services")
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể thêm dịch vụ.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Thêm dịch vụ mới</h1>
        <Link href="/admin/services" className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3.5 text-[12.5px] font-semibold dark:border-[#3E4853] dark:text-white">
          <ArrowLeft className="size-4" /> Quay lại
        </Link>
      </div>

      <Spin spinning={loading}>
        <form onSubmit={submit} className="grid gap-4 lg:grid-cols-5">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <section className={CARD}>
              <h2 className="mb-4 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Cấu hình nhà cung cấp</h2>
              <label className={LABEL}>Nhà cung cấp (Bỏ trống = Đơn tay)</label>
              <select className={FIELD} value={providerId} onChange={(e) => setProviderId(e.target.value)}>
                <option value="">-- Dịch vụ Thủ công (Đơn tay) --</option>
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.currency})</option>
                ))}
              </select>
              {!isManual && (
                <div className="mt-3">
                  <label className={LABEL}>Service ID <span className="text-[#EF4444]">*</span></label>
                  {apiFailed ? (
                    <input type="number" min={1} className={FIELD} value={serviceId} onChange={(e) => setServiceId(e.target.value)} placeholder="Ví dụ: 12345" />
                  ) : (
                    <select className={FIELD} value={serviceId} disabled={apiLoading} onChange={(e) => pickApiService(e.target.value)}>
                      <option value="">{apiLoading ? "Đang tải..." : "-- Chọn dịch vụ --"}</option>
                      {apiCategories.map((c) => (
                        <optgroup key={c.name} label={c.name}>
                          {c.services.map((s) => (
                            <option key={String(s.service)} value={String(s.service)}>#{s.service} - {s.name} ({s.rate})</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </section>

            <section className={`${CARD} flex flex-col gap-3`}>
              <h2 className="text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Tùy chọn nâng cao</h2>
              <Switch label="Hỗ trợ Dripfeed" checked={flags.dripfeed} onChange={(v) => setFlags({ ...flags, dripfeed: v })} />
              <Switch label="Bật Get UID" checked={flags.enable_get_uid} onChange={(v) => setFlags({ ...flags, enable_get_uid: v })} />
              <Switch label="Bật Cảm xúc" checked={flags.enable_reaction} onChange={(v) => setFlags({ ...flags, enable_reaction: v })} />
              <Switch label="Hỗ trợ Bảo hành (Refill)" checked={flags.refill} onChange={(v) => setFlags({ ...flags, refill: v })} />
              <Switch label="Cho phép Hủy đơn" checked={flags.cancel} onChange={(v) => setFlags({ ...flags, cancel: v })} />
            </section>

            <section className={CARD}>
              <h2 className="mb-4 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Trạng thái</h2>
              <label className={LABEL}>Hiển thị <span className="text-[#EF4444]">*</span></label>
              <select className={FIELD} value={isActive} onChange={(e) => setIsActive(e.target.value)}>
                <option value="1">Hiển thị</option>
                <option value="0">Ẩn</option>
              </select>
            </section>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-3">
            <section className={CARD}>
              <h2 className="mb-4 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Thông tin chính</h2>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={LABEL}>Danh mục dịch vụ <span className="text-[#EF4444]">*</span></label>
                  <select className={FIELD} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                    <option value="">-- Chọn danh mục --</option>
                    {grouped.map(([platform, cats]) => (
                      <optgroup key={platform} label={platform}>
                        {cats.map((c) => <option key={c.id} value={c.id}>↳ {c.name}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>Tên dịch vụ <span className="text-[#EF4444]">*</span></label>
                  <input className={FIELD} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Like bài viết Facebook - Lên nhanh" required />
                </div>
                <div>
                  <label className={LABEL}>Nhập Service Web</label>
                  <input type="number" min={1} className={FIELD} value={customId} onChange={(e) => setCustomId(e.target.value)} placeholder="Bỏ trống hệ thống tự tạo ID ngẫu nhiên" />
                  <p className="mt-1 text-[11.5px] text-[#8996A4]">Sẽ hiển thị ra trang mua cho khách thay vì Service ID của nguồn.</p>
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL}>Logo dịch vụ</label>
                  <select className={FIELD} value={iconType} onChange={(e) => setIconType(e.target.value)}>
                    <option value="default">Mặc định (Từ danh mục)</option>
                    <option value="upload">Upload ảnh</option>
                    <option value="link">Nhập link ảnh</option>
                  </select>
                  {iconType === "upload" && (
                    <input type="file" accept="image/*" className="mt-2 text-[13px]" onChange={(e) => setIconFile(e.target.files?.[0] || null)} />
                  )}
                  {iconType === "link" && (
                    <input className={`${FIELD} mt-2`} value={iconLink} onChange={(e) => setIconLink(e.target.value)} placeholder="https://example.com/icon.png" />
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL}>Loại dịch vụ <span className="text-[#EF4444]">*</span></label>
                  <select className={FIELD} value={type} onChange={(e) => setType(e.target.value)} required>
                    {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL}>Mô tả chi tiết</label>
                  <textarea rows={6} className={`${FIELD} h-auto py-2 font-mono`} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Hỗ trợ HTML cơ bản" />
                </div>
              </div>
            </section>

            <section className={CARD}>
              <h2 className="mb-4 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Cấu hình giá &amp; số lượng</h2>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className={LABEL}>Giá gốc (API / 1000)</label>
                  <input className={`${FIELD} bg-[#F8FAFC] text-right font-bold`} value={originalRate} readOnly placeholder="0" />
                </div>
                <div>
                  <label className={`${LABEL} text-[#EF4444]`}>Giá bán (Web / 1000) *</label>
                  <input
                    inputMode="decimal"
                    pattern="[0-9.,]+"
                    className={`${FIELD} border-[#EF4444] text-right font-bold`}
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                  <p className="mt-1 text-[11.5px] text-[#8996A4]">
                    Giá dịch vụ (theo currency của nhà cung cấp{provider ? `: ${provider.currency}` : ""})
                  </p>
                </div>
                <div>
                  <label className={LABEL}>Tối thiểu *</label>
                  <input type="number" min={1} className={FIELD} value={min} onChange={(e) => setMin(e.target.value)} required />
                </div>
                <div>
                  <label className={LABEL}>Tối đa *</label>
                  <input type="number" min={1} className={FIELD} value={max} onChange={(e) => setMax(e.target.value)} required />
                </div>
              </div>
            </section>

            <section className={CARD}>
              <h2 className="mb-1 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Giá theo cấp bậc</h2>
              <p className="mb-3 text-[12px] text-[#8996A4]">Thiết lập % tăng giá cho từng cấp bậc. Để trống hoặc 0 sẽ sử dụng giá mặc định.</p>
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-left text-[11.5px] text-[#5B6B79]">
                    <th className="py-2">Cấp bậc</th>
                    <th className="py-2">% tăng giá</th>
                    <th className="py-2 text-right">Giá sau khi tăng</th>
                  </tr>
                </thead>
                <tbody className="dark:text-white">
                  {levels.map((l) => {
                    const pct = parseFloat((percents[l.name] || "0").replace(",", ".")) || 0
                    const final = baseRate > 0 ? baseRate * (1 + pct / 100) : null
                    return (
                      <tr key={l.name} className="border-t border-[#DBE0E5]/60 dark:border-[#3E4853]">
                        <td className="py-2 font-semibold">{l.display_name}</td>
                        <td className="py-2">
                          <div className="flex w-32 items-center gap-1">
                            <input
                              inputMode="decimal"
                              pattern="[0-9.,]+"
                              className={FIELD}
                              value={percents[l.name] ?? "0"}
                              onChange={(e) => setPercents((cur) => ({ ...cur, [l.name]: e.target.value }))}
                            />
                            <span>%</span>
                          </div>
                        </td>
                        <td className="py-2 text-right font-semibold text-[#5B6B79]">{final === null ? "-" : nf.format(final)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </section>

            <div className="flex justify-end gap-2">
              <Link href="/admin/services" className="inline-flex h-10 items-center rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold dark:border-[#3E4853] dark:text-white">
                Hủy
              </Link>
              <button type="submit" disabled={saving} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-5 text-[13px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-60">
                <Save className="size-4" /> {saving ? "Đang lưu..." : "Lưu dịch vụ"}
              </button>
            </div>
          </div>
        </form>
      </Spin>
    </AdminLayout>
  )
}
