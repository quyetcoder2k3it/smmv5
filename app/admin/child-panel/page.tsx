"use client";
import * as React from "react";
import { Modal, Spin } from "antd";
import {
  BarChart3,
  ExternalLink,
  Save,
  Server,
  Settings,
  Trash2,
  Users,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useConfirmModal,
  useNotify,
} from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";
interface Panel {
  id: number;
  domain: string;
  admin_username: string;
  admin_email: string;
  status: string;
  expires_at: string | null;
  monthly_price: number;
  hierarchy_level: number;
  parent_domain: string;
  total_orders: number;
  total_spent: number;
  total_deposits: number;
  total_users: number;
  user: { username: string; email: string } | null;
}
interface SettingsData {
  is_main_site: boolean;
  child_panel_enabled: boolean;
  child_panel_monthly_price: number;
  cloudflare_email: string;
  cloudflare_global_key?: string;
  cloudflare_account_id: string;
  cloudflare_token: string;
  cloudflare_ip_host: string;
  hosting_panel_type: string;
  cpanel_host: string;
  cpanel_user: string;
  cpanel_pass?: string;
}
const INPUT =
  "h-10 w-full rounded-xl border px-3 text-[13px] dark:border-[#3E4853] dark:bg-[#131920]";
const money = (n: number) => `${Number(n || 0).toLocaleString("vi-VN")}₫`;
export default function ChildPanelAdminPage() {
  const notify = useNotify();
  const confirm = useConfirmModal();
  const [rows, setRows] = React.useState<Panel[]>([]);
  const [stats, setStats] = React.useState<Record<string, number>>({});
  const [settings, setSettings] = React.useState<SettingsData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [version, setVersion] = React.useState(0);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [statData, setStatData] = React.useState<Record<
    string,
    unknown
  > | null>(null);
  React.useEffect(() => {
    let a = true;
    laravelApiFetch("/admin/child-panel-admin?per_page=100")
      .then((r) => r.json())
      .then((d) => {
        if (a) {
          setRows(d.items || []);
          setStats(d.stats || {});
          setSettings(d.settings);
        }
      })
      .catch(() => notify.error("Không thể tải Child Panel."))
      .finally(() => a && setLoading(false));
    return () => {
      a = false;
    };
  }, [notify, version]);
  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    const b = new FormData();
    Object.entries(settings).forEach(([k, v]) => {
      if (k !== "is_main_site")
        b.append(k, typeof v === "boolean" ? (v ? "1" : "0") : String(v ?? ""));
    });
    const r = await laravelApiFetch("/admin/child-panel-admin/settings", {
      method: "POST",
      body: b,
    });
    const d = await r.json();
    if (!r.ok) return notify.error(d.message);
    notify.success(d.message);
    setSettingsOpen(false);
  }
  async function status(id: number, value: string) {
    const r = await laravelApiFetch(`/admin/child-panel-admin/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status: value }),
    });
    const d = await r.json();
    if (!r.ok) return notify.error(d.message);
    notify.success(d.message);
    setVersion((v) => v + 1);
  }
  async function showStats(id: number) {
    const r = await laravelApiFetch(
      `/admin/child-panel-admin/${id}/statistics`,
    );
    const d = await r.json();
    if (!r.ok) return notify.error(d.message);
    setStatData(d.data);
  }
  async function login(id: number) {
    const r = await laravelApiFetch(`/admin/child-panel-admin/${id}/login`, {
      method: "POST",
    });
    const d = await r.json();
    if (!r.ok) return notify.error(d.error);
    window.open(d.url, "_blank", "noopener,noreferrer");
  }
  function remove(row: Panel) {
    confirm?.confirm({
      title: "Xóa Child Panel",
      content: `Xóa ${row.domain} cùng website và dữ liệu liên quan?`,
      okText: "Xóa vĩnh viễn",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        const r = await laravelApiFetch(`/admin/child-panel-admin/${row.id}`, {
          method: "DELETE",
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message);
        notify.success(d.message);
        setVersion((v) => v + 1);
      },
    });
  }
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[22px] font-bold">Child Panel</h1>
            <p className="text-[13px] text-[#8996A4]">
              Quản lý hệ thống website con và phân cấp
            </p>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex h-10 items-center gap-1 rounded-xl bg-[#4680FF] px-4 font-semibold text-white"
          >
            <Settings className="size-4" />
            Cấu hình
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Tổng", stats.total],
            ["Hoạt động", stats.active],
            ["Chờ", stats.pending],
            ["Hết hạn", stats.expired],
            ["Web con", stats.direct_child],
            ["Web cháu+", stats.grandchild],
          ].map(([l, v]) => (
            <div
              key={String(l)}
              className="rounded-2xl border bg-white p-4 dark:border-[#3E4853] dark:bg-[#1D2630]"
            >
              <p className="text-[11px] text-[#8996A4]">{l}</p>
              <b className="text-xl">{Number(v || 0)}</b>
            </div>
          ))}
        </div>
        <section className="overflow-hidden rounded-2xl border bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
          <header className="flex items-center gap-2 border-b px-5 py-4 dark:border-[#3E4853]">
            <Server className="text-[#4680FF]" />
            <h2 className="font-bold">Danh sách Child Panel</h2>
          </header>
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Spin />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1250px] text-left text-[13px]">
                <thead className="bg-[#F8FAFC] dark:bg-[#131920]">
                  <tr>
                    <th className="p-3">Tên miền</th>
                    <th className="p-3">Chủ sở hữu</th>
                    <th className="p-3">Cấp</th>
                    <th className="p-3">Tài khoản Admin</th>
                    <th className="p-3">Thống kê</th>
                    <th className="p-3">Hết hạn</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-[#3E4853]">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="p-3">
                        <b>{row.domain}</b>
                        <div className="text-[11px] text-[#8996A4]">
                          Mẹ: {row.parent_domain}
                        </div>
                      </td>
                      <td className="p-3">
                        {row.user?.username}
                        <div className="text-[11px] text-[#8996A4]">
                          {row.user?.email}
                        </div>
                      </td>
                      <td className="p-3">Cấp {row.hierarchy_level}</td>
                      <td className="p-3">
                        {row.admin_username}
                        <div className="text-[11px]">{row.admin_email}</div>
                      </td>
                      <td className="p-3">
                        <div>
                          {row.total_orders} đơn · {row.total_users} user
                        </div>
                        <div className="text-[11px] text-[#8996A4]">
                          Nạp {money(row.total_deposits)}
                        </div>
                      </td>
                      <td className="p-3">
                        {row.expires_at
                          ? new Date(row.expires_at).toLocaleDateString("vi-VN")
                          : "—"}
                      </td>
                      <td className="p-3">
                        <select
                          value={row.status}
                          onChange={(e) => status(row.id, e.target.value)}
                          className="rounded-lg border px-2 py-1 dark:border-[#3E4853] dark:bg-[#131920]"
                        >
                          <option value="pending">Đang chờ</option>
                          <option value="active">Hoạt động</option>
                          <option value="expired">Hết hạn</option>
                          <option value="cancelled">Đã hủy</option>
                        </select>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => showStats(row.id)}
                          title="Thống kê"
                          className="mr-1 rounded-lg bg-blue-50 p-2 text-blue-600"
                        >
                          <BarChart3 className="size-4" />
                        </button>
                        <button
                          onClick={() => login(row.id)}
                          title="Đăng nhập"
                          className="mr-1 rounded-lg bg-green-50 p-2 text-green-600"
                        >
                          <ExternalLink className="size-4" />
                        </button>
                        <button
                          onClick={() => remove(row)}
                          className="rounded-lg bg-red-50 p-2 text-red-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <Modal
          open={settingsOpen}
          onCancel={() => setSettingsOpen(false)}
          footer={null}
          title="Cấu hình Child Panel"
          width={750}
        >
          {settings && (
            <form onSubmit={saveSettings} className="grid gap-3 md:grid-cols-2">
              <label className="flex gap-2 md:col-span-2">
                <input
                  type="checkbox"
                  checked={settings.child_panel_enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      child_panel_enabled: e.target.checked,
                    })
                  }
                />
                Bật chức năng Child Panel
              </label>
              {settings.is_main_site && (
                <>
                  <label className="text-[12px] font-semibold">
                    Giá hàng tháng
                    <input
                      type="number"
                      value={settings.child_panel_monthly_price}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          child_panel_monthly_price: Number(e.target.value),
                        })
                      }
                      className={`${INPUT} mt-1`}
                    />
                  </label>
                  <label className="text-[12px] font-semibold">
                    Loại hosting
                    <select
                      value={settings.hosting_panel_type}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hosting_panel_type: e.target.value,
                        })
                      }
                      className={`${INPUT} mt-1`}
                    >
                      <option value="cpanel">cPanel</option>
                      <option value="aapanel">aaPanel</option>
                    </select>
                  </label>
                  {(
                    [
                      "cloudflare_email",
                      "cloudflare_global_key",
                      "cloudflare_account_id",
                      "cloudflare_token",
                      "cloudflare_ip_host",
                      "cpanel_host",
                      "cpanel_user",
                      "cpanel_pass",
                    ] as const
                  ).map((k) => (
                    <label key={k} className="text-[12px] font-semibold">
                      {k.replaceAll("_", " ")}
                      <input
                        value={settings[k] || ""}
                        onChange={(e) =>
                          setSettings({ ...settings, [k]: e.target.value })
                        }
                        className={`${INPUT} mt-1`}
                      />
                    </label>
                  ))}
                </>
              )}
              <div className="flex justify-end md:col-span-2">
                <button className="flex items-center gap-1 rounded-xl bg-[#4680FF] px-4 py-2 font-semibold text-white">
                  <Save className="size-4" />
                  Lưu
                </button>
              </div>
            </form>
          )}
        </Modal>
        <Modal
          open={Boolean(statData)}
          onCancel={() => setStatData(null)}
          footer={null}
          title="Thống kê Child Panel"
          width={700}
        >
          {statData && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Users className="text-[#4680FF]" />
                <b>{String(statData.domain)}</b>
              </div>
              <pre className="max-h-[500px] overflow-auto rounded-xl bg-[#131920] p-4 text-[12px] text-[#CBD5E1]">
                {JSON.stringify(statData, null, 2)}
              </pre>
            </div>
          )}
        </Modal>
      </div>
    </AdminLayout>
  );
}
