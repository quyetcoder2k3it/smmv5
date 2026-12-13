"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Spin } from "antd"
import { ArrowLeft, Save } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface CategoryOpt {
  id: number
  name: string
  platform_name: string
}
interface ProviderOpt {
  id: number
  name: string
  currency: string
  is_manual: boolean
}
interface LevelOpt {
  name: string
  display_name: string
  default_percent: number
  percent: number
}
interface ServiceDetail {
  id: number
  category_id: number
  provider_id: number | null
  service_id: number
  custom_id: number | null
  name: string
  desc: string
  type: string
  rate: number
  rate_display: number
  min: number
  max: number
  dripfeed: boolean
  enable_get_uid: boolean
  enable_reaction: boolean
  refill: boolean
  cancel: boolean
  is_active: boolean
  icon_type: "default" | "upload" | "link"
  icon_link: string
  icon_url: string | null
}

const TYPES = [
  "Default",
  "Package",
  "Custom Comments",
  "Custom Comments Package",
  "Mentions Hashtag",
  "Mentions with Hashtags",
  "Mentions Custom List",
  "Mentions User Followers",
  "Mentions Media Likers",
  "Comment Likes",
  "Poll",
  "Comment Replies",
  "Invites from Groups",
  "Subscriptions",
  "Web Traffic",
  "SEO",
]

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 disabled:bg-[#F3F5F7] disabled:text-[#5B6B79] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white dark:disabled:bg-[#1B232D]"
const CARD = "rounded-2xl border border-[#DBE0E5] bg-white p-5 dark:border-[#3E4853] dark:bg-[#1D2630]"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"
const nf = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function Switch({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string
  checked: boolean
  disabled?: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label
      className={`flex items-center gap-3 text-[13px] font-semibold text-[#1D2630] dark:text-white ${
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        className="size-4"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  )
}

export default function AdminServiceEditPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const messageApi = useNotify()
  const serviceIdParam = Number(params?.id)

  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [isChildSite, setIsChildSite] = React.useState(false)
  const [categories, setCategories] = React.useState<CategoryOpt[]>([])
  const [providers, setProviders] = React.useState<ProviderOpt[]>([])
  const [levels, setLevels] = React.useState<LevelOpt[]>([])

  const [providerId, setProviderId] = React.useState("")
  const [serviceId, setServiceId] = React.useState("")
  const [categoryId, setCategoryId] = React.useState("")
  const [name, setName] = React.useState("")
  const [customId, setCustomId] = React.useState("")
  const [iconType, setIconType] = React.useState<"default" | "upload" | "link">("default")
  const [iconFile, setIconFile] = React.useState<File | null>(null)
  const [iconLink, setIconLink] = React.useState("")
  const [existingIconUrl, setExistingIconUrl] = React.useState<string | null>(null)
  const [type, setType] = React.useState("Default")
  const [desc, setDesc] = React.useState("")
  const [rate, setRate] = React.useState("")
  const [min, setMin] = React.useState("1")
  const [max, setMax] = React.useState("1000")
  const [percents, setPercents] = React.useState<Record<string, string>>({})
  const [flags, setFlags] = React.useState({
    dripfeed: false,
    enable_get_uid: false,
    enable_reaction: false,
    refill: false,
    cancel: false,
  })
  const [isActive, setIsActive] = React.useState("1")

  const provider = providers.find((p) => String(p.id) === providerId)

  React.useEffect(() => {
    if (!Number.isFinite(serviceIdParam)) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    laravelApiFetch(`/admin/services/${serviceIdParam}`)
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          service?: ServiceDetail
          categories?: CategoryOpt[]
          providers?: ProviderOpt[]
          levels?: LevelOpt[]
          is_child_site?: boolean
          error?: string
          message?: string
        }
        if (!res.ok || !data.service) {
          throw new Error(data.error || data.message || "Không thể tải thông tin dịch vụ.")
        }
        if (!active) return
        const s = data.service
        setCategories(data.categories || [])
        setProviders(data.providers || [])
        setLevels(data.levels || [])
        setIsChildSite(Boolean(data.is_child_site))

        setProviderId(s.provider_id ? String(s.provider_id) : "")
        setServiceId(String(s.service_id ?? ""))
        setCategoryId(String(s.category_id ?? ""))
        setName(s.name || "")
        setCustomId(s.custom_id ? String(s.custom_id) : "")
        setIconType(s.icon_type || "default")
        setIconLink(s.icon_link || "")
        setExistingIconUrl(s.icon_url)
        setType(s.type || "Default")
        setDesc(s.desc || "")
        setRate(String(s.rate_display ?? s.rate ?? ""))
        setMin(String(s.min ?? 1))
        setMax(String(s.max ?? 1000))
        setFlags({
          dripfeed: Boolean(s.dripfeed),
          enable_get_uid: Boolean(s.enable_get_uid),
          enable_reaction: Boolean(s.enable_reaction),
          refill: Boolean(s.refill),
          cancel: Boolean(s.cancel),
        })
        setIsActive(s.is_active ? "1" : "0")

        const pctMap: Record<string, string> = {}
        for (const l of data.levels || []) {
          pctMap[l.name] = String(l.percent ?? l.default_percent ?? 0)
        }
        setPercents(pctMap)
      })
      .catch((e: unknown) => {
        if (active) messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [messageApi, serviceIdParam])

  const grouped = React.useMemo(() => {
    const m = new Map<string, CategoryOpt[]>()
    categories.forEach((c) => m.set(c.platform_name, [...(m.get(c.platform_name) || []), c]))
    return Array.from(m.entries())
  }, [categories])

  const baseRate = parseFloat(rate.replace(",", ".")) || 0

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!isChildSite) {
      if (!categoryId) return messageApi.warning("Vui lòng chọn danh mục")
      if (!name.trim()) return messageApi.warning("Vui lòng nhập tên dịch vụ")
    }

    const fd = new FormData()
    if (providerId) fd.append("provider_id", providerId)
    if (serviceId) fd.append("service_id", serviceId)
    if (categoryId) fd.append("category_id", categoryId)
    fd.append("name", name)
    if (customId) fd.append("custom_id", customId)
    fd.append("icon_type", iconType)
    if (iconType === "upload" && iconFile) fd.append("icon_file", iconFile)
    if (iconType === "link") fd.append("icon_link", iconLink)
    fd.append("type", type)
    fd.append("desc", desc)
    fd.append("rate", rate)
    fd.append("min", min)
    fd.append("max", max)
    ;(Object.keys(flags) as (keyof typeof flags)[]).forEach((k) => fd.append(k, flags[k] ? "1" : "0"))
    fd.append("is_active", isActive)
    levels.forEach((l, i) => {
      fd.append(`level_prices[${i}][level]`, l.name)
      fd.append(`level_prices[${i}][price_increase_percent]`, percents[l.name] || "0")
    })

    setSaving(true)
    try {
      const res = await laravelApiFetch(`/admin/services/${serviceIdParam}`, { method: "POST", body: fd })
      const data = (await res.json().catch(() => ({}))) as {
        message?: string
        error?: string
        errors?: Record<string, string[]>
      }
      if (!res.ok) {
        const first = data.errors ? Object.values(data.errors).flat().join(", ") : ""
        throw new Error(first || data.message || data.error || "Không thể cập nhật dịch vụ.")
      }
      messageApi.success(data.message || "Cập nhật dịch vụ thành công!")
      router.push("/admin/services")
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể cập nhật dịch vụ.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Sửa dịch vụ #{serviceIdParam}</h1>
          {isChildSite && (
            <span className="rounded-lg border border-sky-300 bg-sky-50 px-2 py-0.5 text-[11px] font-bold uppercase text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-400">
              Sync Mode
            </span>
          )}
        </div>
        <Link
          href="/admin/services"
          className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3.5 text-[12.5px] font-semibold dark:border-[#3E4853] dark:text-white"
        >
          <ArrowLeft className="size-4" /> Quay lại
        </Link>
      </div>

      <Spin spinning={loading}>
        <form onSubmit={submit} className="grid gap-4 lg:grid-cols-5">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <section className={CARD}>
              <h2 className="mb-4 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">
                Cấu hình nhà cung cấp
              </h2>
              <label className={LABEL}>Nhà cung cấp (Bỏ trống = Đơn tay)</label>
              <select
                className={FIELD}
                value={providerId}
                disabled={isChildSite}
                onChange={(e) => setProviderId(e.target.value)}
              >
                <option value="">-- Dịch vụ Thủ công (Đơn tay) --</option>
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.currency})
                  </option>
                ))}
              </select>

              <div className="mt-3">
                <label className={LABEL}>
                  Service ID <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  className={FIELD}
                  value={serviceId}
                  disabled={isChildSite}
                  onChange={(e) => setServiceId(e.target.value)}
                  placeholder="Ví dụ: 12345"
                  required={!isChildSite && Boolean(providerId)}
                />
                <p className="mt-1 text-[11.5px] text-[#8996A4]">Service ID từ API của nhà cung cấp</p>
              </div>
            </section>

            <section className={`${CARD} flex flex-col gap-3`}>
              <h2 className="text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Tùy chọn nâng cao</h2>
              <Switch
                label="Hỗ trợ Dripfeed"
                checked={flags.dripfeed}
                disabled={isChildSite}
                onChange={(v) => setFlags({ ...flags, dripfeed: v })}
              />
              <Switch
                label="Bật Get UID"
                checked={flags.enable_get_uid}
                disabled={isChildSite}
                onChange={(v) => setFlags({ ...flags, enable_get_uid: v })}
              />
              <Switch
                label="Bật Cảm xúc"
                checked={flags.enable_reaction}
                disabled={isChildSite}
                onChange={(v) => setFlags({ ...flags, enable_reaction: v })}
              />
              <Switch
                label="Hỗ trợ Bảo hành (Refill)"
                checked={flags.refill}
                disabled={isChildSite}
                onChange={(v) => setFlags({ ...flags, refill: v })}
              />
              <Switch
                label="Cho phép Hủy đơn"
                checked={flags.cancel}
                disabled={isChildSite}
                onChange={(v) => setFlags({ ...flags, cancel: v })}
              />
            </section>

            <section className={CARD}>
              <h2 className="mb-4 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Trạng thái</h2>
              <label className={LABEL}>
                Hiển thị <span className="text-[#EF4444]">*</span>
              </label>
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
                  <label className={LABEL}>
                    Danh mục dịch vụ <span className="text-[#EF4444]">*</span>
                  </label>
                  <select
                    className={FIELD}
                    value={categoryId}
                    disabled={isChildSite}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {grouped.map(([platform, cats]) => (
                      <optgroup key={platform} label={platform}>
                        {cats.map((c) => (
                          <option key={c.id} value={c.id}>
                            ↳ {c.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={LABEL}>
                    Tên dịch vụ <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    className={FIELD}
                    value={name}
                    disabled={isChildSite}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Like bài viết Facebook - Lên nhanh"
                    required
                  />
                </div>

                <div>
                  <label className={LABEL}>Nhập Service Web</label>
                  <input
                    type="number"
                    min={1}
                    className={FIELD}
                    value={customId}
                    disabled={isChildSite}
                    onChange={(e) => setCustomId(e.target.value)}
                    placeholder="Bỏ trống hệ thống tự tạo ID ngẫu nhiên"
                  />
                  <p className="mt-1 text-[11.5px] text-[#8996A4]">
                    Sẽ hiển thị ra trang mua cho khách thay vì Service ID của nguồn.
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className={LABEL}>Logo dịch vụ</label>
                  {existingIconUrl && (
                    <div className="mb-2 flex items-center gap-2">
                      <img
                        src={existingIconUrl}
                        alt="Logo hiện tại"
                        className="size-10 rounded-lg border border-[#DBE0E5] object-contain p-1 dark:border-[#3E4853]"
                      />
                      <span className="text-[12px] text-[#8996A4]">Logo hiện tại</span>
                    </div>
                  )}
                  <select
                    className={FIELD}
                    value={iconType}
                    disabled={isChildSite}
                    onChange={(e) => setIconType(e.target.value as "default" | "upload" | "link")}
                  >
                    <option value="default">Mặc định (Từ danh mục)</option>
                    <option value="upload">Upload ảnh</option>
                    <option value="link">Nhập link ảnh</option>
                  </select>
                  {iconType === "upload" && !isChildSite && (
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-2 text-[13px]"
                      onChange={(e) => setIconFile(e.target.files?.[0] || null)}
                    />
                  )}
                  {iconType === "link" && (
                    <input
                      className={`${FIELD} mt-2`}
                      value={iconLink}
                      disabled={isChildSite}
                      onChange={(e) => setIconLink(e.target.value)}
                      placeholder="https://example.com/icon.png"
                    />
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className={LABEL}>
                    Loại dịch vụ <span className="text-[#EF4444]">*</span>
                  </label>
                  <select
                    className={FIELD}
                    value={type}
                    disabled={isChildSite}
                    onChange={(e) => setType(e.target.value)}
                    required
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={LABEL}>Mô tả chi tiết</label>
                  <textarea
                    rows={6}
                    className={`${FIELD} h-auto py-2 font-mono`}
                    value={desc}
                    disabled={isChildSite}
                    onChange={(e) => setDesc(e.target.value)}
                    placeholder="Hỗ trợ HTML cơ bản"
                  />
                </div>
              </div>
            </section>

            <section className={CARD}>
              <h2 className="mb-4 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">
                Cấu hình giá &amp; số lượng
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={`${LABEL} text-[#EF4444]`}>Giá bán (Web / 1000) *</label>
                  <input
                    inputMode="decimal"
                    pattern="[0-9.,]+"
                    className={`${FIELD} border-[#EF4444] text-right font-bold`}
                    value={rate}
                    disabled={isChildSite}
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
                  <input
                    type="number"
                    min={1}
                    className={FIELD}
                    value={min}
                    disabled={isChildSite}
                    onChange={(e) => setMin(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL}>Tối đa *</label>
                  <input
                    type="number"
                    min={1}
                    className={FIELD}
                    value={max}
                    disabled={isChildSite}
                    onChange={(e) => setMax(e.target.value)}
                    required
                  />
                </div>
              </div>
            </section>

            <section className={CARD}>
              <h2 className="mb-1 text-[13px] font-bold uppercase text-[#1D2630] dark:text-white">Giá theo cấp bậc</h2>
              <p className="mb-3 text-[12px] text-[#8996A4]">
                Thiết lập % tăng giá cho từng cấp bậc. Để trống hoặc 0 sẽ sử dụng giá mặc định.
              </p>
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
                        <td className="py-2 text-right font-semibold text-[#5B6B79]">
                          {final === null ? "-" : nf.format(final)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </section>

            <div className="flex justify-end gap-2">
              <Link
                href="/admin/services"
                className="inline-flex h-10 items-center rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold dark:border-[#3E4853] dark:text-white"
              >
                Hủy
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-5 text-[13px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-60"
              >
                <Save className="size-4" /> {saving ? "Đang lưu..." : "Cập nhật dịch vụ"}
              </button>
            </div>
          </div>
        </form>
      </Spin>
    </AdminLayout>
  )
}
