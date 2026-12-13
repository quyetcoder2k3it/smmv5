"use client";
import * as React from "react";
import { Modal, Spin } from "antd";
import {
  MessageSquare,
  Search,
  Send,
  Ticket as TicketIcon,
  Trash2,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useConfirmModal,
  useNotify,
} from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";
interface Attachment {
  id: number;
  file_name: string;
  file_url: string | null;
  mime_type?: string | null;
}
interface AdminOption {
  id: number;
  name: string;
  username: string;
}
interface Ticket {
  id: number;
  ticket_number: string;
  title: string;
  name: string;
  email: string;
  phone?: string;
  priority: string;
  status: string;
  content?: string;
  created_at: string;
  user: { name: string; username: string; email: string } | null;
  admin: { id: number; name: string } | null;
  department: string | null;
  issue: string | null;
  attachments?: Attachment[];
  replies?: Reply[];
}
interface Reply {
  id: number;
  message: string;
  is_admin: boolean;
  created_at: string;
  user: { name: string; username: string };
}
interface Department {
  id: number;
  name: string;
}
const INPUT =
  "h-10 w-full rounded-xl border px-3 text-[13px] dark:border-[#3E4853] dark:bg-[#131920]";
const statusLabel: Record<string, string> = {
  open: "Mở",
  in_progress: "Đang xử lý",
  resolved: "Đã giải quyết",
  closed: "Đã đóng",
};
const priorityLabel: Record<string, string> = {
  low: "Thấp",
  normal: "Bình thường",
  high: "Cao",
  urgent: "Khẩn cấp",
};

