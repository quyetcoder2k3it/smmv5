"use client"

import * as React from "react"
import { Dropdown, Modal, Spin } from "antd"
import type { MenuProps } from "antd"
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  KeyRound,
  LogOut,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Search,
  Shield,
  ShieldOff,
  Star,
  Trash2,
  UserRound,
  Users,
  Wallet,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useConfirmModal, useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"

interface AdminUserRow {
  id: number
  name: string
  username: string
  email: string
  phone: string
  role: string
  level: string
  level_display_name: string
  balance: number
  total_deposit: number
  is_banned: boolean
  two_factor_enabled: boolean
  has_payment_pin: boolean
  registration_source: string
  registration_source_name: string
  created_at: string
}

interface UserLevelOption {
  value: string
  label: string
}

interface UserStats {
  total: number
  active: number
  banned: number
  admin: number
}

interface UsersFilters {
  search: string
  role: string
  isBanned: string
  perPage: string
}

interface UserEditFields {
  name: string
  email: string
  phone: string
  role: string
  password: string
}

const EMPTY_STATS: UserStats = { total: 0, active: 0, banned: 0, admin: 0 }
const EMPTY_FILTERS: UsersFilters = { search: "", role: "all", isBanned: "all", perPage: "20" }
const EMPTY_EDIT_FIELDS: UserEditFields = { name: "", email: "", phone: "", role: "member", password: "" }

const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none transition placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"

function formatMoney(value: number): string {
  return Number(value || 0).toLocaleString("vi-VN")
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN")
}

