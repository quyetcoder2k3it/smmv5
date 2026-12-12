"use client"

import * as React from "react"
import {
  Check,
  History,
  MinusCircle,
  PlusCircle,
  Search,
  UserRound,
  Wallet,
  X,
} from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { getApiBaseUrl, laravelApiFetch } from "@/lib/api-client"

interface SearchUser {
  id: number
  username: string
  email: string
  phone: string
  balance: number
}

interface ManualBalanceTransaction {
  id: number
  user_id: number
  username: string
  amount: number
  description: string
  balance_before: number
  balance_after: number
  created_at: string | null
}

const QUICK_AMOUNTS = [50000, 100000, 200000, 500000, 1000000]

function formatMoney(value: number): string {
  return Number(value || 0).toLocaleString("vi-VN")
}

function formatDate(value: string | null): { time: string; date: string } {
  if (!value) return { time: "--:--", date: "--/--/----" }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { time: "--:--", date: "--/--/----" }
  return {
    time: date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    date: date.toLocaleDateString("vi-VN"),
  }
}

export default function AdminAddBalancePage() {
  const messageApi = useNotify()
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<SearchUser[]>([])
  const [searching, setSearching] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [selectedUser, setSelectedUser] = React.useState<SearchUser | null>(null)
  const [type, setType] = React.useState<"add" | "subtract">("add")
  const [amount, setAmount] = React.useState("")
  const [note, setNote] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [transactions, setTransactions] = React.useState<ManualBalanceTransaction[]>([])
  const [loadingTransactions, setLoadingTransactions] = React.useState(true)

  const fetchTransactions = React.useCallback(async () => {
    const response = await laravelApiFetch("/admin/users/manual-balance-transactions")
    const data = (await response.json()) as {
      transactions?: ManualBalanceTransaction[]
      error?: string
    }
    if (!response.ok) {
      throw new Error(data.error || "Không thể tải lịch sử điều chỉnh.")
    }
    return data.transactions || []
  }, [])

  React.useEffect(() => {
    let active = true
    fetchTransactions()
      .then((items) => {
        if (active) setTransactions(items)
      })
      .catch((error: unknown) => {
        if (active) {
          messageApi.error(error instanceof Error ? error.message : "Lỗi kết nối khi tải lịch sử điều chỉnh.")
        }
      })
      .finally(() => {
        if (active) setLoadingTransactions(false)
      })
    return () => {
      active = false
    }
  }, [fetchTransactions, messageApi])

  React.useEffect(() => {
    const search = query.trim()
    if (search.length < 2) {
      return
    }

    let active = true
    const timeout = window.setTimeout(async () => {
      setSearching(true)
      try {
        const params = new URLSearchParams({ q: search })
        const response = await laravelApiFetch(`/admin/users/search?${params.toString()}`)
        const data = (await response.json()) as { users?: SearchUser[]; error?: string }
        if (!response.ok) {
          if (active) messageApi.error(data.error || "Không thể tìm thành viên.")
          return
        }

        if (!active) return
        const users = data.users || []
        setResults(users)

        if (users.length === 1) {
          const user = users[0]
          if (user.username.toLowerCase() === search.toLowerCase() || String(user.id) === search) {
            setSelectedUser(user)
            setSearchOpen(false)
            setQuery("")
            setResults([])
          }
        }
      } catch {
        if (active) messageApi.error("Lỗi kết nối khi tìm thành viên.")
      } finally {
        if (active) setSearching(false)
      }
    }, 300)

    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [messageApi, query])

  function chooseUser(user: SearchUser) {
    setSelectedUser(user)
    setSearchOpen(false)
    setQuery("")
    setResults([])
  }

  function clearSelection() {
    setSelectedUser(null)
    setQuery("")
    setResults([])
    setSearchOpen(false)
  }

  async function loadTransactions() {
    setLoadingTransactions(true)
    try {
      setTransactions(await fetchTransactions())
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "Lỗi kết nối khi tải lịch sử điều chỉnh.")
    } finally {
      setLoadingTransactions(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedUser) {
      messageApi.warning("Vui lòng tìm và chọn một thành viên.")
      return
    }

    const numericAmount = Number(amount)
    if (!Number.isFinite(numericAmount) || numericAmount < 1000) {
      messageApi.warning("Số tiền điều chỉnh tối thiểu là 1.000₫.")
      return
    }

    setSubmitting(true)
    try {
      const response = await laravelApiFetch("/admin/users/add-balance", {
        method: "POST",
        body: JSON.stringify({
          user_id: selectedUser.id,
          amount: numericAmount,
          type,
          note: note.trim(),
        }),
      })
      const data = (await response.json()) as {
        status?: string
        message?: string
        error?: string
      }
      if (!response.ok || data.status !== "success") {
        messageApi.error(data.message || data.error || "Không thể điều chỉnh số dư.")
        return
      }

      messageApi.success(data.message || "Điều chỉnh số dư thành công!")
      clearSelection()
      setAmount("")
      setNote("")
      await loadTransactions()
    } catch {
      messageApi.error("Lỗi kết nối máy chủ.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-[#4680FF] text-white shadow-sm">
          <Wallet className="size-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-[#1D2630] dark:text-white">Điều chỉnh quỹ thành viên</h1>
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Thực hiện cộng hoặc trừ số dư thủ công cho thành viên hệ thống
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(360px,0.9fr)_minmax(0,1.35fr)]">
        <section className="overflow-visible rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
            <Wallet className="size-4 text-[#4680FF]" />
            <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">Thông tin</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-5">
            <div>
              <label className="mb-2 flex items-center justify-between text-[13px] font-bold text-[#1D2630] dark:text-white">
                <span>1. Tìm kiếm thành viên <span className="text-red-500">*</span></span>
                {selectedUser && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="font-medium text-[#4680FF] hover:underline"
                  >
                    Thay đổi
                  </button>
                )}
              </label>

              {selectedUser ? (
                <div className="flex items-center gap-3 rounded-xl border border-[#4680FF]/20 bg-[#4680FF]/5 p-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#4680FF] text-white">
                    <Check className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-[#1D2630] dark:text-white">
                      {selectedUser.username}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11.5px] text-[#5B6B79] dark:text-[#8996A4]">
                      <span>ID: #{selectedUser.id}</span>
                      <span className="border-l border-[#DBE0E5] pl-2 dark:border-[#3E4853]">
                        Số dư:{" "}
                        <strong className="text-[#2CA87F]">
                          {formatMoney(selectedUser.balance)}₫
                        </strong>
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearSelection}
                    aria-label="Bỏ chọn thành viên"
                    className="rounded-lg p-1.5 text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8996A4]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => {
                        const nextQuery = event.target.value
                        setQuery(nextQuery)
                      setSearchOpen(true)
                        setResults([])
                        setSearching(nextQuery.trim().length >= 2)
                    }}
                    onFocus={() => setSearchOpen(true)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && results.length > 0) {
                        event.preventDefault()
                        chooseUser(results[0])
                      }
                      if (event.key === "Escape") setSearchOpen(false)
                    }}
                    placeholder="Nhập ID, username, email hoặc SĐT..."
                    autoComplete="off"
                    className="h-11 w-full rounded-xl border border-[#DBE0E5] bg-white pr-3 pl-10 text-[13px] text-[#1D2630] outline-none placeholder:text-[#8996A4] focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
                  />
                  {searchOpen && query.trim().length >= 2 && (
                    <div className="absolute top-full right-0 left-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-xl border border-[#DBE0E5] bg-white shadow-xl dark:border-[#3E4853] dark:bg-[#1D2630]">
                      {searching ? (
                        <div className="p-4 text-center text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                          Đang tìm...
                        </div>
                      ) : results.length > 0 ? (
                        results.map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => chooseUser(user)}
                            className="flex w-full items-center gap-2.5 border-b border-[#DBE0E5]/60 p-3 text-left last:border-0 hover:bg-[#F8F9FA] dark:border-[#3E4853] dark:hover:bg-white/[0.03]"
                          >
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#4680FF]/10 text-[#4680FF]">
                              <UserRound className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2">
                                <span className="truncate text-[13px] font-bold text-[#1D2630] dark:text-white">
                                  {user.username}
                                </span>
                                <span className="shrink-0 rounded bg-[#F8F9FA] px-1.5 py-0.5 text-[10px] font-bold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                                  ID: #{user.id}
                                </span>
                              </span>
                              <span className="mt-1 flex items-center justify-between gap-2">
                                <span className="truncate text-[11px] text-[#8996A4]">
                                  {user.email || user.phone || "N/A"}
                                </span>
                                <span className="shrink-0 text-[11px] font-bold text-[#2CA87F]">
                                  {formatMoney(user.balance)}₫
                                </span>
                              </span>
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="p-4 text-center text-[12px] text-[#8996A4]">
                          Không tìm thấy thành viên phù hợp
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <fieldset>
              <legend className="mb-2 text-[13px] font-bold text-[#1D2630] dark:text-white">
                2. Loại thao tác <span className="text-red-500">*</span>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={type === "add"}
                  onClick={() => setType("add")}
                  className={`flex h-[84px] flex-col items-center justify-center gap-1 rounded-xl border text-[13px] font-bold transition ${
                    type === "add"
                      ? "border-[#2CA87F] bg-[#2CA87F]/10 text-[#21976C] dark:bg-[#2CA87F]/15"
                      : "border-[#DBE0E5] text-[#5B6B79] hover:border-[#2CA87F] dark:border-[#3E4853] dark:text-[#8996A4]"
                  }`}
                >
                  <PlusCircle className="size-6" />
                  Cộng tiền
                </button>
                <button
                  type="button"
                  aria-pressed={type === "subtract"}
                  onClick={() => setType("subtract")}
                  className={`flex h-[84px] flex-col items-center justify-center gap-1 rounded-xl border text-[13px] font-bold transition ${
                    type === "subtract"
                      ? "border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:bg-[#DC2626]/15"
                      : "border-[#DBE0E5] text-[#5B6B79] hover:border-[#DC2626] dark:border-[#3E4853] dark:text-[#8996A4]"
                  }`}
                >
                  <MinusCircle className="size-6" />
                  Trừ tiền
                </button>
              </div>
            </fieldset>

            <div>
              <label htmlFor="balance-amount" className="mb-2 block text-[13px] font-bold text-[#1D2630] dark:text-white">
                3. Số tiền điều chỉnh <span className="text-red-500">*</span>
              </label>
              <div className="flex h-[58px] overflow-hidden rounded-xl border border-[#DBE0E5] focus-within:border-[#4680FF] focus-within:ring-2 focus-within:ring-[#4680FF]/10 dark:border-[#3E4853]">
                <input
                  id="balance-amount"
                  type="number"
                  min={1000}
                  step={1}
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0"
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-center font-mono text-2xl font-bold text-[#4680FF] outline-none dark:text-white"
                />
                <span className="flex items-center border-l border-[#DBE0E5] px-4 text-sm font-bold text-[#5B6B79] dark:border-[#3E4853] dark:text-[#8996A4]">
                  ₫
                </span>
              </div>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {QUICK_AMOUNTS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAmount(String(value))}
                    className="rounded-full border border-[#DBE0E5] bg-[#F8F9FA] px-3 py-1.5 text-[11.5px] font-semibold text-[#5B6B79] transition hover:-translate-y-0.5 hover:border-[#4680FF] hover:text-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920] dark:text-[#8996A4]"
                  >
                    {value >= 1000000 ? `${value / 1000000} triệu` : `${value / 1000}k`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="balance-note" className="mb-2 block text-[13px] font-bold text-[#1D2630] dark:text-white">
                4. Lý do điều chỉnh
              </label>
              <textarea
                id="balance-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={500}
                rows={2}
                placeholder="Nhập lý do (tùy chọn)..."
                className="w-full resize-y rounded-xl border border-[#DBE0E5] bg-white px-3 py-2.5 text-[13px] text-[#1D2630] outline-none placeholder:text-[#8996A4] focus:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920] dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedUser}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4680FF] px-4 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#376DFF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <Check className="size-4" />
              )}
              {submitting ? "Đang xử lý..." : "Xác nhận thay đổi"}
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white shadow-2xs dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="flex items-center justify-between gap-3 border-b border-[#DBE0E5]/70 px-5 py-4 dark:border-[#3E4853]">
            <div className="flex items-center gap-2">
              <History className="size-4 text-[#4680FF]" />
              <h2 className="text-sm font-bold text-[#1D2630] dark:text-white">
                Giao dịch điều chỉnh gần đây
              </h2>
            </div>
            <a
              href={`${getApiBaseUrl()}/admin/cashflows?type=manual`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#4680FF]/10 px-3 py-1.5 text-[11.5px] font-bold text-[#4680FF] hover:bg-[#4680FF]/15"
            >
              Tất cả
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-[12.5px]">
              <thead className="bg-[#F8F9FA] text-[11.5px] font-semibold text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                <tr>
                  <th className="px-4 py-3">Thành viên</th>
                  <th className="px-4 py-3 text-right">Biến động</th>
                  <th className="px-4 py-3 text-right">Số dư mới</th>
                  <th className="px-4 py-3 text-right">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE0E5]/60 dark:divide-[#3E4853]/70">
                {loadingTransactions ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-[#8996A4]">
                      Đang tải lịch sử...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-14 text-center text-[#8996A4]">
                      <History className="mx-auto mb-2 size-8 opacity-40" />
                      Chưa có lịch sử điều chỉnh
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => {
                    const { time, date } = formatDate(transaction.created_at)
                    const added = transaction.amount > 0
                    return (
                      <tr key={transaction.id} className="hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02]">
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#1D2630] dark:text-white">
                            {transaction.username}
                          </div>
                          <div className="text-[10px] text-[#8996A4]">ID: #{transaction.user_id}</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className={`font-mono font-bold ${added ? "text-[#21976C]" : "text-[#DC2626]"}`}>
                            {added ? "+" : ""}{formatMoney(transaction.amount)}₫
                          </div>
                          <div className="max-w-52 truncate text-[10px] text-[#8996A4]">
                            {transaction.description}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-mono font-bold text-[#1D2630] dark:text-white">
                            {formatMoney(transaction.balance_after)}₫
                          </div>
                          <div className="text-[10px] text-[#8996A4]">
                            Trước: {formatMoney(transaction.balance_before)}₫
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-semibold text-[#1D2630] dark:text-white">{time}</div>
                          <div className="text-[10px] text-[#8996A4]">{date}</div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
