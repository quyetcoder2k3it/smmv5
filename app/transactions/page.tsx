"use client"

import { laravelApiFetch } from "@/lib/api-client"
import * as React from "react"
import Link from "next/link"
import { AppLayout } from "@/components/dashboard/app-layout"
import { AppTable } from "@/components/ui/app-table"
import { formatDateTime, formatVnd } from "@/lib/types"

interface TransRow {
  id: number
  type: string
  amount: number
  balance_before: number
  balance_after: number
  description: string
  created_at: string
}

export default function TransactionsPage() {
  const [rows, setRows] = React.useState<TransRow[]>([])
  const [error, setError] = React.useState("")
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    laravelApiFetch("/transactions")
      .then((r) => r.json())
      .then((d: { transactions?: TransRow[]; error?: string }) => {
        if (d.error) setError(d.error)
        else setRows(d.transactions || [])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Biến động số dư
        </h1>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">
          Chi tiết toàn bộ giao dịch cộng/trừ số dư trong tài khoản
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {error}{" "}
          <Link href="/login" className="font-semibold underline">
            Đăng nhập ngay
          </Link>
        </div>
      )}

      <AppTable<TransRow>
        rowKey="id"
        loading={loading}
        dataSource={rows}
        emptyText="Chưa có biến động số dư nào."
        columns={[
          {
            title: "#",
            dataIndex: "id",
            width: 80,
            render: (id: number) => <span className="text-slate-400">#{id}</span>,
          },
          {
            title: "Biến động",
            dataIndex: "amount",
            sorter: (a, b) => Number(a.amount) - Number(b.amount),
            render: (amount: number) => {
              const positive = Number(amount) >= 0
              return (
                <span
                  className={`font-bold ${
                    positive
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {positive ? "+" : ""}
                  {formatVnd(amount)}
                </span>
              )
            },
          },
          {
            title: "Số dư trước",
            dataIndex: "balance_before",
            render: (v: number) => formatVnd(v),
          },
          {
            title: "Số dư sau",
            dataIndex: "balance_after",
            render: (v: number) => <span className="font-semibold">{formatVnd(v)}</span>,
          },
          { title: "Nội dung", dataIndex: "description" },
          {
            title: "Thời gian",
            dataIndex: "created_at",
            render: (v: string) => (
              <span className="text-[12px] text-slate-400">{formatDateTime(v)}</span>
            ),
          },
        ]}
      />
    </AppLayout>
  )
}
