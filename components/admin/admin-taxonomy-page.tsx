"use client";

import * as React from "react";
import { Modal, Spin } from "antd";
import { FolderCog, Languages, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useConfirmModal,
  useNotify,
} from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";

type Mode = "departments" | "issues" | "languages";
interface Item {
  id: number;
  name: string;
  description?: string | null;
  order?: number;
  is_active: boolean;
  is_default?: boolean;
  iso_code?: string;
  support_department_id?: number;
  department_name?: string;
  issues_count?: number;
  tickets_count?: number;
}
interface Department {
  id: number;
  name: string;
}
const INPUT =
  "h-10 w-full rounded-xl border border-[#DBE0E5] bg-white px-3 text-[13px] outline-none focus:border-[#4680FF] dark:border-[#3E4853] dark:bg-[#131920]";

export function AdminTaxonomyPage({ mode }: { mode: Mode }) {
  const notify = useNotify();
  const confirm = useConfirmModal();
  const config =
    mode === "departments"
      ? {
          endpoint: "support-departments",
          title: "Bộ phận hỗ trợ",
          singular: "bộ phận",
          desc: "Quản lý các bộ phận tiếp nhận ticket",
        }
      : mode === "issues"
        ? {
            endpoint: "support-issues",
            title: "Vấn đề hỗ trợ",
            singular: "vấn đề",
            desc: "Quản lý nhóm vấn đề theo bộ phận hỗ trợ",
          }
        : {
            endpoint: "languages",
            title: "Ngôn ngữ",
            singular: "ngôn ngữ",
            desc: "Quản lý ngôn ngữ hiển thị trên hệ thống",
          };
  const [items, setItems] = React.useState<Item[]>([]);
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [version, setVersion] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Item | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    description: "",
    order: "0",
    is_active: true,
    is_default: false,
    iso_code: "",
    support_department_id: "",
  });

  React.useEffect(() => {
    let active = true;
    laravelApiFetch(`/admin/${config.endpoint}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Không thể tải dữ liệu.");
        if (active) {
          setItems(d.items || []);
          setDepartments(d.departments || []);
        }
      })
      .catch((e) => active && notify.error(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [config.endpoint, notify, version]);
  function show(item?: Item) {
    setEditing(item || null);
    setForm(
      item
        ? {
            name: item.name,
            description: item.description || "",
            order: String(item.order || 0),
            is_active: item.is_active,
            is_default: Boolean(item.is_default),
            iso_code: item.iso_code || "",
            support_department_id: item.support_department_id
              ? String(item.support_department_id)
              : "",
          }
        : {
            name: "",
            description: "",
            order: "0",
            is_active: true,
            is_default: false,
            iso_code: "",
            support_department_id: departments[0]
              ? String(departments[0].id)
              : "",
          },
    );
    setOpen(true);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      body.append("name", form.name.trim());
      if (mode !== "languages") {
        body.append("description", form.description);
        body.append("order", form.order);
      } else {
        body.append("iso_code", form.iso_code.trim().toLowerCase());
        body.append("is_default", form.is_default ? "1" : "0");
      }
      if (mode === "issues")
        body.append("support_department_id", form.support_department_id);
      if (form.is_active) body.append("is_active", "1");
      const r = await laravelApiFetch(
        `/admin/${config.endpoint}${editing ? `/${editing.id}` : ""}`,
        { method: "POST", body },
      );
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || d.error || "Lưu thất bại.");
      notify.success(d.message || "Lưu thành công!");
      setOpen(false);
      setLoading(true);
      setVersion((v) => v + 1);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }
  function remove(item: Item) {
    confirm?.confirm({
      title: `Xóa ${config.singular}`,
      content: `Bạn có chắc muốn xóa “${item.name}”?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        const r = await laravelApiFetch(
          `/admin/${config.endpoint}/${item.id}`,
          { method: "DELETE" },
        );
        const d = await r.json();
        if (!r.ok) throw new Error(d.message || "Không thể xóa.");
        notify.success(d.message || "Đã xóa.");
        setLoading(true);
        setVersion((v) => v + 1);
      },
    });
  }
  async function toggle(item: Item) {
    const r = await laravelApiFetch(
      `/admin/languages/${item.id}/toggle-status`,
      { method: "POST" },
    );
    const d = await r.json();
    if (!r.ok) return notify.error(d.message || "Cập nhật thất bại.");
    notify.success(d.message);
    setVersion((v) => v + 1);
  }
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold">{config.title}</h1>
            <p className="text-[13px] text-[#8996A4]">{config.desc}</p>
          </div>
          <button
            onClick={() => show()}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#4680FF] px-4 text-[13px] font-semibold text-white"
          >
            <Plus className="size-4" />
            Thêm {config.singular}
          </button>
        </div>
        <section className="overflow-hidden rounded-2xl border border-[#DBE0E5] bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
          <div className="flex items-center gap-2 border-b px-5 py-4 dark:border-[#3E4853]">
            {mode === "languages" ? (
              <Languages className="size-5 text-[#4680FF]" />
            ) : (
              <FolderCog className="size-5 text-[#4680FF]" />
            )}
            <h2 className="font-bold">
              Danh sách {config.title.toLowerCase()}
            </h2>
          </div>
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Spin />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-[13px]">
                <thead className="bg-[#F8FAFC] text-[#5B6B79] dark:bg-[#131920]">
                  <tr>
                    {mode === "issues" && (
                      <th className="px-4 py-3">Bộ phận</th>
                    )}
                    <th className="px-4 py-3">Tên</th>
                    {mode === "languages" ? (
                      <th className="px-4 py-3">Mã ISO</th>
                    ) : (
                      <th className="px-4 py-3">Mô tả</th>
                    )}
                    <th className="px-4 py-3">Thứ tự / liên quan</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-[#3E4853]">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F8FAFC] dark:hover:bg-white/[.02]"
                    >
                      {mode === "issues" && (
                        <td className="px-4 py-3">{item.department_name}</td>
                      )}
                      <td className="px-4 py-3 font-bold">
                        {item.name}
                        {item.is_default && (
                          <span className="ml-2 rounded bg-[#4680FF]/10 px-2 py-0.5 text-[10px] text-[#4680FF]">
                            Mặc định
                          </span>
                        )}
                      </td>
                      <td className="max-w-md px-4 py-3 text-[#5B6B79] dark:text-[#8996A4]">
                        {mode === "languages"
                          ? item.iso_code?.toUpperCase()
                          : item.description || "—"}
                      </td>
                      <td className="px-4 py-3">
                        {mode === "departments"
                          ? `${item.issues_count || 0} vấn đề · ${item.tickets_count || 0} ticket`
                          : mode === "issues"
                            ? `${item.tickets_count || 0} ticket · #${item.order}`
                            : `#${item.order}`}
                      </td>
                      <td className="px-4 py-3">
                        {mode === "languages" ? (
                          <button
                            onClick={() => toggle(item)}
                            className={`rounded-lg px-2.5 py-1 font-semibold ${item.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                          >
                            {item.is_active ? "Hoạt động" : "Tạm dừng"}
                          </button>
                        ) : (
                          <span
                            className={
                              item.is_active ? "text-green-600" : "text-red-600"
                            }
                          >
                            {item.is_active ? "Hoạt động" : "Tạm dừng"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => show(item)}
                          className="mr-2 rounded-lg bg-cyan-50 p-2 text-cyan-600"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          disabled={item.is_default}
                          onClick={() => remove(item)}
                          className="rounded-lg bg-red-50 p-2 text-red-600 disabled:opacity-30"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && (
                <p className="py-14 text-center text-[#8996A4]">
                  Chưa có dữ liệu
                </p>
              )}
            </div>
          )}
        </section>
        <Modal
          open={open}
          onCancel={() => !saving && setOpen(false)}
          footer={null}
          title={`${editing ? "Sửa" : "Thêm"} ${config.singular}`}
          centered
        >
          <form onSubmit={save} className="space-y-4 pt-2">
            {mode === "issues" && (
              <label className="block text-[12px] font-semibold">
                Bộ phận
                <select
                  required
                  value={form.support_department_id}
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      support_department_id: e.target.value,
                    }))
                  }
                  className={`${INPUT} mt-1`}
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-[12px] font-semibold">
              Tên
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((v) => ({ ...v, name: e.target.value }))
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            {mode === "languages" ? (
              <label className="block text-[12px] font-semibold">
                Mã ISO
                <input
                  required
                  maxLength={10}
                  value={form.iso_code}
                  disabled={editing?.iso_code === "vi"}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, iso_code: e.target.value }))
                  }
                  className={`${INPUT} mt-1`}
                />
              </label>
            ) : (
              <>
                <label className="block text-[12px] font-semibold">
                  Mô tả
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((v) => ({ ...v, description: e.target.value }))
                    }
                    className="mt-1 min-h-24 w-full rounded-xl border p-3 dark:border-[#3E4853] dark:bg-[#131920]"
                  />
                </label>
                <label className="block text-[12px] font-semibold">
                  Thứ tự
                  <input
                    type="number"
                    min="0"
                    value={form.order}
                    onChange={(e) =>
                      setForm((v) => ({ ...v, order: e.target.value }))
                    }
                    className={`${INPUT} mt-1`}
                  />
                </label>
              </>
            )}
            <label className="flex items-center gap-2 text-[12px] font-semibold">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((v) => ({ ...v, is_active: e.target.checked }))
                }
              />
              Kích hoạt
            </label>
            {mode === "languages" && (
              <label className="flex items-center gap-2 text-[12px] font-semibold">
                <input
                  type="checkbox"
                  checked={form.is_default}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, is_default: e.target.checked }))
                  }
                />
                Ngôn ngữ mặc định
              </label>
            )}
            <div className="flex justify-end gap-2 border-t pt-3 dark:border-[#3E4853]">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-9 rounded-xl border px-4 dark:border-[#3E4853]"
              >
                Hủy
              </button>
              <button
                disabled={saving}
                className="h-9 rounded-xl bg-[#4680FF] px-4 font-semibold text-white disabled:opacity-50"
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
