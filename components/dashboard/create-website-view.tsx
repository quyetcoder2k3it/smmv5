"use client"

import { laravelApiFetch } from "@/lib/api-client"
import * as React from "react"
import { Button, Input, Modal, Skeleton } from "antd"
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  Infinity as InfinityIcon,
  KeyRound,
  Lock,
  Sparkles,
  Zap,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { formatDateTime } from "@/lib/types"

interface ChildSiteRow {
  id: number
  domain: string
  status: string
  nameserver1?: string | null
  nameserver2?: string | null
  cf_data?: string | null
  created_at: string
}

const FEATURE_CARDS = [
  {
    title: "KHÔNG GIỚI HẠN ĐƠN HÀNG",
    desc: "Không có giới hạn đơn đặt hàng, và số lượng đơn đặt hàng sẽ không ảnh hưởng đến phí hàng tháng của bạn.",
    icon: InfinityIcon,
  },
  {
    title: "TẠO THƯƠNG HIỆU RIÊNG",
    desc: "Khách hàng của bạn sẽ không biết về chúng tôi; họ chỉ sẽ quen thuộc với thương hiệu của bạn.",
    icon: Sparkles,
  },
  {
    title: "THANH TOÁN KHÔNG GIỚI HẠN",
    desc: "Bạn có sự linh hoạt để tích hợp nhiều phương thức thanh toán vào bảng điều khiển của mình.",
    icon: CreditCard,
  },
  {
    title: "XỬ LÝ ĐƠN HÀNG TỰ ĐỘNG",
    desc: "Trang web sẽ xử lý đơn hàng tự động, do đó, bạn không cần thực hiện bất kỳ công việc nào thủ công.",
    icon: Zap,
  },
]

function parseNameservers(site: ChildSiteRow): { ns1: string; ns2: string } {
  if (site.nameserver1 || site.nameserver2) {
    return {
      ns1: site.nameserver1 || "Chưa cập nhật",
      ns2: site.nameserver2 || "Chưa cập nhật",
    }
  }
  if (site.cf_data) {
    try {
      const parsed = JSON.parse(site.cf_data) as {
        nameserver1?: string
        nameserver2?: string
        name_servers?: string[]
      }
      return {
        ns1: parsed.nameserver1 || parsed.name_servers?.[0] || "Chưa cập nhật",
        ns2: parsed.nameserver2 || parsed.name_servers?.[1] || "Chưa cập nhật",
      }
    } catch {
      // ignore
    }
  }
  return { ns1: "Chưa cập nhật", ns2: "Chưa cập nhật" }
}