export default function AdminUsersPage() {
  const messageApi = useNotify()
  const confirmModal = useConfirmModal()
  const [users, setUsers] = React.useState<AdminUserRow[]>([])
  const [stats, setStats] = React.useState<UserStats>(EMPTY_STATS)
  const [levels, setLevels] = React.useState<UserLevelOption[]>([])
  const [loading, setLoading] = React.useState(true)
  const [filters, setFilters] = React.useState<UsersFilters>(EMPTY_FILTERS)
  const [filterDraft, setFilterDraft] = React.useState<UsersFilters>(EMPTY_FILTERS)
  const [page, setPage] = React.useState(1)
  const [lastPage, setLastPage] = React.useState(1)
  const [total, setTotal] = React.useState(0)
  const [refreshVersion, setRefreshVersion] = React.useState(0)
  const [actingId, setActingId] = React.useState<number | null>(null)
  const [bulkAction, setBulkAction] = React.useState("")

  const [editUser, setEditUser] = React.useState<AdminUserRow | null>(null)
  const [editFields, setEditFields] = React.useState<UserEditFields>(EMPTY_EDIT_FIELDS)
  const [editSaving, setEditSaving] = React.useState(false)

  const [balanceUser, setBalanceUser] = React.useState<AdminUserRow | null>(null)
  const [balanceType, setBalanceType] = React.useState<"add" | "subtract">("add")
  const [balanceAmount, setBalanceAmount] = React.useState("")
  const [balanceNote, setBalanceNote] = React.useState("Admin cộng tiền")
  const [balanceSaving, setBalanceSaving] = React.useState(false)

  const [levelUser, setLevelUser] = React.useState<AdminUserRow | null>(null)
  const [selectedLevel, setSelectedLevel] = React.useState("")
  const [levelSaving, setLevelSaving] = React.useState(false)

  React.useEffect(() => {
    let active = true
    const params = new URLSearchParams({
      page: String(page),
      per_page: filters.perPage,
      role: filters.role,
      is_banned: filters.isBanned,
    })
    if (filters.search.trim()) params.set("search", filters.search.trim())

    laravelApiFetch(`/admin/users?${params.toString()}`)
      .then(async (response) => {
        const data = (await response.json()) as {
          users?: AdminUserRow[]
          stats?: UserStats
          levels?: UserLevelOption[]
          pagination?: { last_page: number; total: number }
          error?: string
        }
        if (!response.ok) throw new Error(data.error || "Không thể tải danh sách thành viên.")
        if (!active) return
        setUsers(data.users || [])
        setStats(data.stats || EMPTY_STATS)
        setLevels(data.levels || [])
        setLastPage(data.pagination?.last_page || 1)
        setTotal(data.pagination?.total || 0)
      })
      .catch((error: unknown) => {
        if (active) {
          messageApi.error(error instanceof Error ? error.message : "Lỗi kết nối khi tải thành viên.")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [filters, messageApi, page, refreshVersion])

  function refresh() {
    setLoading(true)
    setRefreshVersion((version) => version + 1)
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setPage(1)
    setFilters({ ...filterDraft })
    setRefreshVersion((version) => version + 1)
  }

  function clearFilters() {
    setFilterDraft(EMPTY_FILTERS)
    setFilters(EMPTY_FILTERS)
    setLoading(true)
    setPage(1)
    setRefreshVersion((version) => version + 1)
  }

  function goToPage(nextPage: number) {
    setLoading(true)
    setPage(Math.max(1, Math.min(lastPage, nextPage)))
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
      cancelText: "Đóng",
      okButtonProps: { danger },
      onOk: action,
    })
  }

  async function requestJson(
    path: string,
    init: RequestInit = {}
  ): Promise<{ ok?: boolean; message?: string; error?: string; is_banned?: boolean; updated?: number }> {
    const response = await laravelApiFetch(path, init)
    const data = (await response.json()) as {
      ok?: boolean
      message?: string
      error?: string
      is_banned?: boolean
      updated?: number
    }
    if (!response.ok) throw new Error(data.error || data.message || "Thao tác thất bại.")
    return data
  }

  async function openEditUser(user: AdminUserRow) {
    setActingId(user.id)
    try {
      const response = await laravelApiFetch(`/admin/users/${user.id}`)
      const data = (await response.json()) as { user?: AdminUserRow; error?: string }
      if (!response.ok || !data.user) {
        throw new Error(data.error || "Không thể tải thông tin thành viên.")
      }
      setEditUser(data.user)
      setEditFields({
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone || "",
        role: data.user.role,
        password: "",
      })
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Lỗi kết nối máy chủ.")
    } finally {
      setActingId(null)
    }
  }

  function openBalanceModal(user: AdminUserRow) {
    setBalanceUser(user)
    setBalanceType("add")
    setBalanceAmount("")
    setBalanceNote("Admin cộng tiền")
  }

  function openLevelModal(user: AdminUserRow) {
    setLevelUser(user)
    setSelectedLevel(user.level)
  }

  async function handleEditSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editUser) return
    setEditSaving(true)
    try {
      const result = await requestJson(`/admin/users/${editUser.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editFields.name.trim(),
          email: editFields.email.trim(),
          phone: editFields.phone.trim(),
          role: editFields.role,
          password: editFields.password || null,
        }),
      })
      messageApi.success(result.message || "Cập nhật thông tin thành viên thành công!")
      setEditUser(null)
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể cập nhật thành viên.")
    } finally {
      setEditSaving(false)
    }
  }

  async function handleBalanceSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!balanceUser) return
    const amount = Number(balanceAmount)
    if (!Number.isFinite(amount) || amount < 1) {
      messageApi.warning("Vui lòng nhập số tiền hợp lệ.")
      return
    }

    setBalanceSaving(true)
    try {
      const result = await requestJson("/admin/users/add-balance", {
        method: "POST",
        body: JSON.stringify({
          user_id: balanceUser.id,
          type: balanceType,
          amount: Math.floor(amount),
          note: balanceNote.trim(),
        }),
      })
      if (result.ok === false) throw new Error(result.error || result.message || "Thao tác thất bại.")
      messageApi.success(result.message || "Đã cập nhật số dư!")
      setBalanceUser(null)
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể điều chỉnh số dư.")
    } finally {
      setBalanceSaving(false)
    }
  }

  async function handleLevelSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!levelUser || !selectedLevel) return
    setLevelSaving(true)
    try {
      const result = await requestJson(`/admin/users/${levelUser.id}/level`, {
        method: "POST",
        body: JSON.stringify({ level: selectedLevel }),
      })
      messageApi.success(result.message || "Đã cập nhật cấp bậc thành công!")
      setLevelUser(null)
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể cập nhật cấp bậc.")
    } finally {
      setLevelSaving(false)
    }
  }

  async function handleBan(user: AdminUserRow) {
    setActingId(user.id)
    try {
      const result = await requestJson(`/admin/users/${user.id}/toggle-ban`, { method: "POST" })
      messageApi.success(result.message || "Đã cập nhật trạng thái thành viên.")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể thay đổi trạng thái.")
    } finally {
      setActingId(null)
    }
  }

  async function handleDelete(user: AdminUserRow) {
    setActingId(user.id)
    try {
      const result = await requestJson(`/admin/users/${user.id}`, { method: "DELETE" })
      messageApi.success(result.message || "Đã xóa thành viên thành công!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể xóa thành viên.")
    } finally {
      setActingId(null)
    }
  }

  async function handleTwoFactorReset(user: AdminUserRow) {
    setActingId(user.id)
    try {
      const result = await requestJson(`/admin/users/${user.id}/disable-2fa`, { method: "POST" })
      messageApi.success(result.message || "Đã tắt 2FA cho thành viên!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể tắt 2FA.")
    } finally {
      setActingId(null)
    }
  }

  async function handlePinReset(user: AdminUserRow) {
    setActingId(user.id)
    try {
      const result = await requestJson(`/admin/users/${user.id}/reset-payment-pin`, { method: "POST" })
      messageApi.success(result.message || "Đã reset mã PIN thanh toán!")
      refresh()
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể reset mã PIN.")
    } finally {
      setActingId(null)
    }
  }

  function handleUserMenuAction(user: AdminUserRow, key: string) {
    if (key === "edit") void openEditUser(user)
    if (key === "balance") openBalanceModal(user)
    if (key === "level") openLevelModal(user)
    if (key === "two-factor") {
      confirmAction(
        "Tắt xác thực 2FA?",
        `Tắt xác thực hai yếu tố cho tài khoản ${user.username}.`,
        "Tắt 2FA",
        () => handleTwoFactorReset(user),
        true
      )
    }
    if (key === "pin") {
      confirmAction(
        "Reset mã PIN thanh toán?",
        `Mã PIN thanh toán của ${user.username} sẽ bị xóa.`,
        "Reset PIN",
        () => handlePinReset(user),
        true
      )
    }
    if (key === "ban") {
      confirmAction(
        user.is_banned ? "Gỡ ban thành viên?" : "Ban thành viên?",
        `${user.is_banned ? "Mở khóa" : "Khóa"} tài khoản ${user.username}?`,
        user.is_banned ? "Gỡ ban" : "Ban",
        () => handleBan(user),
        !user.is_banned
      )
    }
    if (key === "delete") {
      confirmAction(
        "Xóa thành viên?",
        `Tài khoản ${user.username} sẽ bị xóa vĩnh viễn.`,
        "Xóa thành viên",
        () => handleDelete(user),
        true
      )
    }
  }

  function getUserMenuItems(user: AdminUserRow): MenuProps["items"] {
    const items: NonNullable<MenuProps["items"]> = [
      { key: "edit", icon: <Pencil className="size-4" />, label: "Sửa thông tin" },
      { key: "balance", icon: <Wallet className="size-4" />, label: "Cộng/Trừ tiền" },
      { key: "level", icon: <Star className="size-4" />, label: "Cấp bậc" },
    ]
    if (user.two_factor_enabled) {
      items.push({
        key: "two-factor",
        icon: <ShieldOff className="size-4" />,
        label: "Tắt 2FA",
      })
    }
    if (user.has_payment_pin) {
      items.push({ key: "pin", icon: <KeyRound className="size-4" />, label: "Reset PIN" })
    }
    if (user.role !== "admin") {
      items.push({ type: "divider" })
      items.push({
        key: "ban",
        icon: user.is_banned ? <CheckCircle2 className="size-4" /> : <Ban className="size-4" />,
        label: user.is_banned ? "Gỡ ban" : "Ban",
        danger: !user.is_banned,
      })
      items.push({
        key: "delete",
        icon: <Trash2 className="size-4" />,
        label: "Xóa thành viên",
        danger: true,
      })
    }
    return items
  }

  function handleBulkAction(kind: "logout" | "regenerate") {
    const logout = kind === "logout"
    confirmAction(
      logout ? "Đăng xuất tất cả thành viên?" : "Tạo lại API key?",
      logout
        ? "Tất cả phiên đăng nhập của thành viên khác sẽ bị kết thúc."
        : "API key hiện tại của các thành viên sẽ được thay thế.",
      logout ? "Đăng xuất" : "Tạo lại API key",
      async () => {
        setBulkAction(kind)
        try {
          const result = await requestJson(
            logout ? "/admin/users/logout-all" : "/admin/users/regenerate-all-api-keys",
            { method: "POST" }
          )
          messageApi.success(result.message || "Thao tác thành công!")
          refresh()
        } catch (error) {
          messageApi.error(error instanceof Error ? error.message : "Không thể hoàn tất thao tác.")
        } finally {
          setBulkAction("")
        }
      },
      !logout
    )
  }

  async function exportEmails() {
    setBulkAction("export")
    try {
      const response = await laravelApiFetch("/admin/users/export-emails")
      if (!response.ok) {
        const data = (await response.json()) as { error?: string; message?: string }
        throw new Error(data.error || data.message || "Không thể xuất danh sách email.")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      const disposition = response.headers.get("content-disposition") || ""
      const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "users_emails.csv"
      anchor.href = url
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Không thể xuất danh sách email.")
    } finally {
      setBulkAction("")
    }
  }

  const firstVisiblePage = Math.max(1, page - 2)
  const lastVisiblePage = Math.min(lastPage, page + 2)
  const visiblePages = Array.from(
    { length: lastVisiblePage - firstVisiblePage + 1 },
    (_, index) => firstVisiblePage + index
  )

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2630] dark:text-white">Quản lý thành viên</h1>
          <p className="mt-1 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Quản lý tài khoản, số dư và cấp bậc thành viên
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void exportEmails()}
            disabled={Boolean(bulkAction)}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] bg-white px-3.5 text-[12.5px] font-semibold text-[#1D2630] hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:bg-[#1D2630] dark:text-white"
          >
            <Download className="size-3.5" />
            {bulkAction === "export" ? "Đang xuất..." : "Xuất Email"}
          </button>
          <button
            type="button"
            onClick={() => handleBulkAction("logout")}
            disabled={Boolean(bulkAction)}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] bg-white px-3.5 text-[12.5px] font-semibold text-[#1D2630] hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:bg-[#1D2630] dark:text-white"
          >
            <LogOut className="size-3.5" />
            Đăng xuất tất cả
          </button>
          <button
            type="button"
            onClick={() => handleBulkAction("regenerate")}
            disabled={Boolean(bulkAction)}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#DBE0E5] bg-white px-3.5 text-[12.5px] font-semibold text-[#1D2630] hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:bg-[#1D2630] dark:text-white"
          >
            <KeyRound className="size-3.5" />
            Tạo lại API Key
          </button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Tổng thành viên", value: stats.total, icon: Users, tone: "text-[#4680FF] bg-[#4680FF]/10" },
          { label: "Hoạt động", value: stats.active, icon: CheckCircle2, tone: "text-[#21976C] bg-[#2CA87F]/10" },
          { label: "Bị ban", value: stats.banned, icon: Ban, tone: "text-[#DC2626] bg-[#DC2626]/10" },
          { label: "Quản trị viên", value: stats.admin, icon: Shield, tone: "text-[#7C3AED] bg-[#7C3AED]/10" },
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
              <span>
                <span className="block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">{stat.label}</span>
                <span className="mt-0.5 block text-xl font-bold text-[#1D2630] dark:text-white">
                  {formatMoney(stat.value)}
                </span>
              </span>
            </div>
          )
        })}
      </div>

      <section className="mb-4 rounded-2xl border border-[#DBE0E5] bg-white p-4 shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <form onSubmit={applyFilters} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(230px,1.6fr)_minmax(150px,1fr)_minmax(170px,1fr)_minmax(130px,0.8fr)_auto]">
          <label className="block">
            <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
              Tìm kiếm
            </span>
            <span className="relative block">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8996A4]" />
              <input
                type="search"
                value={filterDraft.search}
                onChange={(event) => setFilterDraft((draft) => ({ ...draft, search: event.target.value }))}
                placeholder="Username, tên, email, SĐT..."
                className={`${FIELD_CLASS} pl-9`}
              />
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
              Vai trò
            </span>
            <select
              value={filterDraft.role}
              onChange={(event) => setFilterDraft((draft) => ({ ...draft, role: event.target.value }))}
              className={FIELD_CLASS}
            >
              <option value="all">Tất cả vai trò</option>
              <option value="admin">Admin</option>
              <option value="member">Thành viên</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
              Trạng thái
            </span>
            <select
              value={filterDraft.isBanned}
              onChange={(event) => setFilterDraft((draft) => ({ ...draft, isBanned: event.target.value }))}
              className={FIELD_CLASS}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Hoạt động</option>
              <option value="banned">Bị ban</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11.5px] font-semibold text-[#5B6B79] dark:text-[#8996A4]">
              Hiển thị
            </span>
            <select
              value={filterDraft.perPage}
              onChange={(event) => setFilterDraft((draft) => ({ ...draft, perPage: event.target.value }))}
              className={FIELD_CLASS}
            >
              {[10, 20, 50, 100].map((count) => (
                <option key={count} value={count}>{count} dòng</option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#4680FF] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#376DFF]"
            >
              <Search className="size-3.5" />
              Tìm kiếm
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#DBE0E5] px-3 text-[12.5px] font-semibold text-[#5B6B79] hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:text-[#8996A4]"
            >
              <RefreshCw className="size-3.5" />
              Xóa lọc
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DBE0E5]/70 px-4 py-3.5 dark:border-[#3E4853]">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#1D2630] dark:text-white">
            <Users className="size-4 text-[#4680FF]" />
            Danh sách thành viên
            <span className="rounded-full bg-[#4680FF]/10 px-2 py-0.5 text-[11px] font-bold text-[#4680FF]">
              {formatMoney(total)}
            </span>
          </h2>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-xl bg-[#4680FF] px-3 text-[12px] font-semibold text-white hover:bg-[#376DFF] disabled:opacity-50"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Làm mới
          </button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <Spin size="large" />
            </div>
          ) : users.length === 0 ? (
            <div className="flex min-h-[270px] flex-col items-center justify-center px-4 text-center">
              <Users className="mb-3 size-10 text-[#8996A4]/50" />
              <p className="text-sm font-bold text-[#1D2630] dark:text-white">Không tìm thấy thành viên nào</p>
              <p className="mt-1 text-[12px] text-[#8996A4]">Thử thay đổi bộ lọc để xem kết quả</p>
            </div>
          ) : (
            <table className="w-full min-w-[1100px] text-left text-[12.5px]">
              <thead className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                <tr>
                  <th className="px-4 py-3">Thành viên / Thông tin</th>
                  <th className="px-4 py-3">Vai trò &amp; Cấp bậc</th>
                  <th className="px-4 py-3 text-right">Số dư / Tổng nạp</th>
                  <th className="px-4 py-3 text-center">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                {users.map((user) => (
                  <tr key={user.id} className="align-top hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#4680FF]/10 text-[#4680FF]">
                          <UserRound className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#1D2630] dark:text-white">
                            {user.username}
                            {user.role === "admin" && (
                              <span className="rounded bg-[#DC2626]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#DC2626]">
                                ADMIN
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[10.5px] text-[#8996A4]">#{user.id} · {user.name}</span>
                          <span className="mt-1 block break-all text-[11px] text-[#5B6B79] dark:text-[#8996A4]">
                            {user.email}
                          </span>
                          {user.phone && (
                            <span className="mt-0.5 block text-[11px] text-[#8996A4]">{user.phone}</span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          user.role === "admin"
                            ? "bg-[#DC2626]/10 text-[#DC2626]"
                            : "bg-[#4680FF]/10 text-[#4680FF]"
                        }`}>
                          {user.role === "admin" ? "Admin" : "Thành viên"}
                        </span>
                        <span className="rounded-md bg-[#06B6D4]/10 px-2 py-0.5 text-[10px] font-bold text-[#0891B2]">
                          {user.level_display_name || user.level || "—"}
                        </span>
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          user.registration_source === "google"
                            ? "bg-[#DC2626]/10 text-[#DC2626]"
                            : user.registration_source === "zalo"
                              ? "bg-[#4680FF]/10 text-[#4680FF]"
                              : "bg-[#64748B]/10 text-[#64748B]"
                        }`}>
                          {user.registration_source_name || "Web"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="font-mono font-bold text-[#21976C]">{formatMoney(user.balance)}₫</div>
                      <div className="mt-0.5 text-[10.5px] text-[#8996A4]">
                        Nạp: {formatMoney(user.total_deposit)}₫
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        user.is_banned
                          ? "bg-[#DC2626]/10 text-[#DC2626]"
                          : "bg-[#2CA87F]/10 text-[#21976C]"
                      }`}>
                        {user.is_banned ? "Bị ban" : "Hoạt động"}
                      </span>
                      {user.two_factor_enabled && (
                        <span className="ml-1 inline-flex rounded-md bg-[#2CA87F]/10 px-2 py-0.5 text-[10px] font-bold text-[#21976C]">
                          2FA
                        </span>
                      )}
                      <div className="mt-1 whitespace-nowrap text-[10px] text-[#8996A4]">
                        {formatDate(user.created_at)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Sửa thông tin"
                          disabled={actingId === user.id}
                          onClick={() => void openEditUser(user)}
                          className="inline-flex size-8 items-center justify-center rounded-lg bg-[#E9F0FF] text-[#4680FF] hover:bg-[#4680FF] hover:text-white disabled:opacity-50 dark:bg-[#4680FF]/20"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <Dropdown
                          trigger={["click"]}
                          placement="bottomRight"
                          menu={{
                            items: getUserMenuItems(user),
                            onClick: ({ key }) => handleUserMenuAction(user, key),
                          }}
                        >
                          <button
                            type="button"
                            title="Thao tác khác"
                            disabled={actingId === user.id}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#DBE0E5] text-[#5B6B79] hover:border-[#4680FF] hover:text-[#4680FF] disabled:opacity-50 dark:border-[#3E4853] dark:text-[#8996A4]"
                          >
                            <MoreHorizontal className="size-4" />
                          </button>
                        </Dropdown>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {!loading && lastPage > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DBE0E5]/70 px-4 py-3 text-[12px] dark:border-[#3E4853]">
            <span className="text-[#5B6B79] dark:text-[#8996A4]">
              Trang {page} / {lastPage} · {formatMoney(total)} thành viên
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 font-semibold disabled:opacity-40 dark:border-[#3E4853]"
              >
                <ChevronLeft className="size-3.5" />
                Trước
              </button>
              {firstVisiblePage > 1 && (
                <>
                  <button type="button" onClick={() => goToPage(1)} className="h-8 min-w-8 rounded-lg border border-[#DBE0E5] px-2 dark:border-[#3E4853]">1</button>
                  {firstVisiblePage > 2 && <span className="px-1 text-[#8996A4]">…</span>}
                </>
              )}
              {visiblePages.map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  className={`h-8 min-w-8 rounded-lg border px-2 font-semibold ${
                    pageNumber === page
                      ? "border-[#4680FF] bg-[#4680FF] text-white"
                      : "border-[#DBE0E5] text-[#5B6B79] dark:border-[#3E4853] dark:text-[#8996A4]"
                  }`}
                >
                  {pageNumber}
                </button>
              ))}
              {lastVisiblePage < lastPage && (
                <>
                  {lastVisiblePage < lastPage - 1 && <span className="px-1 text-[#8996A4]">…</span>}
                  <button type="button" onClick={() => goToPage(lastPage)} className="h-8 min-w-8 rounded-lg border border-[#DBE0E5] px-2 dark:border-[#3E4853]">{lastPage}</button>
                </>
              )}
              <button
                type="button"
                disabled={page >= lastPage}
                onClick={() => goToPage(page + 1)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DBE0E5] px-2.5 font-semibold disabled:opacity-40 dark:border-[#3E4853]"
              >
                Sau
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={Boolean(editUser)}
        onCancel={() => {
          if (!editSaving) setEditUser(null)
        }}
        centered
        mask={{ closable: !editSaving }}
        title={`Sửa thông tin thành viên${editUser ? ` — ${editUser.username}` : ""}`}
        footer={null}
      >
        <form onSubmit={handleEditSubmit} className="space-y-3.5 pt-2">
          <label className="block text-[12.5px] font-semibold">
            Họ tên <span className="text-red-500">*</span>
            <input
              type="text"
              required
              maxLength={255}
              value={editFields.name}
              onChange={(event) => setEditFields((fields) => ({ ...fields, name: event.target.value }))}
              placeholder="Nhập họ tên"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>
          <label className="block text-[12.5px] font-semibold">
            Email <span className="text-red-500">*</span>
            <input
              type="email"
              required
              value={editFields.email}
              onChange={(event) => setEditFields((fields) => ({ ...fields, email: event.target.value }))}
              placeholder="email@example.com"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>
          <label className="block text-[12.5px] font-semibold">
            Số điện thoại
            <input
              type="text"
              maxLength={20}
              value={editFields.phone}
              onChange={(event) => setEditFields((fields) => ({ ...fields, phone: event.target.value }))}
              placeholder="Số điện thoại (tùy chọn)"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>
          <label className="block text-[12.5px] font-semibold">
            Vai trò <span className="text-red-500">*</span>
            <select
              required
              value={editFields.role}
              onChange={(event) => setEditFields((fields) => ({ ...fields, role: event.target.value }))}
              className={`${FIELD_CLASS} mt-1`}
            >
              <option value="member">Thành viên</option>
              <option value="admin">Quản trị viên</option>
            </select>
          </label>
          <label className="block text-[12.5px] font-semibold">
            Mật khẩu mới
            <input
              type="password"
              minLength={6}
              autoComplete="new-password"
              value={editFields.password}
              onChange={(event) => setEditFields((fields) => ({ ...fields, password: event.target.value }))}
              placeholder="Để trống nếu không đổi"
              className={`${FIELD_CLASS} mt-1`}
            />
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setEditUser(null)} className="h-9 rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold dark:border-[#3E4853]">
              Đóng
            </button>
            <button type="submit" disabled={editSaving} className="h-9 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white disabled:opacity-55">
              {editSaving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(balanceUser)}
        onCancel={() => {
          if (!balanceSaving) setBalanceUser(null)
        }}
        centered
        mask={{ closable: !balanceSaving }}
        title={`Cộng/Trừ tiền${balanceUser ? ` — ${balanceUser.username}` : ""}`}
        footer={null}
      >
        <form onSubmit={handleBalanceSubmit} className="space-y-3.5 pt-2">
          <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
            Cộng hoặc trừ số dư vào tài khoản thành viên
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setBalanceType("add")
                setBalanceNote("Admin cộng tiền")
              }}
              className={`h-9 rounded-xl border text-[13px] font-bold ${
                balanceType === "add"
                  ? "border-[#2CA87F] bg-[#2CA87F] text-white"
                  : "border-[#DBE0E5] text-[#5B6B79] dark:border-[#3E4853] dark:text-[#8996A4]"
              }`}
            >
              + Cộng tiền
            </button>
            <button
              type="button"
              onClick={() => {
                setBalanceType("subtract")
                setBalanceNote("Admin trừ tiền")
              }}
              className={`h-9 rounded-xl border text-[13px] font-bold ${
                balanceType === "subtract"
                  ? "border-[#DC2626] bg-[#DC2626] text-white"
                  : "border-[#DBE0E5] text-[#5B6B79] dark:border-[#3E4853] dark:text-[#8996A4]"
              }`}
            >
              - Trừ tiền
            </button>
          </div>
          <label className="block text-[12.5px] font-semibold">
            Số tiền (VND) <span className="text-red-500">*</span>
            <input
              type="number"
              min={1}
              step={1}
              required
              value={balanceAmount}
              onChange={(event) => setBalanceAmount(event.target.value)}
              placeholder="Ví dụ: 100000"
              className={`${FIELD_CLASS} mt-1 font-mono`}
            />
          </label>
          <label className="block text-[12.5px] font-semibold">
            Ghi chú
            <textarea
              rows={3}
              maxLength={500}
              value={balanceNote}
              onChange={(event) => setBalanceNote(event.target.value)}
              placeholder="Ghi chú (tùy chọn)"
              className={`${FIELD_CLASS} mt-1 h-auto py-2`}
            />
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setBalanceUser(null)} className="h-9 rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold dark:border-[#3E4853]">
              Đóng
            </button>
            <button type="submit" disabled={balanceSaving} className="h-9 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white disabled:opacity-55">
              {balanceSaving ? "Đang xử lý..." : "Xác nhận"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(levelUser)}
        onCancel={() => {
          if (!levelSaving) setLevelUser(null)
        }}
        centered
        mask={{ closable: !levelSaving }}
        title={`Cấp bậc thành viên${levelUser ? ` — ${levelUser.username}` : ""}`}
        footer={null}
      >
        <form onSubmit={handleLevelSubmit} className="space-y-4 pt-2">
          <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
            Chọn cấp bậc áp dụng cho thành viên
          </p>
          <label className="block text-[12.5px] font-semibold">
            Cấp bậc <span className="text-red-500">*</span>
            <select
              required
              value={selectedLevel}
              onChange={(event) => setSelectedLevel(event.target.value)}
              className={`${FIELD_CLASS} mt-1`}
            >
              <option value="">— Chọn cấp bậc —</option>
              {levels.map((level) => (
                <option key={level.value} value={level.value}>{level.label}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setLevelUser(null)} className="h-9 rounded-xl border border-[#DBE0E5] px-4 text-[13px] font-semibold dark:border-[#3E4853]">
              Đóng
            </button>
            <button type="submit" disabled={levelSaving || !selectedLevel} className="h-9 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white disabled:opacity-55">
              {levelSaving ? "Đang cập nhật..." : "Cập nhật"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
