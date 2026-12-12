"use client";
import * as React from "react";
import Image from "next/image";
import { Modal, Spin } from "antd";
import { GripVertical, ListTree, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useConfirmModal,
  useNotify,
} from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";
interface Row {
  id: number;
  name: string;
  href: string | null;
  icon_url: string | null;
  position: number;
  order: number;
  status: boolean;
  target: string;
  content: string | null;
}
const INPUT =
  "h-10 w-full rounded-xl border px-3 text-[13px] dark:border-[#3E4853] dark:bg-[#131920]";
const positions: Record<number, string> = {
  1: "Menu chính",
  2: "Menu phụ",
  3: "Chân trang",
  4: "Menu khác",
};
export default function MenusPage() {
  const notify = useNotify();
  const confirm = useConfirmModal();
  const [rows, setRows] = React.useState<Row[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [version, setVersion] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Row | null>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [draggedId, setDraggedId] = React.useState<number | null>(null);
  const [form, setForm] = React.useState({
    name: "",
    href: "",
    position: "1",
    status: true,
    target: "_self",
    content: "",
  });
  React.useEffect(() => {
    let a = true;
    laravelApiFetch("/admin/menus")
      .then((r) => r.json())
      .then((d) => a && setRows(d.items || []))
      .catch(() => notify.error("Không thể tải menu."))
      .finally(() => a && setLoading(false));
    return () => {
      a = false;
    };
  }, [notify, version]);
  function show(row?: Row) {
    setEditing(row || null);
    setFile(null);
    setForm(
      row
        ? {
            name: row.name,
            href: row.href || "",
            position: String(row.position),
            status: row.status,
            target: row.target || "_self",
            content: row.content || "",
          }
        : {
            name: "",
            href: "",
            position: "1",
            status: true,
            target: "_self",
            content: "",
          },
    );
    setOpen(true);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing && !file) return notify.warning("Vui lòng chọn icon.");
    setSaving(true);
    try {
      const b = new FormData();
      Object.entries(form).forEach(([k, v]) =>
        b.append(k, typeof v === "boolean" ? (v ? "1" : "0") : v),
      );
      if (file) b.append("icon", file);
      const r = await laravelApiFetch(
        `/admin/menus${editing ? `/${editing.id}` : ""}`,
        { method: "POST", body: b },
      );
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Lưu thất bại.");
      notify.success(d.message);
      setOpen(false);
      setLoading(true);
      setVersion((v) => v + 1);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }
  function remove(row: Row) {
    confirm?.confirm({
      title: "Xóa menu",
      content: `Xóa “${row.name}”?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        const r = await laravelApiFetch(`/admin/menus/${row.id}`, {
          method: "DELETE",
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message);
        notify.success(d.message);
        setVersion((v) => v + 1);
      },
    });
  }
  async function drop(target: Row) {
    const id = draggedId;
    setDraggedId(null);
    if (!id || id === target.id) return;
    const source = rows.find((r) => r.id === id);
    if (!source || source.position !== target.position)
      return notify.warning("Chỉ sắp xếp trong cùng vị trí.");
    const list = [...rows];
    const from = list.findIndex((r) => r.id === id);
    const to = list.findIndex((r) => r.id === target.id);
    const [moved] = list.splice(from, 1);
    list.splice(to, 0, moved);
    let order = 0;
    const next = list.map((r) =>
      r.position === target.position ? { ...r, order: ++order } : r,
    );
    setRows(next);
    const payload = next
      .filter((r) => r.position === target.position)
      .map((r) => ({ id: r.id, order: r.order }));
    const res = await laravelApiFetch("/admin/menus/update-order", {
      method: "POST",
      body: JSON.stringify({ menus: payload }),
    });
    if (!res.ok) {
      notify.error("Lưu thứ tự thất bại.");
      setVersion((v) => v + 1);
    }
  }
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex justify-between">
          <div>
            <h1 className="text-[22px] font-bold">Quản lý Menu</h1>
            <p className="text-[13px] text-[#8996A4]">
              Tạo và sắp xếp menu hiển thị
            </p>
          </div>
          <button
            onClick={() => show()}
            className="flex h-10 items-center gap-1 rounded-xl bg-[#4680FF] px-4 font-semibold text-white"
          >
            <Plus className="size-4" />
            Thêm menu
          </button>
        </div>
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Spin />
          </div>
        ) : (
          Object.entries(positions).map(([pos, label]) => {
            const items = rows.filter((r) => r.position === Number(pos));
            return (
              <section
                key={pos}
                className="overflow-hidden rounded-2xl border bg-white dark:border-[#3E4853] dark:bg-[#1D2630]"
              >
                <header className="flex items-center gap-2 border-b px-5 py-4 dark:border-[#3E4853]">
                  <ListTree className="size-5 text-[#4680FF]" />
                  <h2 className="font-bold">{label}</h2>
                  <span className="rounded-full bg-slate-100 px-2 text-[11px] dark:bg-slate-800">
                    {items.length}
                  </span>
                </header>
                <div className="divide-y dark:divide-[#3E4853]">
                  {items.map((row) => (
                    <div
                      key={row.id}
                      draggable
                      onDragStart={() => {
                        setDraggedId(row.id);
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => drop(row)}
                      className="flex items-center gap-3 p-4"
                    >
                      <GripVertical className="cursor-grab text-[#8996A4]" />
                      {row.icon_url ? (
                        <Image
                          src={row.icon_url}
                          alt=""
                          width={36}
                          height={36}
                          unoptimized
                          className="size-9 rounded object-contain"
                        />
                      ) : (
                        <span className="size-9 rounded bg-slate-100" />
                      )}
                      <div className="min-w-0 flex-1">
                        <b>{row.name}</b>
                        <p className="truncate text-[11px] text-[#8996A4]">
                          {row.href || "Nội dung tùy chỉnh"}
                        </p>
                      </div>
                      <span
                        className={
                          row.status ? "text-green-600" : "text-red-600"
                        }
                      >
                        {row.status ? "Hiện" : "Ẩn"}
                      </span>
                      <button
                        onClick={() => show(row)}
                        className="rounded-lg bg-cyan-50 p-2 text-cyan-600"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        onClick={() => remove(row)}
                        className="rounded-lg bg-red-50 p-2 text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <p className="py-8 text-center text-[#8996A4]">
                      Chưa có menu
                    </p>
                  )}
                </div>
              </section>
            );
          })
        )}
        <Modal
          open={open}
          onCancel={() => setOpen(false)}
          footer={null}
          title={`${editing ? "Sửa" : "Thêm"} menu`}
        >
          <form onSubmit={save} className="space-y-3 pt-2">
            <input
              required
              value={form.name}
              onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))}
              placeholder="Tên menu"
              className={INPUT}
            />
            <input
              value={form.href}
              onChange={(e) => setForm((v) => ({ ...v, href: e.target.value }))}
              placeholder="Liên kết"
              className={INPUT}
            />
            <select
              value={form.position}
              onChange={(e) =>
                setForm((v) => ({ ...v, position: e.target.value }))
              }
              className={INPUT}
            >
              {Object.entries(positions).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <select
              value={form.target}
              onChange={(e) =>
                setForm((v) => ({ ...v, target: e.target.value }))
              }
              className={INPUT}
            >
              <option value="_self">Cùng cửa sổ</option>
              <option value="_blank">Cửa sổ mới</option>
            </select>
            <textarea
              value={form.content}
              onChange={(e) =>
                setForm((v) => ({ ...v, content: e.target.value }))
              }
              placeholder="Nội dung tùy chỉnh"
              className="min-h-24 w-full rounded-xl border p-3 dark:border-[#3E4853] dark:bg-[#131920]"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <label className="flex gap-2">
              <input
                type="checkbox"
                checked={form.status}
                onChange={(e) =>
                  setForm((v) => ({ ...v, status: e.target.checked }))
                }
              />
              Hiển thị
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
                Lưu
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
}
