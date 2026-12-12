"use client";
import * as React from "react";
import { Modal, Spin } from "antd";
import { Banknote, CheckCircle2, Clock3, Save, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { useNotify } from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";
interface Config {
  is_enabled: boolean;
  deposit_commission_percent: string;
  first_deposit_commission_percent: string;
  first_deposit_max: number;
  min_withdraw_amount: number;
  withdraw_methods: string[];
  note: string | null;
}
interface Withdrawal {
  id: number;
  transaction_id: string;
  amount: number;
  type: string;
  bank_name: string | null;
  account_number: string | null;
  account_name: string | null;
  status: string;
  reason: string | null;
  created_at: string;
  user: { username: string; name: string } | null;
}
const INPUT =
  "h-10 w-full rounded-xl border px-3 text-[13px] dark:border-[#3E4853] dark:bg-[#131920]";
const money = (n: number) => `${Number(n || 0).toLocaleString("vi-VN")}₫`;
export default function AffiliateAdminPage() {
  const notify = useNotify();
  const [config, setConfig] = React.useState<Config | null>(null);
  const [stats, setStats] = React.useState({
    total: 0,
    month: 0,
    week: 0,
    today: 0,
  });
  const [methods, setMethods] = React.useState<string[]>([]);
  const [rows, setRows] = React.useState<Withdrawal[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [version, setVersion] = React.useState(0);
  const [editing, setEditing] = React.useState<Withdrawal | null>(null);
  const [status, setStatus] = React.useState("pending");
  const [reason, setReason] = React.useState("");
  const statCards: Array<[string, number, LucideIcon]> = [
    ["Tổng đã rút", stats.total, Banknote],
    ["Tháng này", stats.month, Users],
    ["Tuần này", stats.week, CheckCircle2],
    ["Hôm nay", stats.today, Clock3],
  ];
  React.useEffect(() => {
    let a = true;
    Promise.all([
      laravelApiFetch("/admin/affiliate-admin").then((r) => r.json()),
      laravelApiFetch("/admin/affiliate-admin/withdrawals?per_page=50").then(
        (r) => r.json(),
      ),
    ])
      .then(([d, w]) => {
        if (!a) return;
        setConfig(d.config);
        setStats(d.stats);
        setMethods(d.methods || []);
        setRows(w.items || []);
      })
      .catch(() => notify.error("Không thể tải dữ liệu Affiliate."))
      .finally(() => a && setLoading(false));
    return () => {
      a = false;
    };
  }, [notify, version]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      const body = new FormData();
      body.append("is_enabled", config.is_enabled ? "1" : "0");
      body.append(
        "deposit_commission_percent",
        config.deposit_commission_percent,
      );
      body.append(
        "first_deposit_commission_percent",
        config.first_deposit_commission_percent,
      );
      body.append("first_deposit_max", String(config.first_deposit_max));
      body.append("min_withdraw_amount", String(config.min_withdraw_amount));
      config.withdraw_methods.forEach((m) =>
        body.append("withdraw_methods[]", m),
      );
      body.append("note", config.note || "");
      const r = await laravelApiFetch("/admin/affiliate-admin/config", {
        method: "POST",
        body,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message);
      notify.success(d.message);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }
  async function updateWithdrawal() {
    if (!editing) return;
    const r = await laravelApiFetch(
      `/admin/affiliate-admin/withdrawals/${editing.id}`,
      { method: "POST", body: JSON.stringify({ status, reason }) },
    );
    const d = await r.json();
    if (!r.ok) return notify.error(d.message || "Cập nhật thất bại.");
    notify.success(d.message);
    setEditing(null);
    setLoading(true);
    setVersion((v) => v + 1);
  }
  if (loading || !config)
    return (
      <AdminLayout>
        <div className="flex min-h-96 items-center justify-center">
          <Spin />
        </div>
      </AdminLayout>
    );
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[22px] font-bold">Affiliate</h1>
          <p className="text-[13px] text-[#8996A4]">
            Cấu hình hoa hồng và xử lý yêu cầu rút tiền
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map(([l, v, Icon]) => (
            <div
              key={String(l)}
              className="rounded-2xl border bg-white p-5 dark:border-[#3E4853] dark:bg-[#1D2630]"
            >
              <div className="flex gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#4680FF]/10 text-[#4680FF]">
                  <Icon />
                </span>
                <div>
                  <p className="text-[12px] text-[#8996A4]">{l}</p>
                  <b className="text-lg">{money(Number(v))}</b>
                </div>
              </div>
            </div>
          ))}
        </div>
        <section className="rounded-2xl border bg-white p-5 dark:border-[#3E4853] dark:bg-[#1D2630]">
          <h2 className="mb-4 font-bold">Cấu hình Affiliate</h2>
          <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
            <label className="text-[12px] font-semibold">
              Hoa hồng nạp tiền (%)
              <input
                type="number"
                step="0.01"
                value={config.deposit_commission_percent}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    deposit_commission_percent: e.target.value,
                  })
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <label className="text-[12px] font-semibold">
              Hoa hồng lần nạp đầu (%)
              <input
                type="number"
                step="0.01"
                value={config.first_deposit_commission_percent}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    first_deposit_commission_percent: e.target.value,
                  })
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <label className="text-[12px] font-semibold">
              Giới hạn lần nạp đầu
              <input
                type="number"
                value={config.first_deposit_max}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    first_deposit_max: Number(e.target.value),
                  })
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <label className="text-[12px] font-semibold">
              Rút tối thiểu
              <input
                type="number"
                value={config.min_withdraw_amount}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    min_withdraw_amount: Number(e.target.value),
                  })
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <div className="md:col-span-2">
              <p className="mb-2 text-[12px] font-semibold">Phương thức rút</p>
              <div className="flex flex-wrap gap-3">
                {methods.map((m) => (
                  <label key={m} className="flex gap-2 text-[13px]">
                    <input
                      type="checkbox"
                      checked={config.withdraw_methods.includes(m)}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          withdraw_methods: e.target.checked
                            ? [...config.withdraw_methods, m]
                            : config.withdraw_methods.filter((x) => x !== m),
                        })
                      }
                    />
                    {m}
                  </label>
                ))}
              </div>
            </div>
            <textarea
              value={config.note || ""}
              onChange={(e) => setConfig({ ...config, note: e.target.value })}
              placeholder="Ghi chú"
              className="min-h-24 rounded-xl border p-3 md:col-span-2 dark:border-[#3E4853] dark:bg-[#131920]"
            />
            <label className="flex gap-2">
              <input
                type="checkbox"
                checked={config.is_enabled}
                onChange={(e) =>
                  setConfig({ ...config, is_enabled: e.target.checked })
                }
              />
              Bật Affiliate
            </label>
            <div className="text-right">
              <button
                disabled={saving}
                className="inline-flex h-10 items-center gap-1 rounded-xl bg-[#4680FF] px-4 font-semibold text-white"
              >
                <Save className="size-4" />
                Lưu cấu hình
              </button>
            </div>
          </form>
        </section>
        <section className="overflow-hidden rounded-2xl border bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
          <h2 className="border-b px-5 py-4 font-bold dark:border-[#3E4853]">
            Yêu cầu rút tiền
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-[13px]">
              <thead className="bg-[#F8FAFC] dark:bg-[#131920]">
                <tr>
                  <th className="p-3">Mã</th>
                  <th className="p-3">Thành viên</th>
                  <th className="p-3">Số tiền</th>
                  <th className="p-3">Tài khoản</th>
                  <th className="p-3">Trạng thái</th>
                  <th className="p-3">Ngày tạo</th>
                  <th className="p-3">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-[#3E4853]">
                {rows.map((w) => (
                  <tr key={w.id}>
                    <td className="p-3 font-mono">{w.transaction_id}</td>
                    <td className="p-3">
                      <b>{w.user?.username}</b>
                      <div className="text-[11px] text-[#8996A4]">
                        {w.user?.name}
                      </div>
                    </td>
                    <td className="p-3 font-bold">{money(w.amount)}</td>
                    <td className="p-3">
                      {w.bank_name || w.type}
                      <div>{w.account_number}</div>
                    </td>
                    <td className="p-3">{w.status}</td>
                    <td className="p-3">
                      {new Date(w.created_at).toLocaleString("vi-VN")}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => {
                          setEditing(w);
                          setStatus(w.status);
                          setReason(w.reason || "");
                        }}
                        className="rounded-lg bg-[#4680FF]/10 px-3 py-1 text-[#4680FF]"
                      >
                        Xử lý
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <Modal
          open={Boolean(editing)}
          onCancel={() => setEditing(null)}
          onOk={updateWithdrawal}
          title="Xử lý yêu cầu rút"
        >
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={INPUT}
          >
            <option value="pending">Chờ xử lý</option>
            <option value="completed">Đã duyệt</option>
            <option value="rejected">Từ chối</option>
          </select>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Lý do"
            className="mt-3 min-h-24 w-full rounded-xl border p-3"
          />
        </Modal>
      </div>
    </AdminLayout>
  );
}
