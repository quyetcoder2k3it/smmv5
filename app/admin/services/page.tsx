"use client"

import * as React from "react"
import Link from "next/link"
import { Modal, Spin } from "antd"
import {
  Ban,
  Boxes,
  Check,
  DollarSign,
  Download,
  ExternalLink,
  Link2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SmilePlus,
  Tag as TagIcon,
  Trash2,
  Undo2,
  X,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { getApiBaseUrl, laravelApiFetch } from "@/lib/api-client"

interface Tag {
  name: string
  icon: string
  icon_type: string
  style: string
  style_type: string
  custom_color: string | null
}

interface RawTag {
  name: string
  icon?: string
  iconType?: string
  style?: string
  styleType?: string
  customColor?: string | null
}

interface LevelPrice {
  name: string
  display_name: string
  percent: number
  final_rate: number
}

interface ServiceRow {
  id: number
  service_id: number | string | null
  custom_id: string | number | null
  name: string
  api_service_name?: string | null
  is_custom_name?: boolean
  type: string
  desc: string | null
  min: number
  max: number
  rate: number
  provider_rate: number | null
  provider_currency: string | null
  provider_name: string | null
  refill: boolean
  cancel: boolean
  is_active: boolean
  icon_url: string | null
  platform_name: string | null
  category_name: string | null
  tags: Tag[]
  tags_raw: RawTag[]
  level_prices: LevelPrice[]
}

interface CategoryOption {
  id: number
  label: string
  icon_url: string | null
}

interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

interface ServicesResponse {
  services?: ServiceRow[]
  categories?: CategoryOption[]
  stats?: { total: number; active: number; inactive: number }
  pagination?: Pagination
  is_child_site?: boolean
  level_config_warning?: boolean
  error?: string
}

const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

const TAG_STYLES: { id: string; solid: string; bg: string }[] = [
  { id: "primary", solid: "#4680ff", bg: "#eff6ff" },
  { id: "success", solid: "#10b981", bg: "#d1fae5" },
  { id: "danger", solid: "#ef4444", bg: "#fee2e2" },
  { id: "warning", solid: "#f59e0b", bg: "#fef3c7" },
  { id: "info", solid: "#0ea5e9", bg: "#e0f2fe" },
  { id: "secondary", solid: "#64748b", bg: "#f1f5f9" },
  { id: "purple", solid: "#8b5cf6", bg: "#ede9fe" },
  { id: "pink", solid: "#ec4899", bg: "#fce7f3" },
  { id: "teal", solid: "#14b8a6", bg: "#ccfbf1" },
  { id: "orange", solid: "#f97316", bg: "#ffedd5" },
]

const PRESET_TAG_ICONS: Array<{ icon: string; label: string; keywords: string }> = [
  { icon: "solar:fire-bold", label: "Hot / Nổi bật", keywords: "hot fire lua noi bat" },
  { icon: "solar:bolt-bold", label: "Siêu tốc / Nhanh", keywords: "fast speed nhanh sieu toc bolt tia set" },
  { icon: "solar:star-bold", label: "Nổi bật / Sao", keywords: "star sao noi bat vip" },
  { icon: "solar:crown-bold", label: "VIP / Cao cấp", keywords: "vip crown vuong mien cao cap" },
  { icon: "solar:shield-check-bold", label: "Bảo hành / An toàn", keywords: "bao hanh an toan shield safe refill" },
  { icon: "solar:verified-check-bold", label: "Uy tín / Xác thực", keywords: "uy tin xac thuc verified check tick" },
  { icon: "solar:rocket-bold", label: "Tăng tốc / Đẩy mạnh", keywords: "rocket ten lua tang toc nhanh" },
  { icon: "solar:heart-bold", label: "Tim / Yêu thích", keywords: "heart tim like yeu thich" },
  { icon: "solar:like-bold", label: "Like / Thích", keywords: "like thich ngon tay thumb" },
  { icon: "solar:eye-bold", label: "View / Lượt xem", keywords: "eye view mat luot xem" },
  { icon: "solar:users-group-rounded-bold", label: "Follow / Thành viên", keywords: "users follow thanh vien sub" },
  { icon: "solar:user-plus-bold", label: "Thêm bạn / Sub", keywords: "user plus follow sub ket ban" },
  { icon: "solar:clock-circle-bold", label: "Thời gian / 24/7", keywords: "clock thoi gian 24/7 nhanh" },
  { icon: "solar:refresh-bold", label: "Tự động / Refill", keywords: "refresh refill bao hanh tu dong auto" },
  { icon: "solar:gift-bold", label: "Khuyến mãi / Quà", keywords: "gift qua khuyen mai sale bonus" },
  { icon: "solar:sale-bold", label: "Giảm giá / Rẻ", keywords: "sale giam gia re discount" },
  { icon: "solar:medal-ribbons-star-bold", label: "Chất lượng cao", keywords: "medal chat luong cao top" },
  { icon: "solar:cup-star-bold", label: "Top 1 / Bán chạy", keywords: "cup top ban chay best seller" },
  { icon: "solar:diamond-bold", label: "Kim cương / Độc quyền", keywords: "diamond kim cuong vip" },
  { icon: "solar:tag-bold", label: "Nhãn / Tag", keywords: "tag nhan gia" },
  { icon: "solar:chat-round-dots-bold", label: "Bình luận / Comment", keywords: "comment binh luan chat" },
  { icon: "solar:share-bold", label: "Chia sẻ / Share", keywords: "share chia se" },
  { icon: "solar:play-bold", label: "Video / Reels", keywords: "play video reels tiktok youtube" },
  { icon: "solar:videocamera-bold", label: "Livestream / Mắt live", keywords: "live livestream video mat" },
  { icon: "solar:music-note-bold", label: "Nhạc / Spotify", keywords: "music nhac spotify soundcloud" },
  { icon: "solar:bell-bold", label: "Thông báo / Sub", keywords: "bell chuong thong bao" },
  { icon: "solar:global-bold", label: "Quốc tế / Global", keywords: "global quoc te nuoc ngoai world" },
  { icon: "solar:lock-bold", label: "Bảo mật / Riêng tư", keywords: "lock bao mat rieng tu" },
  { icon: "solar:cpu-bolt-bold", label: "Auto / AI", keywords: "auto ai cpu tu dong" },
  { icon: "solar:stars-bold", label: "Mới / New", keywords: "new moi stars lap lanh" },
  { icon: "solar:check-circle-bold", label: "Ổn định / Tốt", keywords: "check on dinh tot ok" },
  { icon: "solar:danger-triangle-bold", label: "Lưu ý / Cảnh báo", keywords: "warning canh bao luu y" },
  { icon: "solar:info-circle-bold", label: "Thông tin", keywords: "info thong tin" },
  { icon: "solar:dollar-bold", label: "Giá rẻ / Tiền", keywords: "dollar gia re tien" },
  { icon: "solar:graph-up-bold", label: "Xu hướng / Trending", keywords: "trend xu huong len top" },
  { icon: "solar:bookmark-bold", label: "Lưu / Save", keywords: "bookmark save luu" },
  { icon: "solar:flag-bold", label: "Việt Nam / Khu vực", keywords: "flag co viet nam vn" },
  { icon: "solar:headphones-round-bold", label: "Hỗ trợ 24/7", keywords: "support ho tro 24/7" },
  { icon: "solar:cart-large-2-bold", label: "Đặt nhiều / Mua", keywords: "cart mua dat don" },
  { icon: "solar:box-bold", label: "Combo / Gói", keywords: "box combo goi" },
]

const nf = new Intl.NumberFormat("vi-VN")
const money = (n: number) => `${nf.format(Math.round(n))}₫`

function tagStyleOf(style: string, styleType: string, custom: string | null): React.CSSProperties {
  const solid = styleType !== "outline"
  const color = custom || TAG_STYLES.find((s) => s.id === style)?.solid || "#64748b"
  return {
    background: solid ? color : "#fff",
    color: solid ? "#fff" : color,
    border: `1px ${solid ? "solid" : "dashed"} ${color}`,
  }
}

const tagStyle = (tag: Tag) => tagStyleOf(tag.style, tag.style_type, tag.custom_color)

type ApiResult = { message?: string; error?: string; errors?: Record<string, string[]> }

async function apiCall(path: string, init: RequestInit, fallback: string): Promise<ApiResult> {
  const response = await laravelApiFetch(path, init)
  const data = (await response.json().catch(() => ({}))) as ApiResult
  if (!response.ok) {
    const first = data.errors ? Object.values(data.errors).flat().join(", ") : ""
    throw new Error(data.message || first || data.error || fallback)
  }
  return data
}

const MODAL_BTN = "h-9.5 rounded-xl px-4 text-[12.5px] font-semibold disabled:opacity-50"

/* ---------- Giá cấp bậc mặc định ---------- */
function LevelPricesModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const messageApi = useNotify()
  const [rows, setRows] = React.useState<{ name: string; display_name: string; percent: string }[]>([])
  const [loading, setLoading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!open) return
    setLoading(true)
    apiCall("/admin/levels/default-prices", {}, "Không thể tải cấu hình giá.")
      .then((d) => {
        const data = d as unknown as {
          levels: { name: string; display_name: string }[]
          defaultPrices: Record<string, { price_increase_percent: number | string }>
        }
        setRows(
          data.levels.map((l) => ({
            name: l.name,
            display_name: l.display_name,
            percent: String(parseFloat(String(data.defaultPrices[l.name]?.price_increase_percent ?? 0)) || 0),
          }))
        )
      })
      .catch((e: unknown) => messageApi.error(e instanceof Error ? e.message : "Lỗi tải dữ liệu."))
      .finally(() => setLoading(false))
  }, [open, messageApi])

  async function save() {
    setSaving(true)
    try {
      const d = await apiCall(
        "/admin/levels/default-prices",
        {
          method: "POST",
          body: JSON.stringify({
            level_prices: rows.map((r) => ({ level: r.name, price_increase_percent: Number(r.percent) || 0 })),
          }),
        },
        "Không thể lưu cấu hình."
      )
      messageApi.success(d.message || "Đã lưu cấu hình giá!")
      onSaved()
      onClose()
    } catch (e) {
      messageApi.error(e instanceof Error ? e.message : "Không thể lưu cấu hình.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onCancel={onClose} footer={null} title="Cấu hình giá mặc định theo cấp bậc" destroyOnHidden>
      <p className="mb-3 text-[12.5px] text-[#5B6B79]">
        Áp dụng cho tất cả dịch vụ khi import từ API. Công thức: giá bán = giá gốc × (1 + %/100)
      </p>
      <Spin spinning={loading}>
        <div className="flex flex-col gap-2">
          {rows.map((r, i) => {
            const pct = Number(r.percent) || 0
            return (
              <div key={r.name} className="flex items-center gap-3 rounded-xl border border-[#DBE0E5] p-3">
                <div className="flex-1 text-[13px] font-semibold">{r.display_name}</div>
                <div className="flex w-28 items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    step="0.01"
                    value={r.percent}
                    onChange={(e) => setRows((cur) => cur.map((x, j) => (j === i ? { ...x, percent: e.target.value } : x)))}
                    className={FIELD_CLASS}
                  />
                  <span className="text-[13px]">%</span>
                </div>
                <div className="w-40 text-right text-[11.5px] text-[#8996A4]">
                  {pct > 0 ? `10.000₫ → ${nf.format(Math.round(10000 * (1 + pct / 100)))}₫` : "—"}
                </div>
              </div>
            )
          })}
        </div>
      </Spin>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={`${MODAL_BTN} border border-[#DBE0E5]`}>Hủy</button>
        <button type="button" onClick={save} disabled={saving} className={`${MODAL_BTN} bg-[#4680FF] text-white`}>Lưu</button>
      </div>
    </Modal>
  )
}

/* ---------- Thuộc tính (thẻ) hàng loạt ---------- */
function BulkAttributesModal({
  open,
  ids,
  onClose,
  onSaved,
}: {
  open: boolean
  ids: number[]
  onClose: () => void
  onSaved: () => void
}) {
  const messageApi = useNotify()
  const [list, setList] = React.useState<RawTag[]>([])
  const [name, setName] = React.useState("")
  const [icon, setIcon] = React.useState("")
  const [iconType, setIconType] = React.useState("iconify")
  const [style, setStyle] = React.useState("primary")
  const [styleType, setStyleType] = React.useState("solid")
  const [custom, setCustom] = React.useState("")
  const [iconSearch, setIconSearch] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)

  const filteredPresetIcons = React.useMemo(() => {
    const q = iconSearch.trim().toLowerCase()
    if (!q) return PRESET_TAG_ICONS
    return PRESET_TAG_ICONS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.icon.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    )
  }, [iconSearch])

  React.useEffect(() => {
    if (open) {
      setList([])
      setName("")
      setIcon("")
      setIconType("iconify")
    }
  }, [open])

  const currentTag = (): RawTag => ({
    name: name.trim(),
    icon,
    iconType,
    style,
    styleType,
    customColor: /^#[0-9A-Fa-f]{6}$/.test(custom) ? custom : null,
  })

  function add() {
    if (!name.trim()) {
      messageApi.warning("Vui lòng nhập tên thẻ")
      return
    }
    setList((l) => [...l, currentTag()])
    setName("")
  }

  function move(i: number, d: number) {
    setList((l) => {
      const j = i + d
      if (j < 0 || j >= l.length) return l
      const c = [...l]
      ;[c[i], c[j]] = [c[j], c[i]]
      return c
    })
  }

  async function upload(file: File | undefined) {
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("icon", file)
      const d = (await apiCall("/admin/services/upload-tag-icon", { method: "POST", body: fd }, "Upload thất bại")) as ApiResult & { url?: string }
      if (d.url) {
        setIcon(d.url)
        setIconType("image")
      }
    } catch (e) {
      messageApi.error(e instanceof Error ? e.message : "Upload thất bại")
    } finally {
      setUploading(false)
    }
  }

  async function save() {
    let tags = list
    if (tags.length === 0) {
      if (!name.trim()) {
        messageApi.warning("Vui lòng nhập tên thẻ hoặc bấm \"Thêm vào danh sách\" trước khi lưu.")
        return
      }
      tags = [currentTag()]
    }
    setSaving(true)
    try {
      const d = await apiCall(
        "/admin/services/bulk-attributes",
        { method: "POST", body: JSON.stringify({ service_ids: ids.join(","), attributes: JSON.stringify(tags) }) },
        "Cập nhật thất bại"
      )
      messageApi.success(d.message || "Cập nhật thuộc tính thành công!")
      onSaved()
      onClose()
    } catch (e) {
      messageApi.error(e instanceof Error ? e.message : "Cập nhật thất bại")
    } finally {
      setSaving(false)
    }
  }

  const preview = (t: RawTag, key?: number) => (
    <span
      key={key}
      style={tagStyleOf(t.style || "secondary", t.styleType || "solid", t.customColor || null)}
      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium"
    >
      {t.icon && t.iconType === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={t.icon} alt="" className="size-3" />
      ) : t.icon ? (
        <iconify-icon icon={t.icon} width={13} height={13} />
      ) : null}
      {t.name || "Mẫu"}
    </span>
  )

  return (
    <Modal open={open} onCancel={onClose} footer={null} width={680} destroyOnHidden title={`Thuộc tính dịch vụ (${ids.length} dịch vụ)`}>
      <p className="mb-3 text-[12.5px] text-[#5B6B79]">Danh sách thẻ mới sẽ thay thế toàn bộ thẻ hiện có của các dịch vụ đã chọn.</p>
      <div className="grid gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên thẻ" className={FIELD_CLASS} />
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex flex-1 min-w-[200px] items-center">
            {icon && iconType !== "image" && (
              <span className="pointer-events-none absolute left-3 flex items-center text-[#4680FF]">
                <iconify-icon icon={icon} width={16} height={16} />
              </span>
            )}
            <input
              value={iconType === "image" ? "" : icon}
              onChange={(e) => { setIcon(e.target.value); setIconType("iconify") }}
              placeholder="Icon (vd: solar:star-bold)"
              className={`${FIELD_CLASS} ${icon && iconType !== "image" ? "pl-9" : ""}`}
            />
          </div>
          <label className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#DBE0E5] px-3 text-[12px] font-semibold hover:border-[#4680FF] dark:border-[#3E4853]">
            {uploading ? "Đang tải..." : "Upload ảnh"}
            <input type="file" accept="image/png,image/jpeg,image/gif" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          {icon && (
            <button type="button" onClick={() => { setIcon(""); setIconType("iconify") }} className="text-[12px] font-medium text-[#EF4444] hover:underline">
              Bỏ icon
            </button>
          )}
        </div>

        {/* Bộ chọn Icon có sẵn (giống Laravel) */}
        <div className="rounded-xl border border-[#DBE0E5] bg-[#F8FAFC] p-2.5 dark:border-[#3E4853] dark:bg-[#131920]">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
              Chọn nhanh Icon có sẵn ({filteredPresetIcons.length})
            </span>
            <input
              type="text"
              value={iconSearch}
              onChange={(e) => setIconSearch(e.target.value)}
              placeholder="Tìm icon (vd: hot, nhanh, bảo hành, vip...)"
              className="h-7 w-52 rounded-lg border border-[#DBE0E5] bg-white px-2.5 text-[11.5px] text-[#1D2630] outline-none focus:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#1B232D] dark:text-white"
            />
          </div>
          <div className="grid max-h-[156px] grid-cols-8 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-10">
            {filteredPresetIcons.map((item) => {
              const selected = iconType === "iconify" && icon === item.icon
              return (
                <button
                  key={item.icon}
                  type="button"
                  title={`${item.label} (${item.icon})`}
                  onClick={() => {
                    setIcon(item.icon)
                    setIconType("iconify")
                  }}
                  className={`flex h-9 items-center justify-center rounded-lg border text-[18px] transition ${
                    selected
                      ? "border-[#4680FF] bg-[#4680FF]/15 text-[#4680FF] ring-2 ring-[#4680FF]/30"
                      : "border-transparent bg-white text-[#334155] hover:border-[#4680FF]/50 hover:text-[#4680FF] dark:bg-[#1B232D] dark:text-slate-200"
                  }`}
                >
                  <iconify-icon icon={item.icon} width={18} height={18} />
                </button>
              )
            })}
            {filteredPresetIcons.length === 0 && (
              <div className="col-span-full py-3 text-center text-[11.5px] text-[#8996A4]">
                Không tìm thấy icon phù hợp. Bạn có thể nhập trực tiếp mã Iconify ở ô trên.
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {TAG_STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => { setStyle(s.id); setCustom("") }}
              className={`rounded-md px-1 py-1 ${style === s.id && !custom ? "ring-2 ring-[#4680FF]" : ""}`}
            >
              {preview({ name: "Mẫu", style: s.id, styleType, customColor: null })}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
          <label className="flex items-center gap-1">
            <input type="radio" checked={styleType === "solid"} onChange={() => setStyleType("solid")} /> Đặc
          </label>
          <label className="flex items-center gap-1">
            <input type="radio" checked={styleType === "outline"} onChange={() => setStyleType("outline")} /> Viền
          </label>
          <label className="flex items-center gap-1">
            Màu tùy chỉnh
            <input type="color" value={custom || "#4680ff"} onChange={(e) => setCustom(e.target.value)} />
          </label>
          {custom && <button type="button" onClick={() => setCustom("")} className="text-[#EF4444]">Xóa màu</button>}
          <span className="ml-auto">Xem trước: {preview(currentTag())}</span>
        </div>
        <button type="button" onClick={add} className={`${MODAL_BTN} border border-[#4680FF] text-[#4680FF]`}>
          + Thêm vào danh sách
        </button>

        <div className="rounded-xl border border-[#DBE0E5] p-2">
          <div className="mb-1 text-[11.5px] font-semibold text-[#5B6B79]">Danh sách thẻ ({list.length})</div>
          {list.length === 0 && <div className="py-2 text-center text-[12px] text-[#8996A4]">Chưa có thẻ nào</div>}
          {list.map((t, i) => (
            <div key={i} className="flex items-center gap-2 py-1">
              {preview(t)}
              <span className="ml-auto flex gap-1 text-[12px]">
                <button type="button" onClick={() => move(i, -1)} className="px-1">↑</button>
                <button type="button" onClick={() => move(i, 1)} className="px-1">↓</button>
                <button type="button" onClick={() => setList((l) => l.filter((_, j) => j !== i))} className="px-1 text-[#EF4444]">×</button>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={`${MODAL_BTN} border border-[#DBE0E5]`}>Hủy</button>
        <button type="button" onClick={save} disabled={saving} className={`${MODAL_BTN} bg-[#4680FF] text-white`}>Lưu</button>
      </div>
    </Modal>
  )
}

/* ---------- Sửa mô tả hàng loạt ---------- */
function BulkDescModal({
  open,
  ids,
  onClose,
  onSaved,
}: {
  open: boolean
  ids: number[]
  onClose: () => void
  onSaved: () => void
}) {
  const messageApi = useNotify()
  const [desc, setDesc] = React.useState("")
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (open) setDesc("")
  }, [open])

  async function save() {
    if (!desc.trim()) {
      messageApi.warning("Vui lòng nhập mô tả")
      return
    }
    setSaving(true)
    try {
      const d = await apiCall(
        "/admin/services/bulk-desc",
        { method: "POST", body: JSON.stringify({ service_ids: ids, desc }) },
        "Cập nhật thất bại"
      )
      messageApi.success(d.message || "Cập nhật mô tả thành công!")
      onSaved()
      onClose()
    } catch (e) {
      messageApi.error(e instanceof Error ? e.message : "Cập nhật thất bại")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onCancel={onClose} footer={null} width={640} destroyOnHidden title={`Sửa mô tả hàng loạt (${ids.length} dịch vụ)`}>
      <p className="mb-2 text-[12.5px] text-[#5B6B79]">Hỗ trợ HTML cơ bản. Mô tả mới sẽ ghi đè mô tả hiện có.</p>
      <textarea
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        rows={10}
        className={`${FIELD_CLASS} h-auto py-2 font-mono`}
        placeholder="<p>Mô tả dịch vụ...</p>"
      />
      {desc && (
        <div className="mt-2 rounded-xl border border-dashed border-[#DBE0E5] p-3 text-[12.5px]">
          <div className="mb-1 text-[11px] font-semibold text-[#8996A4]">Xem trước</div>
          <div dangerouslySetInnerHTML={{ __html: desc }} />
        </div>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={`${MODAL_BTN} border border-[#DBE0E5]`}>Hủy</button>
        <button type="button" onClick={save} disabled={saving} className={`${MODAL_BTN} bg-[#4680FF] text-white`}>Lưu</button>
      </div>
    </Modal>
  )
}

export default function AdminServicesPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [services, setServices] = React.useState<ServiceRow[]>([])
  const [categories, setCategories] = React.useState<CategoryOption[]>([])
  const [stats, setStats] = React.useState({ total: 0, active: 0, inactive: 0 })
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [isChildSite, setIsChildSite] = React.useState(false)
  const [levelWarning, setLevelWarning] = React.useState(false)
  const [loading, setLoading] = React.useState(true)
  const [refreshVersion, setRefreshVersion] = React.useState(0)

  const [status, setStatus] = React.useState<"active" | "trash">("active")
  const [categoryId, setCategoryId] = React.useState("")
  const [searchInput, setSearchInput] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [perPage, setPerPage] = React.useState("20")
  const [page, setPage] = React.useState(1)
  const [selected, setSelected] = React.useState<number[]>([])
  const [levelModal, setLevelModal] = React.useState(false)
  const [attrModal, setAttrModal] = React.useState(false)
  const [descModal, setDescModal] = React.useState(false)
  const [featureModal, setFeatureModal] = React.useState<null | "enable_get_uid" | "enable_reaction">(null)
  const [syncing, setSyncing] = React.useState(false)

  const laravelBase = getApiBaseUrl()

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const params = new URLSearchParams({ status, per_page: perPage, page: String(page) })
    if (categoryId) params.set("category_id", categoryId)
    if (search) params.set("search", search)

    laravelApiFetch(`/admin/services?${params.toString()}`)
      .then(async (response) => {
        const data = (await response.json()) as ServicesResponse
        if (!response.ok) throw new Error(data.error || "Không thể tải danh sách dịch vụ.")
        if (!active) return
        setServices(data.services || [])
        setCategories(data.categories || [])
        setStats(data.stats || { total: 0, active: 0, inactive: 0 })
        setPagination(data.pagination || null)
        setIsChildSite(Boolean(data.is_child_site))
        setLevelWarning(Boolean(data.level_config_warning))
        setSelected([])
      })
      .catch((error: unknown) => {
        if (active) messageApi.error(error instanceof Error ? error.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [messageApi, refreshVersion, status, categoryId, search, perPage, page])

  const refresh = () => setRefreshVersion((v) => v + 1)

  const [editingNameId, setEditingNameId] = React.useState<number | null>(null)
  const [editingNameValue, setEditingNameValue] = React.useState("")
  const [savingRename, setSavingRename] = React.useState(false)

  function startInlineRename(s: ServiceRow) {
    setEditingNameId(s.id)
    setEditingNameValue(s.name)
  }

  function cancelInlineRename() {
    setEditingNameId(null)
    setEditingNameValue("")
  }

  async function saveInlineRename(id: number) {
    const trimmed = editingNameValue.trim()
    if (!trimmed) {
      messageApi.warning("Tên dịch vụ không được để trống.")
      return
    }
    setSavingRename(true)
    try {
      const response = await laravelApiFetch(`/admin/services/${id}/rename`, {
        method: "PATCH",
        body: JSON.stringify({ name: trimmed }),
      })
      const data = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) throw new Error(data.message || data.error || "Không thể đổi tên dịch vụ.")
      setServices((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: trimmed, is_custom_name: true } : item
        )
      )
      messageApi.success(data.message || "Đã cập nhật & khóa tên dịch vụ.")
      cancelInlineRename()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể đổi tên dịch vụ.")
    } finally {
      setSavingRename(false)
    }
  }

  async function call(path: string, init: RequestInit, fallback: string) {
    try {
      const response = await laravelApiFetch(path, init)
      const data = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) throw new Error(data.message || data.error || fallback)
      messageApi.success(data.message || "Thành công!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : fallback)
    }
  }

  function ask(title: string, content: string, okText: string, onOk: () => void) {
    if (!confirmModal) {
      if (window.confirm(content)) onOk()
      return
    }
    confirmModal.confirm({ title, content, okText, cancelText: "Hủy", okButtonProps: { danger: true }, onOk })
  }

  async function setFeature(value: "1" | "0") {
    if (!featureModal) return
    try {
      const data = await apiCall(
        "/admin/services/bulk-features",
        { method: "POST", body: JSON.stringify({ service_ids: selected, [featureModal]: value }) },
        "Cập nhật thất bại"
      )
      messageApi.success(data.message || "Cập nhật thành công!")
      setFeatureModal(null)
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Cập nhật thất bại")
    }
  }

  async function syncFromMother() {
    setSyncing(true)
    try {
      const res = await apiCall("/admin/services/sync-from-mother", { method: "POST" }, "Đồng bộ thất bại")
      messageApi.success(res.message || "Đồng bộ thành công!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Đồng bộ thất bại")
    } finally {
      setSyncing(false)
    }
  }

  async function removeTag(s: ServiceRow, index: number) {
    const next = s.tags_raw.filter((_, i) => i !== index)
    if (next.length === 0) {
      messageApi.warning("Dịch vụ phải còn ít nhất một thẻ. Dùng \"Thuộc tính dịch vụ\" để thay thế.")
      return
    }
    await call(
      `/admin/services/${s.id}/attributes`,
      { method: "PUT", body: JSON.stringify({ attributes: JSON.stringify(next) }) },
      "Không thể xóa thẻ."
    )
  }

  const deleteOne = (s: ServiceRow) =>
    ask("Xác nhận xóa", `Chuyển dịch vụ "${s.name}" vào thùng rác?`, "Xóa", () =>
      call(`/admin/services/${s.id}`, { method: "DELETE" }, "Không thể xóa dịch vụ.")
    )

  const restoreOne = (s: ServiceRow) =>
    call(`/admin/services/${s.id}/restore`, { method: "POST" }, "Không thể khôi phục dịch vụ.")

  const bulkDelete = () =>
    ask("Xác nhận xóa", `Xóa ${selected.length} dịch vụ đã chọn?`, "Xóa", () =>
      call(
        "/admin/services/bulk-delete",
        { method: "POST", body: JSON.stringify({ service_ids: selected }) },
        "Không thể xóa dịch vụ."
      )
    )

  const deleteAllServices = () => {
    const isTrash = status === "trash"
    const catNum = Number(categoryId || 0)
    const scopeText = catNum > 0 ? "trong danh mục đang lọc" : "trên toàn hệ thống"
    ask(
      isTrash ? "Xóa vĩnh viễn tất cả dịch vụ" : "Xóa tất cả dịch vụ",
      isTrash
        ? `Bạn có chắc chắn muốn xóa VĨNH VIỄN toàn bộ dịch vụ trong thùng rác ${scopeText}? Hành động này không thể hoàn tác.`
        : `Bạn có chắc chắn muốn chuyển toàn bộ dịch vụ đang hoạt động ${scopeText} vào thùng rác?`,
      isTrash ? "Xóa vĩnh viễn" : "Xóa tất cả",
      () =>
        call(
          "/admin/services/delete-all",
          {
            method: "POST",
            body: JSON.stringify({
              mode: isTrash ? "permanent" : "trash",
              category_id: catNum > 0 ? catNum : undefined,
            }),
          },
          "Không thể xóa tất cả dịch vụ."
        )
    )
  }

  const allChecked = services.length > 0 && services.every((s) => selected.includes(s.id))
  const toggleAll = () => setSelected(allChecked ? [] : services.map((s) => s.id))
  const toggleOne = (id: number) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const statCards = [
    { label: "Tổng dịch vụ", value: nf.format(stats.total), color: "#4680FF" },
    { label: "Hoạt động", value: nf.format(stats.active), color: "#2CA87F" },
    { label: "Tạm dừng", value: nf.format(stats.inactive), color: "#DC2626" },
    {
      label: "Đang xem",
      value: pagination?.total ? `${pagination.from ?? 0} - ${pagination.to ?? 0} / ${nf.format(pagination.total)}` : "0",
      color: "#06B6D4",
    },
  ]

  const OUTLINE_BTN =
    "inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3.5 text-[12.5px] font-semibold text-[#1D2630] dark:border-[#3E4853] dark:text-white"
  const BULK_BTN =
    "inline-flex items-center gap-1.5 rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold dark:border-[#3E4853] dark:text-white"

  return (
    <AdminLayout >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">
            {status === "trash" ? "Thùng rác dịch vụ" : "Quản lý dịch vụ"}
          </h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            {isChildSite ? "Dịch vụ và giá gốc được đồng bộ từ hệ thống mẹ" : "Quản lý các dịch vụ SMM trên hệ thống"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {status === "active" && (
            <button type="button" onClick={() => setLevelModal(true)} className={OUTLINE_BTN}>
              <DollarSign className="size-4" /> Cấu hình giá cấp bậc
            </button>
          )}
          {status === "trash" ? (
            <>
              {!isChildSite && (
                <button
                  type="button"
                  onClick={deleteAllServices}
                  className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#EF4444] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#DC2626]"
                >
                  <Trash2 className="size-4" /> Xóa vĩnh viễn tất cả
                </button>
              )}
              <button type="button" onClick={() => { setStatus("active"); setPage(1) }} className={OUTLINE_BTN}>
                <Undo2 className="size-4" /> Danh sách dịch vụ
              </button>
            </>
          ) : (
            !isChildSite && (
              <>
                <button
                  type="button"
                  onClick={deleteAllServices}
                  className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#EF4444] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#DC2626]"
                >
                  <Trash2 className="size-4" /> Xóa tất cả
                </button>
                <button
                  type="button"
                  onClick={() => { setStatus("trash"); setPage(1) }}
                  className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 text-[12.5px] font-semibold text-[#EF4444]"
                >
                  <Trash2 className="size-4" /> Thùng rác
                </button>
                <Link href="/admin/services/import" className={OUTLINE_BTN}>
                  <Download className="size-4" /> Nhập từ API
                </Link>
                <Link
                  href="/admin/services/create"
                  className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
                >
                  <Plus className="size-4" /> Thêm dịch vụ
                </Link>
              </>
            )
          )}
          <button type="button" onClick={refresh} className={OUTLINE_BTN} title="Làm mới">
            <RefreshCw className="size-4" />
          </button>
        </div>
      </div>

      {isChildSite && (
        <div className="mb-4 flex flex-col gap-3">
          {levelWarning && (
            <div className="rounded-2xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 text-[12.5px] text-[#B91C1C]">
              <strong>Cảnh báo: Chưa cấu hình giá bán!</strong>
              <p className="mt-1">Bạn chưa thiết lập % lợi nhuận cho các cấp bậc. Giá bán đang bằng giá gốc Panel mẹ.</p>
              <button
                type="button"
                onClick={() => setLevelModal(true)}
                className="mt-2 rounded-lg bg-[#4680FF] px-3 py-1.5 text-[12px] font-semibold text-white"
              >
                Cấu hình ngay
              </button>
            </div>
          )}
          <div className="rounded-2xl border border-[#BAE6FD] bg-[#E0F2FE] p-4 text-[12.5px] text-[#0369A1]">
            <strong>Đồng bộ Dịch vụ</strong>
            <p className="mt-1">
              Dịch vụ, giá gốc và mô tả cập nhật từ Panel mẹ. Cấu hình % tăng giá theo cấp bậc để tính giá bán.
            </p>
            <button
              type="button"
              disabled={syncing}
              onClick={syncFromMother}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#4680FF] px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-60"
            >
              <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} /> Cập nhật từ Site Mẹ
            </button>
          </div>
        </div>
      )}

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-[#DBE0E5] bg-white p-4 dark:border-[#3E4853] dark:bg-[#1D2630]">
            <div className="text-[11.5px] font-medium text-[#5B6B79] dark:text-[#8996A4]">{c.label}</div>
            <div className="mt-1 text-lg font-bold" style={{ color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <form onSubmit={submitSearch} className="grid gap-3 border-b border-[#DBE0E5]/70 p-4 dark:border-[#3E4853] md:grid-cols-[1fr_1fr_110px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-[#8996A4]" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên, ID, mã dịch vụ..."
              className={`${FIELD_CLASS} pl-9`}
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => { setCategoryId(e.target.value); setPage(1) }}
            className={FIELD_CLASS}
          >
            <option value="">— Tất cả danh mục —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <select
            value={perPage}
            onChange={(e) => { setPerPage(e.target.value); setPage(1) }}
            className={FIELD_CLASS}
          >
            {["10", "20", "50", "100"].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <button type="submit" className="h-10 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]">
            Lọc
          </button>
        </form>

        {!isChildSite && status === "active" && (
          <div className="flex flex-wrap items-center gap-3 border-b border-[#DBE0E5]/70 px-4 py-2.5 text-[12.5px] dark:border-[#3E4853]">
            <label className="flex items-center gap-2 text-[#1D2630] dark:text-white">
              <input type="checkbox" checked={allChecked} onChange={toggleAll} /> Chọn tất cả
            </label>
            {selected.length > 0 && (
              <>
                <span className="rounded-lg bg-[#4680FF]/10 px-2.5 py-1.5 font-semibold text-[#4680FF]">
                  Đã chọn: {selected.length} dịch vụ
                </span>
                <button type="button" onClick={() => setAttrModal(true)} className={BULK_BTN}>
                  <TagIcon className="size-3.5" /> Thuộc tính dịch vụ
                </button>
                <button type="button" onClick={() => setFeatureModal("enable_get_uid")} className={BULK_BTN}>
                  <Link2 className="size-3.5" /> Get UID
                </button>
                <button type="button" onClick={() => setFeatureModal("enable_reaction")} className={BULK_BTN}>
                  <SmilePlus className="size-3.5" /> Cảm xúc
                </button>
                <button type="button" onClick={() => setDescModal(true)} className={BULK_BTN}>
                  <Pencil className="size-3.5" /> Sửa mô tả hàng loạt
                </button>
                <button
                  type="button"
                  onClick={bulkDelete}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EF4444] px-3 py-1.5 font-semibold text-white"
                >
                  <Trash2 className="size-3.5" /> Xóa đã chọn
                </button>
              </>
            )}
          </div>
        )}

        <Spin spinning={loading}>
          <div className="divide-y divide-[#DBE0E5]/70 dark:divide-[#3E4853]">
            {services.length === 0 && !loading && (
              <div className="py-14 text-center text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
                <Boxes className="mx-auto mb-2 size-8 opacity-50" />
                Chưa có dịch vụ nào
              </div>
            )}
            {services.map((s) => (
              <div key={s.id} className="p-4">
                <div className="flex flex-wrap items-start gap-3">
                  {!isChildSite && status === "active" && (
                    <input type="checkbox" className="mt-1" checked={selected.includes(s.id)} onChange={() => toggleOne(s.id)} />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-semibold text-[#5B6B79]">#{s.id}</span>
                      <code className="rounded bg-[#4680FF]/10 px-1.5 py-0.5 text-[#4680FF]">Web: #{s.custom_id ?? s.service_id}</code>
                      <code className="rounded bg-[#F1F3F5] px-1.5 py-0.5 text-[#5B6B79] dark:bg-[#131920]">API: #{s.service_id}</code>
                      {s.type && <span className="rounded bg-[#F1F3F5] px-1.5 py-0.5 text-[#5B6B79] dark:bg-[#131920]">{s.type}</span>}
                      {s.provider_name && <span className="rounded bg-[#06B6D4]/10 px-1.5 py-0.5 text-[#0891B2]">{s.provider_name}</span>}
                      <span className={`rounded px-1.5 py-0.5 font-semibold ${s.is_active ? "bg-[#2CA87F]/10 text-[#2CA87F]" : "bg-[#EF4444]/10 text-[#EF4444]"}`}>
                        {s.is_active ? "Hoạt động" : "Tạm dừng"}
                      </span>
                      {s.cancel && <span className="inline-flex items-center gap-1 rounded bg-[#F59E0B]/10 px-1.5 py-0.5 text-[#B45309]"><Ban className="size-3" />Hủy</span>}
                      {s.refill && <span className="inline-flex items-center gap-1 rounded bg-[#2CA87F]/10 px-1.5 py-0.5 text-[#2CA87F]"><RotateCcw className="size-3" />Bảo hành</span>}
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                      {s.icon_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.icon_url} alt="" className="size-4 rounded object-cover" />
                      )}
                      <span>{s.platform_name}</span>
                      <span>•</span>
                      <span>{s.category_name}</span>
                    </div>
                    {editingNameId === s.id ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <input
                          type="text"
                          value={editingNameValue}
                          autoFocus
                          disabled={savingRename}
                          onChange={(e) => setEditingNameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault()
                              void saveInlineRename(s.id)
                            } else if (e.key === "Escape") {
                              cancelInlineRename()
                            }
                          }}
                          className="h-8 min-w-[220px] flex-1 rounded-lg border border-[#4680FF] bg-white px-2.5 text-[13px] font-semibold text-[#1D2630] outline-none ring-2 ring-[#4680FF]/20 dark:bg-[#131920] dark:text-white"
                        />
                        <button
                          type="button"
                          disabled={savingRename}
                          onClick={() => void saveInlineRename(s.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#2CA87F] px-2.5 text-[12px] font-semibold text-white hover:bg-[#238f6b] disabled:opacity-60"
                        >
                          <Check className="size-3.5" /> Lưu
                        </button>
                        <button
                          type="button"
                          disabled={savingRename}
                          onClick={cancelInlineRename}
                          className="inline-flex h-8 items-center rounded-lg border border-[#DBE0E5] px-2 text-[12px] text-[#5B6B79] hover:bg-slate-100 dark:border-[#3E4853] dark:text-[#8996A4] dark:hover:bg-white/5"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <h3 className="text-[14px] font-semibold text-[#1D2630] dark:text-white">
                          {s.name}
                        </h3>
                        {s.is_custom_name && (
                          <span
                            title="Tên đã sửa thủ công — Cron đồng bộ sẽ không ghi đè"
                            className="inline-flex items-center gap-0.5 rounded bg-emerald-500/12 px-1.5 py-0.5 text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400"
                          >
                            <Lock className="size-2.5" /> Khóa tên
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => startInlineRename(s)}
                          title="Sửa tên dịch vụ nhanh (Cron không ghi đè)"
                          className="inline-flex size-6 items-center justify-center rounded-md text-[#5B6B79] transition hover:bg-[#4680FF]/12 hover:text-[#4680FF] dark:text-[#8996A4]"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                      </div>
                    )}
                    {s.desc && (
                      <div
                        className="mt-1 line-clamp-3 text-[12px] text-[#5B6B79] dark:text-[#8996A4]"
                        dangerouslySetInnerHTML={{ __html: s.desc }}
                      />
                    )}
                    <div className="mt-1 text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                      Min-Max: {nf.format(s.min)} - {nf.format(s.max)}
                    </div>
                    {s.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {s.tags.map((t, i) => (
                          <span
                            key={i}
                            style={tagStyle(t)}
                            className="inline-flex items-center gap-1 rounded-md bg-[#4680FF] px-2 py-0.5 text-[11px] font-medium text-white"
                          >
                            {t.icon && t.icon_type === "image" ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={t.icon} alt="" className="size-3" />
                            ) : t.icon ? (
                              <iconify-icon icon={t.icon} width={13} height={13} />
                            ) : null}
                            {t.name}
                            {!isChildSite && status === "active" && (
                              <button type="button" title="Xóa thẻ" onClick={() => removeTag(s, i)} className="ml-0.5 opacity-70 hover:opacity-100">
                                <X className="size-3" />
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <div className="text-right">
                      <div className="text-[11px] text-[#5B6B79]">Giá gốc</div>
                      <div className="text-[15px] font-bold text-[#1D2630] dark:text-white">{money(s.rate)}</div>
                      {s.provider_currency && s.provider_currency !== "VND" && s.provider_rate !== null && (
                        <div className="text-[11px] text-[#8996A4]">
                          {s.provider_rate.toFixed(2)} {s.provider_currency}
                        </div>
                      )}
                    </div>
                    {!isChildSite && (
                      <div className="flex gap-1.5">
                        {status === "trash" ? (
                          <button
                            type="button"
                            onClick={() => restoreOne(s)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1.5 text-[12px] font-semibold text-[#10B981]"
                          >
                            <RotateCcw className="size-3.5" /> Khôi phục
                          </button>
                        ) : (
                          <>
                            <Link
                              href={`/admin/services/${s.id}/edit`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 py-1.5 text-[12px] font-semibold text-[#4680FF] dark:border-[#3E4853]"
                            >
                              <Pencil className="size-3.5" /> Sửa
                            </Link>
                            <button
                              type="button"
                              onClick={() => deleteOne(s)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 py-1.5 text-[12px] font-semibold text-[#EF4444]"
                            >
                              <Trash2 className="size-3.5" /> Xóa
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-[#DBE0E5] pt-3 text-[11.5px] dark:border-[#3E4853]">
                  <span className="font-semibold text-[#5B6B79]">Giá theo cấp bậc:</span>
                  {s.level_prices.length === 0 && <span className="text-[#8996A4]">Chưa cấu hình</span>}
                  {s.level_prices.map((lp) => (
                    <span key={lp.name} className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-2 py-1 dark:bg-[#131920]">
                      <span className="font-semibold text-[#1D2630] dark:text-white">{lp.display_name}</span>
                      <span className="text-[#4680FF]">{money(lp.final_rate)}</span>
                      <span className={lp.percent > 0 ? "text-[#2CA87F]" : "text-[#8996A4]"}>
                        {lp.percent > 0 ? `+${Number.isInteger(lp.percent) ? lp.percent : lp.percent.toFixed(1)}%` : "Gốc"}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Spin>

        {pagination && pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">
              Trang {pagination.current_page} / {pagination.last_page}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={page >= pagination.last_page}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </section>

      <LevelPricesModal open={levelModal} onClose={() => setLevelModal(false)} onSaved={refresh} />
      <BulkAttributesModal open={attrModal} ids={selected} onClose={() => setAttrModal(false)} onSaved={refresh} />
      <BulkDescModal open={descModal} ids={selected} onClose={() => setDescModal(false)} onSaved={refresh} />
      <Modal
        open={featureModal !== null}
        onCancel={() => setFeatureModal(null)}
        footer={null}
        width={360}
        title={`${featureModal === "enable_get_uid" ? "Get UID" : "Cảm xúc"} (${selected.length} dịch vụ)`}
      >
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => setFeature("1")} className={`${MODAL_BTN} bg-[#4680FF] text-white`}>Bật</button>
          <button type="button" onClick={() => setFeature("0")} className={`${MODAL_BTN} border border-[#DBE0E5]`}>Tắt</button>
        </div>
      </Modal>
    </AdminLayout>
  )
}
