"use client"

import * as React from "react"
import { Modal, Spin } from "antd"
import { CheckCircle2, Eye, EyeOff, Inbox, Landmark, LogIn, Pencil, Plus, ShieldCheck, Smartphone, Trash2, Upload, X } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface BankRow {
  id: number
  name: string
  code: string
  api_provider: string | null
  account_number: string
  account_name: string
  icon_url: string | null
  is_active: boolean
  api_token?: string | null
}

interface BankOption {
  value: string
  label: string
  code: string
  icon_url: string
}

interface Pagination {
  current_page: number
  last_page: number
  total: number
}

interface DirectGatewayConfig {
  username: string
  password?: string
  account_number: string
  account_name?: string
  has_token?: boolean
}

interface BanksResponse {
  banks?: BankRow[]
  acb?: DirectGatewayConfig | null
  msb?: DirectGatewayConfig | null
  tcb?: DirectGatewayConfig | null
  options?: BankOption[]
  pagination?: Pagination
  error?: string
}

type DirectGatewayId = "acb" | "msb" | "tcb"

interface DirectBankGatewayDef {
  id: DirectGatewayId
  code: string
  provider: string
  name: string
  shortName: string
  logo: string
  accent: string
  description: string
  usernameLabel: string
  passwordLabel: string
  usernamePlaceholder: string
  accountPlaceholder: string
  saveEndpoint: string
  oobNotice?: string
}

const DIRECT_BANK_GATEWAYS: DirectBankGatewayDef[] = [
  {
    id: "acb",
    code: "ACB",
    provider: "acb_direct",
    name: "ACB Direct API",
    shortName: "ACB",
    logo: "https://api.vietqr.io/img/ACB.png",
    accent: "#1D4ED8",
    description: "Kết nối trực tiếp API gốc ngân hàng Á Châu (ACB), tự động kiểm tra lịch sử giao dịch & cộng tiền 24/7.",
    usernameLabel: "Tài khoản đăng nhập ACB",
    passwordLabel: "Mật khẩu ACB",
    usernamePlaceholder: "Tên đăng nhập ACB App",
    accountPlaceholder: "Ví dụ: 18710021",
    saveEndpoint: "/admin/banks/acb-save",
  },
  {
    id: "msb",
    code: "MSB",
    provider: "msb_direct",
    name: "MSB Direct API",
    shortName: "MSB",
    logo: "https://api.vietqr.io/img/MSB.png",
    accent: "#F97316",
    description: "Kết nối trực tiếp API gốc Ngân hàng Hàng Hải (MSB) qua Keycloak OIDC, tự động refresh token & đối soát giao dịch 24/7.",
    usernameLabel: "Tài khoản đăng nhập MSB",
    passwordLabel: "Mật khẩu MSB",
    usernamePlaceholder: "Tên đăng nhập MSB mBank",
    accountPlaceholder: "Số tài khoản MSB",
    saveEndpoint: "/admin/banks/msb-save",
    oobNotice: "Sau khi bấm Đăng nhập & Lưu, vui lòng mở ứng dụng MSB mBank trên điện thoại để phê duyệt thông báo đăng nhập (chờ tối đa 120 giây).",
  },
  {
    id: "tcb",
    code: "TCB",
    provider: "tcb_direct",
    name: "Techcombank Direct API",
    shortName: "Techcombank",
    logo: "https://api.vietqr.io/img/TCB.png",
    accent: "#DC2626",
    description: "Kết nối trực tiếp API gốc Techcombank Mobile, tự động duy trì phiên đăng nhập & đối soát giao dịch 24/7.",
    usernameLabel: "Tài khoản đăng nhập Techcombank",
    passwordLabel: "Mật khẩu Techcombank",
    usernamePlaceholder: "Số điện thoại / Username Techcombank",
    accountPlaceholder: "Số tài khoản Techcombank",
    saveEndpoint: "/admin/banks/tcb-save",
    oobNotice: "Sau khi bấm Đăng nhập & Lưu, vui lòng mở ứng dụng Techcombank Mobile trên điện thoại để xác nhận đăng nhập (chờ tối đa 60 giây).",
  },
]

