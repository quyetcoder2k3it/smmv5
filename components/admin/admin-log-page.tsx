"use client";

import * as React from "react";
import { Spin } from "antd";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  List,
  RotateCcw,
  Search,
  XCircle,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { useNotify } from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";

type LogMode = "telegram" | "zalo" | "activity";

interface LogRow {
  id: number;
  type: string;
  type_label: string;
  message?: string;
  description?: string;
  status?: boolean;
  error_message?: string;
  ip_address?: string;
  device?: string;
  url?: string;
  created_at: string | null;
  user?: { id: number; name: string; username: string; email: string } | null;
}

interface Pagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}
interface Option {
  value: string;
  label: string;
}
interface LogResponse {
  logs?: LogRow[];
  stats?: { total: number; success: number; failed: number };
  stat_labels?: { success: string; failed: string };
  types?: Option[];
  pagination?: Pagination;
}

const INPUT =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] text-[#1D2630] outline-none focus:border-[#4680FF] focus:ring-2 focus:ring-[#4680FF]/10 dark:border-[#3E4853] dark:bg-[#131920] dark:text-white";
const EMPTY_PAGE: Pagination = {
  current_page: 1,
  last_page: 1,
  per_page: 20,
  total: 0,
  from: 0,
  to: 0,
};

function dateTime(value: string | null): string {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(date);
}

export function AdminLogPage({ mode }: { mode: LogMode }) {
  const notify = useNotify();
  const isActivity = mode === "activity";
  const title =
    mode === "telegram"
      ? "Nhật ký Bot Telegram"
      : mode === "zalo"
        ? "Nhật ký Bot Zalo"
        : "Nhật ký hoạt động";
  const endpoint =
    mode === "telegram"
      ? "telegram-logs"
      : mode === "zalo"
        ? "zalo-logs"
        : "activity-logs";
  const [logs, setLogs] = React.useState<LogRow[]>([]);
  const [stats, setStats] = React.useState({ total: 0, success: 0, failed: 0 });
  const [statLabels, setStatLabels] = React.useState({
    success: "Thành công",
    failed: "Thất bại",
  });
  const [types, setTypes] = React.useState<Option[]>([]);
  const [pagination, setPagination] = React.useState<Pagination>(EMPTY_PAGE);
  const [loading, setLoading] = React.useState(true);
  const [draft, setDraft] = React.useState({
    type: "all",
    status: "all",
    search: "",
    per_page: "20",
    sort_order: "desc",
  });
  const [filters, setFilters] = React.useState(draft);
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ ...filters, page: String(page) });
    laravelApiFetch(`/admin/${endpoint}?${params.toString()}`)
      .then(async (response) => {
        const data = (await response.json()) as LogResponse & {
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "Không thể tải nhật ký.");
        if (!active) return;
        setLogs(data.logs || []);
        setStats(data.stats || { total: 0, success: 0, failed: 0 });
        setStatLabels(
          data.stat_labels || { success: "Thành công", failed: "Thất bại" },
        );
        setTypes(data.types || []);
        setPagination(data.pagination || EMPTY_PAGE);
      })
      .catch(
        (error: unknown) =>
          active &&
          notify.error(
            error instanceof Error ? error.message : "Lỗi kết nối máy chủ.",
          ),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [endpoint, filters, notify, page]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    setFilters({ ...draft, search: draft.search.trim() });
  }

  function reset() {
    const initial = {
      type: "all",
      status: "all",
      search: "",
      per_page: "20",
      sort_order: "desc",
    };
    setLoading(true);
    setDraft(initial);
    setFilters(initial);
    setPage(1);
  }

  const hasFilters =
    filters.type !== "all" ||
    filters.status !== "all" ||
    Boolean(filters.search) ||
    filters.sort_order !== "desc";

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[22px] font-bold">{title}</h1>
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Theo dõi và tra cứu lịch sử hoạt động trên hệ thống
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Tổng nhật ký", stats.total, "bg-[#E8F1FF] text-[#4680FF]"],
            [statLabels.success, stats.success, "bg-[#DCFCE7] text-[#16A34A]"],
            [statLabels.failed, stats.failed, "bg-[#FEE2E2] text-[#DC2626]"],
          ].map(([label, value, tone], index) => (
            <div
              key={String(label)}
              className="rounded-2xl border border-[#E7EAEE] bg-white p-5 dark:border-[#303B47] dark:bg-[#1D2630]"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-11 items-center justify-center rounded-xl ${tone}`}
                >
                  {index === 1 ? (
                    <CheckCircle2 />
                  ) : index === 2 ? (
                    <XCircle />
                  ) : (
                    <List />
                  )}
                </span>
                <div>
                  <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
                    {label}
                  </p>
                  <p className="text-xl font-bold">
                    {Number(value).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <section className="overflow-hidden rounded-2xl border border-[#E7EAEE] bg-white dark:border-[#303B47] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b border-[#E7EAEE] px-5 py-4 dark:border-[#303B47]">
            <List className="size-5 text-[#4680FF]" />
            <h2 className="font-bold">Danh sách nhật ký</h2>
          </div>
          <div className="space-y-4 p-5">
            <form
              onSubmit={submit}
              className="grid gap-3 lg:grid-cols-[180px_150px_minmax(220px,1fr)_100px_130px_auto]"
            >
              <select
                value={draft.type}
                onChange={(e) =>
                  setDraft((v) => ({ ...v, type: e.target.value }))
                }
                className={INPUT}
              >
                <option value="all">Tất cả loại</option>
                {types.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              {!isActivity ? (
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft((v) => ({ ...v, status: e.target.value }))
                  }
                  className={INPUT}
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="success">Thành công</option>
                  <option value="failed">Thất bại</option>
                </select>
              ) : (
                <div />
              )}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 size-4 text-[#8996A4]" />
                <input
                  value={draft.search}
                  onChange={(e) =>
                    setDraft((v) => ({ ...v, search: e.target.value }))
                  }
                  placeholder="Tìm kiếm..."
                  className={`${INPUT} pl-9`}
                />
              </div>
              <select
                value={draft.per_page}
                onChange={(e) =>
                  setDraft((v) => ({ ...v, per_page: e.target.value }))
                }
                className={INPUT}
              >
                {[10, 20, 50, 100].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <select
                value={draft.sort_order}
                onChange={(e) =>
                  setDraft((v) => ({ ...v, sort_order: e.target.value }))
                }
                className={INPUT}
              >
                <option value="desc">Mới nhất</option>
                <option value="asc">Cũ nhất</option>
              </select>
              <div className="flex gap-2">
                <button className="h-10 rounded-xl bg-[#4680FF] px-4 text-[12px] font-semibold text-white">
                  Lọc
                </button>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={reset}
                    className="flex size-10 items-center justify-center rounded-xl border border-[#DBE0E5] dark:border-[#3E4853]"
                  >
                    <RotateCcw className="size-4" />
                  </button>
                )}
              </div>
            </form>
            <p className="text-[12px] text-[#5B6B79] dark:text-[#8996A4]">
              Hiển thị <b>{pagination.from}</b>–<b>{pagination.to}</b> trong{" "}
              <b>{pagination.total}</b> kết quả
            </p>
            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <Spin size="large" />
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E7EAEE] dark:border-[#303B47]">
                <table className="w-full min-w-[1000px] text-left text-[12.5px]">
                  <thead className="bg-[#F8FAFC] text-[11.5px] text-[#5B6B79] dark:bg-[#131920] dark:text-[#8996A4]">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      {isActivity && <th className="px-4 py-3">Thành viên</th>}
                      <th className="px-4 py-3">Loại</th>
                      <th className="px-4 py-3">Nội dung</th>
                      {!isActivity && <th className="px-4 py-3">Trạng thái</th>}
                      {isActivity && (
                        <>
                          <th className="px-4 py-3">IP</th>
                          <th className="px-4 py-3">Thiết bị</th>
                        </>
                      )}
                      <th className="px-4 py-3">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7EAEE] dark:divide-[#303B47]">
                    {logs.length === 0 ? (
                      <tr>
                        <td
                          colSpan={isActivity ? 7 : 5}
                          className="py-14 text-center text-[#8996A4]"
                        >
                          <Inbox className="mx-auto mb-2 size-10" />
                          Chưa có dữ liệu
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr
                          key={log.id}
                          className="hover:bg-[#F8FAFC] dark:hover:bg-white/[.02]"
                        >
                          <td className="px-4 py-3 font-bold">#{log.id}</td>
                          {isActivity && (
                            <td className="px-4 py-3">
                              <b>{log.user?.username || "Khách"}</b>
                              <div className="text-[11px] text-[#8996A4]">
                                {log.user?.email}
                              </div>
                            </td>
                          )}
                          <td className="px-4 py-3">
                            <span className="rounded-lg bg-[#4680FF]/10 px-2 py-1 font-semibold text-[#4680FF]">
                              {log.type_label}
                            </span>
                          </td>
                          <td className="max-w-[480px] px-4 py-3">
                            <p className="line-clamp-2">
                              {log.message || log.description || "—"}
                            </p>
                            {log.error_message && (
                              <p className="mt-1 text-[11px] text-[#DC2626]">
                                {log.error_message}
                              </p>
                            )}
                          </td>
                          {!isActivity && (
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-lg px-2 py-1 font-semibold ${log.status ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]"}`}
                              >
                                {log.status ? "Thành công" : "Thất bại"}
                              </span>
                            </td>
                          )}
                          {isActivity && (
                            <>
                              <td className="px-4 py-3">
                                {log.ip_address || "N/A"}
                              </td>
                              <td className="px-4 py-3">
                                {log.device || "N/A"}
                              </td>
                            </>
                          )}
                          <td className="px-4 py-3 whitespace-nowrap">
                            {dateTime(log.created_at)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {!loading && pagination.last_page > 1 && (
              <div className="flex justify-end gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p - 1);
                  }}
                  className="flex h-9 items-center rounded-lg border px-3 disabled:opacity-40 dark:border-[#3E4853]"
                >
                  <ChevronLeft className="size-4" />
                  Trước
                </button>
                <button
                  disabled={page >= pagination.last_page}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                  className="flex h-9 items-center rounded-lg border px-3 disabled:opacity-40 dark:border-[#3E4853]"
                >
                  Sau
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
