"use client";

import * as React from "react";
import { Modal, Spin } from "antd";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Search,
  ShieldOff,
  Trash2,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useConfirmModal,
  useNotify,
} from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";

interface Row {
  id: number;
  ip_address: string;
  attempts: number;
  is_banned: boolean;
  reason: string | null;
  location: string | null;
  device_info: string | null;
  banned_at: string | null;
  expires_at: string | null;
}
interface Page {
  current_page: number;
  last_page: number;
  total: number;
  from: number;
  to: number;
}
const INPUT =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] outline-none focus:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920]";
const EMPTY: Page = { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 };
function date(value: string | null) {
  return value
    ? new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(value))
    : "—";
}

export default function BlockedIpsPage() {
  const notify = useNotify();
  const confirm = useConfirmModal();
  const [rows, setRows] = React.useState<Row[]>([]);
  const [pagination, setPagination] = React.useState<Page>(EMPTY);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [draft, setDraft] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [version, setVersion] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({ ips: "", reason: "" });
  React.useEffect(() => {
    let active = true;
    const p = new URLSearchParams({
      page: String(page),
      per_page: "20",
      search,
    });
    laravelApiFetch(`/admin/blocked-ips?${p}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Không thể tải IP bị chặn.");
        if (active) {
          setRows(d.items || []);
          setPagination(d.pagination || EMPTY);
        }
      })
      .catch((e) => active && notify.error(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [notify, page, search, version]);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const nextSearch = draft.trim();
    if (page === 1 && nextSearch === search) return;
    setLoading(true);
    setPage(1);
    setSearch(nextSearch);
  }
  async function add(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      body.append("ip_addresses", form.ips);
      body.append("reason", form.reason);
      const r = await laravelApiFetch("/admin/blocked-ips", {
        method: "POST",
        body,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Không thể chặn IP.");
      notify.success(d.message);
      setOpen(false);
      setForm({ ips: "", reason: "" });
      setLoading(true);
      setVersion((v) => v + 1);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Không thể chặn IP.");
    } finally {
      setSaving(false);
    }
  }
  function action(row: Row, kind: "unblock" | "delete") {
    confirm?.confirm({
      title: kind === "unblock" ? "Bỏ chặn IP" : "Xóa IP",
      content: `${kind === "unblock" ? "Bỏ chặn" : "Xóa"} ${row.ip_address}?`,
      okText: kind === "unblock" ? "Bỏ chặn" : "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: kind === "delete" },
      onOk: async () => {
        const r = await laravelApiFetch(
          `/admin/blocked-ips/${row.id}${kind === "unblock" ? "/unblock" : ""}`,
          { method: kind === "unblock" ? "POST" : "DELETE" },
        );
        const d = await r.json();
        if (!r.ok) throw new Error(d.message || "Thao tác thất bại.");
        notify.success(d.message);
        setLoading(true);
        setVersion((v) => v + 1);
      },
    });
  }
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[22px] font-bold">IP bị chặn</h1>
            <p className="text-[13px] text-[#8996A4]">
              Quản lý địa chỉ IP bị hạn chế truy cập
            </p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 font-semibold text-white"
          >
            <Plus className="size-4" />
            Chặn IP
          </button>
        </div>
        <section className="rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b px-5 py-4 dark:border-[#3E4853]">
            <Ban className="size-5 text-red-500" />
            <h2 className="font-bold">Danh sách IP</h2>
          </div>
          <div className="space-y-4 p-5">
            <form onSubmit={submit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 size-4 text-[#8996A4]" />
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Tìm IP hoặc lý do..."
                  className={`${INPUT} pl-9`}
                />
              </div>
              <button className="rounded-xl bg-[#4680FF] px-4 font-semibold text-white">
                Lọc
              </button>
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft("");
                    setSearch("");
                    setLoading(true);
                  }}
                  className="rounded-xl border px-3 dark:border-[#3E4853]"
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
            </form>
            <p className="text-[12px] text-[#8996A4]">
              Hiển thị {pagination.from}–{pagination.to} trong{" "}
              {pagination.total} kết quả
            </p>
            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <Spin />
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border dark:border-[#3E4853]">
                <table className="w-full min-w-[1000px] text-left text-[13px]">
                  <thead className="bg-[#F8FAFC] dark:bg-[#131920]">
                    <tr>
                      <th className="p-3">IP</th>
                      <th className="p-3">Lý do</th>
                      <th className="p-3">Số lần</th>
                      <th className="p-3">Trạng thái</th>
                      <th className="p-3">Thời gian chặn</th>
                      <th className="p-3">Hết hạn</th>
                      <th className="p-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-[#3E4853]">
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td className="p-3 font-mono font-bold text-[#4680FF]">
                          {row.ip_address}
                        </td>
                        <td className="p-3">{row.reason || "—"}</td>
                        <td className="p-3">{row.attempts}</td>
                        <td className="p-3">
                          <span
                            className={
                              row.is_banned ? "text-red-600" : "text-green-600"
                            }
                          >
                            {row.is_banned ? "Đang chặn" : "Đã bỏ chặn"}
                          </span>
                        </td>
                        <td className="p-3">{date(row.banned_at)}</td>
                        <td className="p-3">{date(row.expires_at)}</td>
                        <td className="p-3 text-right">
                          {row.is_banned && (
                            <button
                              onClick={() => action(row, "unblock")}
                              className="mr-2 rounded-lg bg-amber-50 p-2 text-amber-600"
                            >
                              <ShieldOff className="size-4" />
                            </button>
                          )}
                          <button
                            onClick={() => action(row, "delete")}
                            className="rounded-lg bg-red-50 p-2 text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length === 0 && (
                  <p className="py-14 text-center text-[#8996A4]">
                    Chưa có IP bị chặn
                  </p>
                )}
              </div>
            )}
            {pagination.last_page > 1 && (
              <div className="flex justify-end gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p - 1);
                  }}
                  className="rounded-lg border p-2 disabled:opacity-40 dark:border-[#3E4853]"
                >
                  <ChevronLeft />
                </button>
                <button
                  disabled={page >= pagination.last_page}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                  className="rounded-lg border p-2 disabled:opacity-40 dark:border-[#3E4853]"
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
        </section>
        <Modal
          open={open}
          onCancel={() => !saving && setOpen(false)}
          footer={null}
          title="Chặn địa chỉ IP"
          centered
        >
          <form onSubmit={add} className="space-y-4 pt-2">
            <label className="block text-[12px] font-semibold">
              Địa chỉ IP (mỗi dòng một IP)
              <textarea
                required
                value={form.ips}
                onChange={(e) =>
                  setForm((v) => ({ ...v, ips: e.target.value }))
                }
                className="mt-1 min-h-32 w-full rounded-xl border p-3 dark:border-[#3E4853] dark:bg-[#131920]"
                placeholder={"1.2.3.4\n2001:db8::1"}
              />
            </label>
            <label className="block text-[12px] font-semibold">
              Lý do
              <textarea
                value={form.reason}
                onChange={(e) =>
                  setForm((v) => ({ ...v, reason: e.target.value }))
                }
                className="mt-1 min-h-20 w-full rounded-xl border p-3 dark:border-[#3E4853] dark:bg-[#131920]"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border px-4 dark:border-[#3E4853]"
              >
                Hủy
              </button>
              <button
                disabled={saving}
                className="rounded-xl bg-[#4680FF] px-4 py-2 font-semibold text-white"
              >
                {saving ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
}