async function parseJson<T>(res: Response, fallback: string): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    message?: string;
    errors?: Record<string, string[]>;
  };
  if (!res.ok) {
    const firstErr = data.errors ? Object.values(data.errors).flat().join(", ") : "";
    throw new Error(firstErr || data.error || data.message || `${fallback} (HTTP ${res.status})`);
  }
  return data;
}
export default function TicketsAdminPage() {
  const notify = useNotify();
  const confirm = useConfirmModal();
  const [rows, setRows] = React.useState<Ticket[]>([]);
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [stats, setStats] = React.useState<Record<string, number>>({});
  const [loading, setLoading] = React.useState(true);
  const [version, setVersion] = React.useState(0);
  const [draft, setDraft] = React.useState({
    search: "",
    status: "all",
    priority: "all",
    department_id: "",
  });
  const [filters, setFilters] = React.useState(draft);
  const [selected, setSelected] = React.useState<Ticket | null>(null);
  const [admins, setAdmins] = React.useState<AdminOption[]>([]);
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [reply, setReply] = React.useState("");
  const [sending, setSending] = React.useState(false);
  React.useEffect(() => {
    let a = true;
    const p = new URLSearchParams({ ...filters, per_page: "50" });
    laravelApiFetch(`/admin/tickets-admin?${p}`)
      .then((r) =>
        parseJson<{
          items?: Ticket[];
          departments?: Department[];
          stats?: Record<string, number>;
        }>(r, "Không thể tải danh sách ticket.")
      )
      .then((d) => {
        if (a) {
          setRows(Array.isArray(d.items) ? d.items : []);
          setDepartments(Array.isArray(d.departments) ? d.departments : []);
          setStats(d.stats && typeof d.stats === "object" ? d.stats : {});
        }
      })
      .catch((e: unknown) => {
        if (a) {
          notify.error(e instanceof Error ? e.message : "Không thể tải ticket.");
        }
      })
      .finally(() => a && setLoading(false));
    return () => {
      a = false;
    };
  }, [filters, notify, version]);
  async function openTicket(id: number) {
    setDetailLoading(true);
    try {
      const r = await laravelApiFetch(`/admin/tickets-admin/${id}`);
      const d = await parseJson<{ ticket?: Ticket; admins?: AdminOption[] }>(
        r,
        "Không thể tải chi tiết ticket."
      );
      if (!d.ticket) throw new Error("Không tìm thấy dữ liệu ticket.");
      setSelected(d.ticket);
      setAdmins(Array.isArray(d.admins) ? d.admins : []);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Không thể tải ticket.");
    } finally {
      setDetailLoading(false);
    }
  }
  async function updateStatus(
    status: string,
    priority = selected?.priority,
    adminId: number | null | undefined = selected?.admin?.id
  ) {
    if (!selected) return;
    try {
      const r = await laravelApiFetch(
        `/admin/tickets-admin/${selected.id}/status`,
        {
          method: "POST",
          body: JSON.stringify({
            status,
            priority,
            admin_id: adminId ?? null,
          }),
        }
      );
      const d = await parseJson<{ message?: string; ticket?: Ticket }>(
        r,
        "Không thể cập nhật trạng thái ticket."
      );
      notify.success(d.message || "Cập nhật trạng thái ticket thành công!");
      setSelected({
        ...selected,
        ...(d.ticket || {}),
        status,
        priority: priority || selected.priority,
      });
      setVersion((v) => v + 1);
    } catch (e) {
      notify.error(
        e instanceof Error ? e.message : "Không thể cập nhật trạng thái."
      );
    }
  }
  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !reply.trim()) return;
    setSending(true);
    try {
      const r = await laravelApiFetch(
        `/admin/tickets-admin/${selected.id}/reply`,
        { method: "POST", body: JSON.stringify({ message: reply.trim() }) }
      );
      const d = await parseJson<{ message?: string }>(
        r,
        "Không thể gửi phản hồi."
      );
      notify.success(d.message || "Gửi phản hồi thành công!");
      setReply("");
      await openTicket(selected.id);
      setVersion((v) => v + 1);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Gửi thất bại.");
    } finally {
      setSending(false);
    }
  }
  function remove(t: Ticket) {
    confirm?.confirm({
      title: "Xóa ticket",
      content: `Xóa #${t.ticket_number}?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const r = await laravelApiFetch(`/admin/tickets-admin/${t.id}`, {
            method: "DELETE",
          });
          const d = await parseJson<{ message?: string }>(
            r,
            "Không thể xóa ticket."
          );
          notify.success(d.message || "Xóa ticket thành công!");
          setSelected(null);
          setVersion((v) => v + 1);
        } catch (e) {
          notify.error(e instanceof Error ? e.message : "Không thể xóa ticket.");
        }
      },
    });
  }
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-bold">Quản lý Tickets</h1>
          <p className="text-[13px] text-[#8996A4]">
            Tiếp nhận và phản hồi yêu cầu hỗ trợ
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-5">
          {Object.entries({
            total: "Tổng",
            open: "Mở",
            in_progress: "Đang xử lý",
            resolved: "Đã giải quyết",
            closed: "Đã đóng",
          }).map(([k, l]) => (
            <div
              key={k}
              className="rounded-2xl border bg-white p-4 dark:border-[#3E4853] dark:bg-[#1D2630]"
            >
              <p className="text-[11px] text-[#8996A4]">{l}</p>
              <b className="text-xl">{stats[k] || 0}</b>
            </div>
          ))}
        </div>
        <section className="rounded-2xl border bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="border-b p-4 dark:border-[#3E4853]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLoading(true);
                setFilters({ ...draft, search: draft.search.trim() });
              }}
              className="grid gap-2 lg:grid-cols-[1fr_150px_150px_190px_auto]"
            >
              <div className="relative">
                <Search className="absolute left-3 top-3 size-4 text-[#8996A4]" />
                <input
                  value={draft.search}
                  onChange={(e) =>
                    setDraft((v) => ({ ...v, search: e.target.value }))
                  }
                  placeholder="Mã ticket, tiêu đề, thành viên..."
                  className={`${INPUT} pl-9`}
                />
              </div>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft((v) => ({ ...v, status: e.target.value }))
                }
                className={INPUT}
              >
                <option value="all">Tất cả trạng thái</option>
                {Object.entries(statusLabel).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <select
                value={draft.priority}
                onChange={(e) =>
                  setDraft((v) => ({ ...v, priority: e.target.value }))
                }
                className={INPUT}
              >
                <option value="all">Tất cả ưu tiên</option>
                <option value="low">Thấp</option>
                <option value="normal">Bình thường</option>
                <option value="high">Cao</option>
                <option value="urgent">Khẩn cấp</option>
              </select>
              <select
                value={draft.department_id}
                onChange={(e) =>
                  setDraft((v) => ({ ...v, department_id: e.target.value }))
                }
                className={INPUT}
              >
                <option value="">Tất cả bộ phận</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button className="rounded-xl bg-[#4680FF] px-4 font-semibold text-white">
                Lọc
              </button>
            </form>
          </div>
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Spin />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-[13px]">
                <thead className="bg-[#F8FAFC] dark:bg-[#131920]">
                  <tr>
                    <th className="p-3">Ticket</th>
                    <th className="p-3">Thành viên</th>
                    <th className="p-3">Bộ phận</th>
                    <th className="p-3">Ưu tiên</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3">Phụ trách</th>
                    <th className="p-3">Thời gian</th>
                    <th className="p-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-[#3E4853]">
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-10 text-center text-[#8996A4]">
                        Chưa có ticket nào.
                      </td>
                    </tr>
                  ) : (
                    rows.map((t) => (
                      <tr
                        key={t.id}
                        className="hover:bg-slate-50 dark:hover:bg-white/[.02]"
                      >
                        <td className="p-3">
                          <button
                            onClick={() => openTicket(t.id)}
                            className="text-left"
                          >
                            <b className="text-[#4680FF]">#{t.ticket_number}</b>
                            <p className="max-w-60 truncate">{t.title}</p>
                          </button>
                        </td>
                        <td className="p-3">
                          <b>{t.user?.username || t.name}</b>
                          <div className="text-[11px] text-[#8996A4]">
                            {t.user?.email || t.email}
                          </div>
                        </td>
                        <td className="p-3">{t.department || "—"}</td>
                        <td className="p-3">{priorityLabel[t.priority] || t.priority}</td>
                        <td className="p-3">
                          <span className="rounded-lg bg-[#4680FF]/10 px-2 py-1 text-[#4680FF]">
                            {statusLabel[t.status] || t.status}
                          </span>
                        </td>
                        <td className="p-3">{t.admin?.name || "Chưa gán"}</td>
                        <td className="p-3">
                          {new Date(t.created_at).toLocaleString("vi-VN")}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => openTicket(t.id)}
                            className="mr-2 rounded-lg bg-cyan-50 p-2 text-cyan-600"
                          >
                            <MessageSquare className="size-4" />
                          </button>
                          <button
                            onClick={() => remove(t)}
                            className="rounded-lg bg-red-50 p-2 text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <Modal
          open={Boolean(selected) || detailLoading}
          onCancel={() => setSelected(null)}
          footer={null}
          width={900}
          title={
            selected
              ? `#${selected.ticket_number} · ${selected.title}`
              : "Đang tải..."
          }
        >
          {detailLoading && !selected ? (
            <Spin />
          ) : (
            selected && (
              <div className="grid gap-5 md:grid-cols-[1fr_250px]">
                <div>
                  <div className="rounded-xl bg-slate-50 p-4 text-[13px] whitespace-pre-wrap dark:bg-[#131920]">
                    {selected.content}
                  </div>
                  {selected.attachments && selected.attachments.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selected.attachments.map((att) =>
                        att.file_url ? (
                          <a
                            key={att.id}
                            href={att.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border px-2.5 py-1 text-[12px] text-[#4680FF] hover:underline dark:border-[#3E4853]"
                          >
                            {att.file_name}
                          </a>
                        ) : null
                      )}
                    </div>
                  )}
                  <div className="mt-4 space-y-3">
                    {selected.replies?.map((r) => (
                      <div
                        key={r.id}
                        className={`max-w-[85%] rounded-xl p-3 ${r.is_admin ? "ml-auto bg-[#4680FF] text-white" : "bg-slate-100 dark:bg-slate-800"}`}
                      >
                        <p className="text-[11px] font-bold opacity-70">
                          {r.user?.name || r.user?.username}
                        </p>
                        <p className="whitespace-pre-wrap text-[13px]">
                          {r.message}
                        </p>
                        <p className="mt-1 text-[10px] opacity-60">
                          {new Date(r.created_at).toLocaleString("vi-VN")}
                        </p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={sendReply} className="mt-4 flex gap-2">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Nhập phản hồi..."
                      className="min-h-20 flex-1 rounded-xl border p-3 dark:border-[#3E4853] dark:bg-[#131920]"
                    />
                    <button
                      disabled={sending}
                      className="rounded-xl bg-[#4680FF] px-4 text-white"
                    >
                      <Send />
                    </button>
                  </form>
                </div>
                <aside className="space-y-3">
                  <label className="block text-[12px] font-semibold">
                    Trạng thái
                    <select
                      value={selected.status}
                      onChange={(e) => updateStatus(e.target.value)}
                      className={`${INPUT} mt-1`}
                    >
                      {Object.entries(statusLabel).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-[12px] font-semibold">
                    Ưu tiên
                    <select
                      value={selected.priority}
                      onChange={(e) =>
                        updateStatus(selected.status, e.target.value)
                      }
                      className={`${INPUT} mt-1`}
                    >
                      <option value="low">Thấp</option>
                      <option value="normal">Bình thường</option>
                      <option value="high">Cao</option>
                      <option value="urgent">Khẩn cấp</option>
                    </select>
                  </label>
                  {admins.length > 0 && (
                    <label className="block text-[12px] font-semibold">
                      Phụ trách
                      <select
                        value={selected.admin?.id ?? ""}
                        onChange={(e) =>
                          updateStatus(
                            selected.status,
                            selected.priority,
                            e.target.value ? Number(e.target.value) : null
                          )
                        }
                        className={`${INPUT} mt-1`}
                      >
                        <option value="">Chưa gán</option>
                        {admins.map((ad) => (
                          <option key={ad.id} value={ad.id}>
                            {ad.name || ad.username}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <div className="rounded-xl border p-3 text-[12px] dark:border-[#3E4853]">
                    <TicketIcon className="mb-2 text-[#4680FF]" />
                    <p>
                      <b>Người gửi:</b>{" "}
                      {selected.user?.username || selected.name}
                    </p>
                    <p>
                      <b>Email:</b> {selected.user?.email || selected.email}
                    </p>
                    <p>
                      <b>Bộ phận:</b> {selected.department}
                    </p>
                    <p>
                      <b>Vấn đề:</b> {selected.issue}
                    </p>
                  </div>
                </aside>
              </div>
            )
          )}
        </Modal>
      </div>
    </AdminLayout>
  );
}