export function CreateWebsiteView() {
  const messageApi = useNotify()

  const [sites, setSites] = React.useState<ChildSiteRow[]>([])
  const [userRole, setUserRole] = React.useState<string>("")
  const [telegram, setTelegram] = React.useState<string>("https://t.me/admin")
  const [loading, setLoading] = React.useState(true)
  const [domain, setDomain] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const [keyModal, setKeyModal] = React.useState<{
    open: boolean
    domain: string
    password: string
    key: string
    loading: boolean
  }>({
    open: false,
    domain: "",
    password: "",
    key: "",
    loading: false,
  })

  const loadSites = React.useCallback(async () => {
    try {
      const res = await laravelApiFetch("/child-sites", { cache: "no-store" })
      const d = (await res.json()) as {
        sites?: ChildSiteRow[]
        userRole?: string
        telegram?: string
        error?: string
      }
      if (!res.ok) {
        if (d.error) messageApi.error(d.error)
      } else {
        setSites(d.sites || [])
        if (d.userRole) setUserRole(d.userRole)
        if (d.telegram) setTelegram(d.telegram)
      }
    } catch {
      messageApi.error("Không thể tải danh sách website con.")
    } finally {
      setLoading(false)
    }
  }, [messageApi])

  React.useEffect(() => {
    void loadSites()
  }, [loadSites])

  async function handleCreateWebsite(e: React.FormEvent) {
    e.preventDefault()
    const cleanDomain = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/.*$/, "")

    if (!cleanDomain) {
      messageApi.error("Vui lòng nhập đầy đủ thông tin")
      return
    }

    if (userRole === "user") {
      messageApi.error(
        "Cấp bậc của bạn chưa đủ điều kiện tạo website riêng. Vui lòng nâng cấp từ Cộng tác viên trở lên!"
      )
      return
    }

    setSubmitting(true)
    try {
      const res = await laravelApiFetch("/child-sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: cleanDomain }),
      })
      const d = (await res.json()) as { ok?: boolean; message?: string; error?: string }
      if (!res.ok || !d.ok) {
        messageApi.error(d.error || "Lỗi xảy ra khi đang tạo Website!")
      } else {
        messageApi.success(d.message || "Tạo website thành công!")
        setDomain("")
        await loadSites()
      }
    } catch {
      messageApi.error("Lỗi kết nối máy chủ.")
    } finally {
      setSubmitting(false)
    }
  }

  function openKeyModal(domainName: string) {
    setKeyModal({
      open: true,
      domain: domainName,
      password: "",
      key: "",
      loading: false,
    })
  }

  async function handleConfirmKey() {
    if (!keyModal.password) {
      messageApi.error("Vui lòng nhập mật khẩu tài khoản")
      return
    }
    setKeyModal((prev) => ({ ...prev, loading: true }))
    try {
      const res = await laravelApiFetch("/child-sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "view_key",
          domain: keyModal.domain,
          password: keyModal.password,
        }),
      })
      const d = (await res.json()) as { ok?: boolean; key?: string; error?: string }
      if (!res.ok || !d.ok || !d.key) {
        messageApi.error(d.error || "Mật khẩu không chính xác")
        setKeyModal((prev) => ({ ...prev, loading: false }))
      } else {
        setKeyModal((prev) => ({ ...prev, loading: false, key: d.key || "" }))
        messageApi.success("Lấy key thành công!")
      }
    } catch {
      messageApi.error("Lỗi kết nối máy chủ.")
      setKeyModal((prev) => ({ ...prev, loading: false }))
    }
  }

  function copyText(text: string, label: string) {
    if (!text) return
    navigator.clipboard.writeText(text)
    messageApi.success(`Đã sao chép ${label}`)
  }

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* 1. Alert Notice (1:1 Laravel create-website) */}
        <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-[13px] leading-relaxed font-semibold text-white shadow-sm dark:border-amber-500/30 dark:from-amber-600/90 dark:to-orange-600/90">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-white" />
            <div className="space-y-1">
              <p>
                - Khuyên dùng tên miền &quot;.com .vn .net&quot; để tăng độ uy tín. Nếu bạn chưa có
                tên miền hãy tham khảo bên (tenten.vn)
              </p>
              <p>
                - Hệ thống từ chối duyệt các tên miền có giá trị thấp hoặc chứa các tên nền tảng mxh
                như fb, ins, youtube, tiktok..V.v.
              </p>
              <p>
                - Tên miền sẽ bị khóa và xóa khi không còn nối với web mẹ và không hoạt động gd nào
                trong 30 ngày.
              </p>
              <p>
                - Nếu bạn trỏ NameServer xong hãy liên hệ Admin để duyệt tên miền{" "}
                <a
                  href={telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-extrabold text-white underline underline-offset-2 hover:opacity-90"
                >
                  Tại đây
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* 2. Card Tạo Website riêng */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-white/[0.08] dark:bg-[#15171c]">
          <div className="flex items-center gap-2.5 bg-blue-600 px-5 py-3.5 text-white">
            <Globe className="size-4.5" />
            <h2 className="text-[15.5px] font-bold">Tạo Website riêng</h2>
          </div>
          <div className="p-5">
            <form onSubmit={handleCreateWebsite} className="space-y-2">
              <label
                htmlFor="domain"
                className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200"
              >
                Tên miền
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Input
                  id="domain"
                  size="large"
                  autoComplete="off"
                  placeholder="Nhập tên miền cần thêm (VD: likesub.vn)"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  disabled={submitting}
                  className="flex-1"
                />
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={submitting}
                  className="!rounded-xl !px-6 !font-semibold"
                >
                  {submitting ? "Đang tạo..." : "Tạo Website"}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* 3. Danh sách Website Của bạn */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#15171c]">
          <h3 className="text-[15.5px] font-bold text-slate-900 dark:text-white">
            Danh sách Website Của bạn
          </h3>
          <div className="mt-1.5 space-y-0.5 text-[12px] text-rose-600 dark:text-rose-400">
            <p>
              Lưu ý: Nếu bạn muốn huỷ Website hãy liên Hệ Admin qua{" "}
              <a
                href={telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline"
              >
                Telegram
              </a>
              .
            </p>
            <p>
              Lưu ý: Nếu bạn không thấy website của mình ở đây, hãy liên hệ Admin để được hỗ trợ.
            </p>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/[0.08]">
            {loading ? (
              <div className="p-5">
                <Skeleton active paragraph={{ rows: 3 }} />
              </div>
            ) : (
              <table className="w-full min-w-[760px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/90 text-left text-[12px] font-bold text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                    <th className="w-12 px-3.5 py-3 text-center">#</th>
                    <th className="px-3.5 py-3">Tên miền</th>
                    <th className="w-36 px-3.5 py-3 text-center">Trạng thái</th>
                    <th className="w-32 px-3.5 py-3 text-center">Key kích hoạt</th>
                    <th className="px-3.5 py-3">Nameserver</th>
                    <th className="w-44 px-3.5 py-3">Ngày tạo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {sites.length > 0 ? (
                    sites.map((site, idx) => {
                      const { ns1, ns2 } = parseNameservers(site)
                      return (
                        <tr
                          key={site.id}
                          className="transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.02]"
                        >
                          <td className="px-3.5 py-3 text-center font-mono font-semibold text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="px-3.5 py-3 font-bold">
                            <a
                              href={`https://${site.domain}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-blue-600 hover:underline dark:text-blue-400"
                            >
                              <span>{site.domain}</span>
                              <ExternalLink className="size-3 opacity-70" />
                            </a>
                          </td>
                          <td className="px-3.5 py-3 text-center">
                            {site.status === "active" ? (
                              <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11.5px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                                Đang hoạt động
                              </span>
                            ) : site.status === "pending" ? (
                              <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[11.5px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                                Chờ duyệt
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-1 text-[11.5px] font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-400">
                                Từ chối
                              </span>
                            )}
                          </td>
                          <td className="px-3.5 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => openKeyModal(site.domain)}
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-blue-700"
                            >
                              <KeyRound className="size-3.5" />
                              <span>Xem</span>
                            </button>
                          </td>
                          <td className="px-3.5 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => copyText(ns1, "Nameserver 1")}
                                title="Nhấp để copy NS1"
                                className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 font-mono text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                              >
                                <span>{ns1}</span>
                                <Copy className="size-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => copyText(ns2, "Nameserver 2")}
                                title="Nhấp để copy NS2"
                                className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 font-mono text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                              >
                                <span>{ns2}</span>
                                <Copy className="size-3" />
                              </button>
                            </div>
                            <p className="mt-1 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                              Hãy trỏ 2 NS này để tiếp tục.
                            </p>
                          </td>
                          <td className="px-3.5 py-3 text-[12px] text-slate-500 dark:text-slate-400">
                            {site.created_at ? formatDateTime(site.created_at) : "—"}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center text-[13px] text-slate-400"
                      >
                        Chưa có website nào được tạo
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* 4. Four Feature Cards (1:1 Laravel) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-transform duration-150 hover:-translate-y-0.5 dark:border-white/[0.08] dark:bg-[#15171c]"
              >
                <div className="flex items-center gap-2 bg-blue-600 px-4 py-3 text-white">
                  <Icon className="size-4 shrink-0" />
                  <h4 className="text-[13px] font-bold tracking-wide">{card.title}</h4>
                </div>
                <div className="flex-1 p-4 text-[13px] leading-relaxed font-medium text-slate-600 dark:text-slate-300">
                  {card.desc}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Modal Nhập mật khẩu để xem Key kích hoạt (1:1 Laravel) */}
      <Modal
        open={keyModal.open}
        onCancel={() => setKeyModal((prev) => ({ ...prev, open: false }))}
        footer={null}
        centered
        width={420}
        destroyOnHidden
        title={
          <div className="flex items-center gap-2 text-[15px] font-bold">
            <Lock className="size-4 text-blue-600" />
            <span>Nhập mật khẩu để xem key kích hoạt</span>
          </div>
        }
      >
        {!keyModal.key ? (
          <div className="space-y-3 pt-2">
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Website:{" "}
              <strong className="text-slate-800 dark:text-slate-100">{keyModal.domain}</strong>
            </p>
            <Input.Password
              size="large"
              placeholder="Nhập mật khẩu tài khoản"
              value={keyModal.password}
              onChange={(e) => setKeyModal((prev) => ({ ...prev, password: e.target.value }))}
              onPressEnter={handleConfirmKey}
              autoFocus
            />
            <div className="flex justify-end gap-2 pt-1">
              <Button onClick={() => setKeyModal((prev) => ({ ...prev, open: false }))}>
                Hủy
              </Button>
              <Button
                type="primary"
                loading={keyModal.loading}
                onClick={handleConfirmKey}
                className="!font-semibold"
              >
                Xác nhận
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 py-2 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <CheckCircle2 className="size-7" />
            </div>
            <h4 className="text-[14.5px] font-bold text-slate-900 dark:text-white">
              Key kích hoạt của bạn:
            </h4>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-white/10 dark:bg-[#1b1c22]">
              <code className="break-all font-mono text-[12.5px] font-bold text-blue-600 dark:text-blue-400">
                {keyModal.key}
              </code>
              <Button
                size="small"
                icon={<Copy className="size-3.5" />}
                onClick={() => copyText(keyModal.key, "Key kích hoạt")}
              >
                Copy
              </Button>
            </div>
            <Button
              type="primary"
              onClick={() => setKeyModal((prev) => ({ ...prev, open: false }))}
              className="!px-6 !font-semibold"
            >
              Đóng
            </Button>
          </div>
        )}
      </Modal>
    </AppLayout>
  )
}
