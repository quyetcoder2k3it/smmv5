"use client";
import * as React from "react";
import { Copy, KeyRound, RefreshCw, Save } from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { useNotify } from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";

const endpoints = [
  [
    "GET",
    "/orders",
    "Danh sách đơn hàng",
    "external_order_ids, created_from, created_to, order_status, mode, service_ids, user, link, offset, limit, sort",
  ],
  ["POST", "/orders/pull", "Kéo đơn hàng đang chờ", "limit (tối đa 50)"],
  ["POST", "/orders/edit-link", "Sửa link đơn hàng", "id, link"],
  [
    "POST",
    "/orders/status",
    "Đổi trạng thái đơn hàng",
    "order_id, status, start_count, remains, cancel_reason",
  ],
  ["GET", "/users", "Thông tin thành viên", "username"],
  ["POST", "/users/balance", "Chỉnh sửa số dư", "username, action, amount"],
  ["GET", "/payments", "Lịch sử nạp tiền", "user"],
  ["POST", "/payments/add", "Cộng tiền thủ công", "username, amount"],
];
export default function ApiToolPage() {
  const notify = useNotify();
  const [key, setKey] = React.useState("");
  const [base, setBase] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    laravelApiFetch("/admin/api-tool")
      .then((r) => r.json())
      .then((d) => {
        setKey(d.admin_api_key || "");
        setBase(d.base_url || "");
      })
      .catch(() => notify.error("Không thể tải API Tool."));
  }, [notify]);
  async function save(regenerate = false) {
    setSaving(true);
    try {
      const r = await laravelApiFetch("/admin/api-tool", {
        method: "POST",
        body: JSON.stringify({ admin_api_key: key, regenerate }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || d.error);
      setKey(d.admin_api_key);
      notify.success(d.message);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Cập nhật thất bại.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[22px] font-bold">Admin API v2</h1>
          <p className="text-[13px] text-[#8996A4]">
            Kết nối công cụ bên ngoài để quản lý đơn hàng, thành viên và dòng
            tiền
          </p>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-[13px] text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
          <b>Lưu ý bảo mật:</b> API Key có quyền quản trị toàn bộ. Không chia sẻ
          key cho người khác.
        </div>
        <section className="rounded-2xl border bg-white p-5 dark:border-[#3E4853] dark:bg-[#1D2630]">
          <p className="mb-2 text-[11px] font-bold uppercase text-[#8996A4]">
            Base URL
          </p>
          <code className="block rounded-xl bg-[#131920] p-4 text-[#CBD5E1]">
            {base}
          </code>
          <div className="mt-5">
            <label className="text-[12px] font-bold">Secret Key</label>
            <div className="mt-1 flex gap-2">
              <input
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="h-11 flex-1 rounded-xl border px-3 font-mono dark:border-[#3E4853] dark:bg-[#131920]"
              />
              <button
                onClick={() =>
                  navigator.clipboard
                    .writeText(key)
                    .then(() => notify.success("Đã sao chép!"))
                }
                className="rounded-xl border px-3 dark:border-[#3E4853]"
              >
                <Copy className="size-4" />
              </button>
              <button
                disabled={saving}
                onClick={() => save(true)}
                className="flex items-center gap-1 rounded-xl bg-amber-500 px-4 font-semibold text-white"
              >
                <RefreshCw className="size-4" />
                Làm mới
              </button>
              <button
                disabled={saving}
                onClick={() => save(false)}
                className="flex items-center gap-1 rounded-xl bg-[#4680FF] px-4 font-semibold text-white"
              >
                <Save className="size-4" />
                Lưu
              </button>
            </div>
          </div>
        </section>
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="text-[#4680FF]" />
            <h2 className="font-bold">Xác thực</h2>
          </div>
          <p className="text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
            Gửi header{" "}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">
              X-Api-Key
            </code>{" "}
            trong mỗi yêu cầu.
          </p>
          {endpoints.map(([method, path, title, params]) => (
            <article
              key={path}
              className="overflow-hidden rounded-2xl border bg-white dark:border-[#3E4853] dark:bg-[#1D2630]"
            >
              <header className="flex items-center justify-between border-b px-5 py-4 dark:border-[#3E4853]">
                <h3 className="font-bold">{title}</h3>
                <code
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold ${method === "GET" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}
                >
                  {method} {path}
                </code>
              </header>
              <div className="p-5 text-[13px]">
                <b>Tham số:</b>{" "}
                <span className="text-[#5B6B79] dark:text-[#8996A4]">
                  {params}
                </span>
              </div>
            </article>
          ))}
        </section>
      </div>
    </AdminLayout>
  );
}