const DIRECT_PROVIDERS = new Set(["acb_direct", "msb_direct", "tcb_direct"])

interface FormState {
  name: string
  bank_option: string
  account_number: string
  account_name: string
  api_token: string
  is_active: boolean
}

const EMPTY: FormState = { name: "", bank_option: "", account_number: "", account_name: "", api_token: "", is_active: true }

const FIELD =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
const LABEL = "mb-1.5 block text-[12.5px] font-semibold text-[#1D2630] dark:text-white"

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

export default function AdminBanksPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [banks, setBanks] = React.useState<BankRow[]>([])
  const [options, setOptions] = React.useState<BankOption[]>([])
  const [directConfigs, setDirectConfigs] = React.useState<Record<DirectGatewayId, DirectGatewayConfig | null>>({
    acb: null,
    msb: null,
    tcb: null,
  })
  const [showGatewayPassword, setShowGatewayPassword] = React.useState<Record<DirectGatewayId, boolean>>({
    acb: false,
    msb: false,
    tcb: false,
  })
  const [pagination, setPagination] = React.useState<Pagination | null>(null)
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [version, setVersion] = React.useState(0)

  const [gatewayForms, setGatewayForms] = React.useState<
    Record<DirectGatewayId, { username: string; password: string; account_number: string }>
  >({
    acb: { username: "", password: "", account_number: "" },
    msb: { username: "", password: "", account_number: "" },
    tcb: { username: "", password: "", account_number: "" },
  })
  const [gatewaySaving, setGatewaySaving] = React.useState<DirectGatewayId | null>(null)
  const [activeGatewayId, setActiveGatewayId] = React.useState<DirectGatewayId>("acb")
  const activeGateway = React.useMemo(
    () => DIRECT_BANK_GATEWAYS.find((g) => g.id === activeGatewayId) || DIRECT_BANK_GATEWAYS[0],
    [activeGatewayId]
  )
  const connectedCount = React.useMemo(
    () => (["acb", "msb", "tcb"] as DirectGatewayId[]).filter((id) => Boolean(directConfigs[id])).length,
    [directConfigs]
  )

  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<BankRow | null>(null)
  const [form, setForm] = React.useState<FormState>(EMPTY)
  const [iconFile, setIconFile] = React.useState<File | null>(null)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    laravelApiFetch(`/admin/banks?page=${page}`)
      .then(async (res) => {
        const data = await parse<BanksResponse>(res, "Không thể tải danh sách ngân hàng.")
        if (!active) return
        setBanks(data.banks || [])
        setOptions(data.options || [])
        setDirectConfigs({
          acb: data.acb || null,
          msb: data.msb || null,
          tcb: data.tcb || null,
        })
        setPagination(data.pagination || null)
        setGatewayForms((prev) => ({
          acb: {
            username: prev.acb.username || data.acb?.username || "",
            password: prev.acb.password || data.acb?.password || "",
            account_number: prev.acb.account_number || data.acb?.account_number || "",
          },
          msb: {
            username: prev.msb.username || data.msb?.username || "",
            password: prev.msb.password || data.msb?.password || "",
            account_number: prev.msb.account_number || data.msb?.account_number || "",
          },
          tcb: {
            username: prev.tcb.username || data.tcb?.username || "",
            password: prev.tcb.password || data.tcb?.password || "",
            account_number: prev.tcb.account_number || data.tcb?.account_number || "",
          },
        }))
      })
      .catch((e: unknown) => {
        if (active) messageApi.error(e instanceof Error ? e.message : "Lỗi kết nối máy chủ.")
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [messageApi, page, version])

  const refresh = () => setVersion((v) => v + 1)

  async function saveDirectGateway(e: React.FormEvent, gw: DirectBankGatewayDef) {
    e.preventDefault()
    setGatewaySaving(gw.id)
    try {
      const res = await laravelApiFetch(gw.saveEndpoint, {
        method: "POST",
        body: JSON.stringify(gatewayForms[gw.id]),
      })
      const data = await parse<{ status?: string; message?: string }>(res, `Không thể lưu cấu hình ${gw.shortName}.`)
      if (data.status === "warning") messageApi.warning(data.message || "Đã lưu cấu hình.")
      else messageApi.success(data.message || `Đăng nhập ${gw.shortName} thành công!`)
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : `Không thể lưu cấu hình ${gw.shortName}.`)
    } finally {
      setGatewaySaving(null)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY)
    setIconFile(null)
    setFormOpen(true)
  }

  async function openEdit(bank: BankRow) {
    try {
      const res = await laravelApiFetch(`/admin/banks/${bank.id}`)
      const data = await parse<{ bank: BankRow }>(res, "Không thể tải ngân hàng.")
      const b = data.bank
      setEditing(b)
      setForm({
        name: b.name,
        bank_option: `${b.api_provider || "coderent"}|${b.code}`,
        account_number: b.account_number || "",
        account_name: b.account_name || "",
        api_token: DIRECT_PROVIDERS.has(b.api_provider || "") ? "" : b.api_token || "",
        is_active: b.is_active,
      })
      setIconFile(null)
      setFormOpen(true)
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể tải ngân hàng.")
    }
  }

  const isDirectEdit = DIRECT_PROVIDERS.has(editing?.api_provider || "")
  const [localPreview, setLocalPreview] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!iconFile) {
      setLocalPreview(null)
      return
    }
    const url = URL.createObjectURL(iconFile)
    setLocalPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [iconFile])
  const iconPreview = localPreview || editing?.icon_url || null
  const selectedOption = options.find((o) => o.value === form.bank_option)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("name", form.name)
    fd.append("bank_option", isDirectEdit && editing ? `${editing.api_provider}|${editing.code}` : form.bank_option)
    fd.append("account_number", form.account_number)
    fd.append("account_name", form.account_name)
    if (!isDirectEdit || form.api_token) fd.append("api_token", form.api_token)
    if (iconFile) fd.append("icon", iconFile)
    if (form.is_active) fd.append("is_active", "1")

    setSaving(true)
    try {
      const res = await laravelApiFetch(editing ? `/admin/banks/${editing.id}` : "/admin/banks", { method: "POST", body: fd })
      const data = await parse<{ message?: string }>(res, "Không thể lưu ngân hàng.")
      messageApi.success(data.message || (editing ? "Cập nhật ngân hàng thành công!" : "Thêm ngân hàng thành công!"))
      setFormOpen(false)
      refresh()
    } catch (err) {
      messageApi.error(err instanceof Error ? err.message : "Không thể lưu ngân hàng.")
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(bank: BankRow) {
    const action = async () => {
      try {
        const res = await laravelApiFetch(`/admin/banks/${bank.id}`, { method: "DELETE" })
        const data = await parse<{ message?: string }>(res, "Không thể xóa ngân hàng.")
        messageApi.success(data.message || "Xóa ngân hàng thành công!")
        refresh()
      } catch (err) {
        messageApi.error(err instanceof Error ? err.message : "Không thể xóa ngân hàng.")
      }
    }
    if (!confirmModal) {
      if (window.confirm(`Bạn có chắc chắn muốn xóa ngân hàng "${bank.name}"?`)) void action()
      return
    }
    confirmModal.confirm({
      title: "Xác nhận xóa ngân hàng",
      content: `Bạn có chắc chắn muốn xóa ngân hàng "${bank.name}"?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: action,
    })
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý ngân hàng</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">Quản lý các ngân hàng và token API</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
        >
          <Plus className="size-4" /> Thêm ngân hàng
        </button>
      </div>

      {/* Multi-Bank Direct API Hub (Auto Bank) */}
      <section className="mb-5 overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DBE0E5]/70 bg-[#F8FAFC] px-5 py-3.5 dark:border-[#3E4853] dark:bg-[#131920]">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#4680FF]/12 text-[#4680FF]">
              <ShieldCheck className="size-4.5" />
            </span>
            <div>
              <h2 className="text-[14px] font-bold text-[#1D2630] dark:text-white">
                Cổng Ngân Hàng API Gốc (Direct Auto Bank)
              </h2>
              <p className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                Chọn ngân hàng bên dưới để cấu hình kết nối API trực tiếp không qua trung gian
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" />
            {connectedCount} cổng đang kết nối
          </span>
        </div>

        {/* Gateway Selector Grid */}
        <div className="grid grid-cols-1 gap-3 border-b border-[#DBE0E5]/70 p-4 sm:grid-cols-3 dark:border-[#3E4853]">
          {DIRECT_BANK_GATEWAYS.map((gw) => {
            const isSelected = gw.id === activeGateway.id
            const cfg = directConfigs[gw.id]
            const isConnected = Boolean(cfg)
            return (
              <button
                key={gw.id}
                type="button"
                onClick={() => setActiveGatewayId(gw.id)}
                className={`relative flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition ${
                  isSelected
                    ? "border-[#4680FF] bg-[#4680FF]/[0.06] ring-2 ring-[#4680FF]/15 dark:border-[#4680FF] dark:bg-[#4680FF]/10"
                    : "border-[#DBE0E5] bg-white hover:border-[#4680FF]/50 dark:border-[#3E4853] dark:bg-[#131920]/70 dark:hover:border-[#4680FF]/50"
                }`}
              >
                <div className="flex h-9 w-full items-center justify-center rounded-lg bg-white px-2 py-1 shadow-2xs ring-1 ring-black/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={gw.logo}
                    alt={gw.shortName}
                    className="h-6 max-w-[78px] object-contain"
                  />
                </div>
                <div className="text-[12.5px] font-bold text-[#1D2630] dark:text-white">
                  {gw.shortName}
                </div>
                {isConnected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-2.5" /> Đã kết nối
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#4680FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#4680FF]">
                    Sẵn sàng
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Active Gateway Config Area */}
        <div className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-16 items-center justify-center rounded-xl bg-white p-1.5 shadow-2xs ring-1 ring-black/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeGateway.logo}
                  alt={activeGateway.shortName}
                  className="h-7 max-w-[54px] object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[14px] font-bold text-[#1D2630] dark:text-white">
                    {activeGateway.name}
                  </h3>
                  <span
                    className="rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold text-white"
                    style={{ backgroundColor: activeGateway.accent }}
                  >
                    {activeGateway.code}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                  {activeGateway.description}
                </p>
              </div>
            </div>
          </div>

          {activeGateway.oobNotice && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[12px] text-amber-700 dark:text-amber-300">
              <Smartphone className="mt-0.5 size-4 shrink-0" />
              <span>{activeGateway.oobNotice}</span>
            </div>
          )}

          <form onSubmit={(e) => saveDirectGateway(e, activeGateway)} className="grid gap-3 md:grid-cols-4">
            <div>
              <label className={LABEL}>{activeGateway.usernameLabel}</label>
              <input
                className={FIELD}
                required
                placeholder={activeGateway.usernamePlaceholder}
                value={gatewayForms[activeGateway.id].username}
                onChange={(e) =>
                  setGatewayForms((prev) => ({
                    ...prev,
                    [activeGateway.id]: { ...prev[activeGateway.id], username: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <label className={LABEL}>{activeGateway.passwordLabel}</label>
              <div className="relative">
                <input
                  type={showGatewayPassword[activeGateway.id] ? "text" : "password"}
                  className={`${FIELD} pr-10`}
                  required
                  placeholder="Nhập mật khẩu"
                  value={gatewayForms[activeGateway.id].password}
                  onChange={(e) =>
                    setGatewayForms((prev) => ({
                      ...prev,
                      [activeGateway.id]: { ...prev[activeGateway.id], password: e.target.value },
                    }))
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowGatewayPassword((prev) => ({
                      ...prev,
                      [activeGateway.id]: !prev[activeGateway.id],
                    }))
                  }
                  title={showGatewayPassword[activeGateway.id] ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-3 top-3 text-[#8996A4] hover:text-[#4680FF]"
                >
                  {showGatewayPassword[activeGateway.id] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className={LABEL}>Số tài khoản nhận tiền</label>
              <input
                className={FIELD}
                required
                placeholder={activeGateway.accountPlaceholder}
                value={gatewayForms[activeGateway.id].account_number}
                onChange={(e) =>
                  setGatewayForms((prev) => ({
                    ...prev,
                    [activeGateway.id]: { ...prev[activeGateway.id], account_number: e.target.value },
                  }))
                }
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={gatewaySaving === activeGateway.id}
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] text-[13px] font-semibold text-white transition hover:bg-[#376DFF] disabled:opacity-60"
              >
                <LogIn className="size-4" />{" "}
                {gatewaySaving === activeGateway.id
                  ? activeGateway.oobNotice
                    ? "Đang chờ xác nhận App..."
                    : "Đang đăng nhập..."
                  : "Đăng nhập & Lưu"}
              </button>
            </div>
            {directConfigs[activeGateway.id] && (
              <div className="flex items-center gap-1.5 text-[12px] text-emerald-600 md:col-span-4 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>
                  Đã kết nối cấu hình {activeGateway.shortName} ({directConfigs[activeGateway.id]?.account_number}
                  {directConfigs[activeGateway.id]?.account_name
                    ? ` — ${directConfigs[activeGateway.id]?.account_name}`
                    : ""}
                  ). Chỉnh sửa thông tin rồi bấm <strong>Đăng nhập &amp; Lưu</strong> để cập nhật.
                </span>
              </div>
            )}
          </form>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-4 py-4 dark:border-[#3E4853]">
          <Landmark className="size-5 text-[#4680FF]" />
          <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">Danh sách ngân hàng</h2>
        </div>
        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-[12.5px]">
              <thead>
                <tr className="text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                  {["#", "Icon", "Tên ngân hàng", "Mã", "Số tài khoản", "Tên chủ TK", "Status", "Thao tác"].map((h, i) => (
                    <th key={h} className={`px-4 py-3 font-semibold ${i === 7 ? "text-right" : ""}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="dark:text-white">
                {banks.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#8996A4]">
                      <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                      Chưa có ngân hàng nào
                    </td>
                  </tr>
                )}
                {banks.map((b) => (
                  <tr key={b.id} className="border-t border-[#DBE0E5]/60 dark:border-[#3E4853]">
                    <td className="px-4 py-3"><span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">#{b.id}</span></td>
                    <td className="px-4 py-3">
                      {b.icon_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.icon_url} alt={b.name} className="size-10 rounded object-cover" />
                      ) : (
                        <div className="flex size-8 items-center justify-center rounded bg-[#06B6D4]/10 text-[#0891B2]"><Landmark className="size-4" /></div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold">{b.name}</td>
                    <td className="px-4 py-3"><span className="rounded-md bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#4680FF]">{b.code}</span></td>
                    <td className="px-4 py-3 text-[#5B6B79]">{b.account_number}</td>
                    <td className="px-4 py-3 text-[#5B6B79]">{b.account_name}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${b.is_active ? "bg-[#2CA87F]/10 text-[#2CA87F]" : "bg-[#EF4444]/10 text-[#EF4444]"}`}>
                        {b.is_active ? "Hoạt động" : "Tạm dừng"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" title="Sửa" onClick={() => openEdit(b)} className="flex size-8.5 items-center justify-center rounded-full bg-[#4285F4]/10 text-[#4285F4] hover:opacity-80">
                          <Pencil className="size-4" />
                        </button>
                        <button type="button" title="Xóa" onClick={() => confirmDelete(b)} className="flex size-8.5 items-center justify-center rounded-full bg-[#DC3545]/10 text-[#DC3545] hover:opacity-80">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Spin>

        {pagination && pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-[#DBE0E5]/70 px-4 py-3 text-[12.5px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">Trang {pagination.current_page} / {pagination.last_page}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Trước</button>
              <button disabled={page >= pagination.last_page} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-[#DBE0E5] px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-[#3E4853] dark:text-white">Sau</button>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        footer={null}
        destroyOnHidden
        title={editing ? "Sửa ngân hàng" : "Thêm ngân hàng"}
      >
        <form onSubmit={submit} className="grid gap-3">
          <div>
            <label className={LABEL}>Tên ngân hàng <span className="text-[#EF4444]">*</span></label>
            <input className={FIELD} required placeholder="Ví dụ: TP Bank" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          {!isDirectEdit && (
            <div>
              <label className={LABEL}>Ngân hàng (API) <span className="text-[#EF4444]">*</span></label>
              <div className="flex items-center gap-2">
                {selectedOption && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selectedOption.icon_url} alt="" className="size-8 rounded object-contain" onError={(e) => { e.currentTarget.style.display = "none" }} />
                )}
                <select className={FIELD} required value={form.bank_option} onChange={(e) => setForm({ ...form, bank_option: e.target.value })}>
                  <option value="">Chọn ngân hàng (Coderent hoặc Direct API)</option>
                  {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
          )}
          <div>
            <label className={LABEL}>Số tài khoản <span className="text-[#EF4444]">*</span></label>
            <input className={FIELD} required placeholder="Nhập số tài khoản" value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} />
          </div>
          <div>
            <label className={LABEL}>Tên chủ tài khoản <span className="text-[#EF4444]">*</span></label>
            <input className={FIELD} required placeholder="Nhập tên chủ tài khoản" value={form.account_name} onChange={(e) => setForm({ ...form, account_name: e.target.value })} />
          </div>
          {!isDirectEdit && !DIRECT_PROVIDERS.has(form.bank_option.split("|")[0] || "") && (
            <div>
              <label className={LABEL}>Token API <span className="text-[#EF4444]">*</span></label>
              <input className={FIELD} required placeholder="Nhập token API" value={form.api_token} onChange={(e) => setForm({ ...form, api_token: e.target.value })} />
            </div>
          )}
          <div>
            <label className={LABEL}>Icon ngân hàng</label>
            <label
              htmlFor="bank-icon-input"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const f = e.dataTransfer.files?.[0]
                if (f && f.type.startsWith("image/")) setIconFile(f)
              }}
              className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-[#DBE0E5] bg-[#F8FAFC] p-4 transition hover:border-[#4680FF] hover:bg-[#4680FF]/5 dark:border-[#3E4853] dark:bg-[#131920]"
            >
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
                {iconPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={iconPreview} alt="" className="size-full object-contain p-1" />
                ) : (
                  <Landmark className="size-7 text-[#8996A4]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#4680FF]">
                  <Upload className="size-4" />
                  {iconPreview ? "Đổi ảnh khác" : "Chọn hoặc kéo thả ảnh vào đây"}
                </div>
                <div className="mt-0.5 truncate text-[11.5px] text-[#8996A4]">
                  {iconFile ? iconFile.name : "PNG, JPG, GIF, SVG, WEBP - tối đa 2MB"}
                </div>
                {!iconPreview && (
                  <div className="mt-0.5 text-[11.5px] text-[#8996A4]">Bỏ trống sẽ tự dùng logo mặc định của ngân hàng.</div>
                )}
              </div>
              {iconFile && (
                <button
                  type="button"
                  title="Bỏ ảnh đã chọn"
                  onClick={(e) => {
                    e.preventDefault()
                    setIconFile(null)
                  }}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EF4444]/10 text-[#EF4444] hover:opacity-80"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <input
              id="bank-icon-input"
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/gif,image/svg+xml,image/webp"
              className="hidden"
              onChange={(e) => setIconFile(e.target.files?.[0] || null)}
            />
          </div>
          <label className="flex items-center gap-2 text-[13px] font-semibold dark:text-white">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Kích hoạt ngân hàng này
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="h-9.5 rounded-xl border border-[#DBE0E5] px-4 text-[12.5px] font-semibold">Hủy</button>
            <button type="submit" disabled={saving} className="h-9.5 rounded-xl bg-[#4680FF] px-4 text-[12.5px] font-semibold text-white disabled:opacity-60">
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
