"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  Link2,
  Pause,
  Play,
  Rocket,
  RotateCw,
  Sparkles,
  WandSparkles,
  XCircle,
} from "lucide-react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { useNotify } from "@/components/providers/antd-provider"
import { laravelApiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface ServiceOption {
  id: number
  custom_id?: string | number | null
  name: string
  min_qty?: number
  max_qty?: number
  service_type?: string
}

interface BulkLine {
  lineNumber: number
  raw: string
  status: "pending" | "sending" | "success" | "failed" | "stopped"
  message: string
  orderCode?: string
}

interface ParsedOrder {
  service: ServiceOption
  link: string
  quantity: number
  comments?: string
}

const TEXTAREA =
  "w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-[12.5px] leading-5 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-500/10 dark:border-white/10 dark:bg-[#10141a] dark:text-slate-200 dark:focus:bg-[#111318]"

function serviceCode(value: string): string {
  return value.trim().replace(/^SV/i, "")
}

function parseOrderLine(raw: string, services: ServiceOption[]): ParsedOrder {
  const fields = raw.split("|").map((field) => field.trim())
  if (fields.length < 2 || fields.length > 4 || !fields[0] || !fields[1]) {
    throw new Error("Sai định dạng. Dùng service_id | link [| quantity [| comment1/comment2]].")
  }

  const code = serviceCode(fields[0])
  const service =
    services.find((item) => item.custom_id != null && serviceCode(String(item.custom_id)) === code) ??
    services.find((item) => String(item.id) === code)

  if (!service) {
    throw new Error(`Không tìm thấy dịch vụ ${fields[0]} hoặc dịch vụ đang tạm ngưng.`)
  }

  const quantity = fields.length === 2 ? 1 : Number(fields[2])
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Số lượng phải là số nguyên lớn hơn 0.")
  }

  if (fields.length > 2 && service.min_qty && quantity < service.min_qty) {
    throw new Error(`Số lượng tối thiểu của dịch vụ là ${service.min_qty}.`)
  }
  if (fields.length > 2 && service.max_qty && quantity > service.max_qty) {
    throw new Error(`Số lượng tối đa của dịch vụ là ${service.max_qty}.`)
  }

  const comments = fields[3]
    ?.split("/")
    .map((comment) => comment.trim())
    .filter(Boolean)
    .join("\n")

  if (
    ["custom comments", "custom comments package", "comment replies"].includes(
      (service.service_type || "").toLowerCase()
    ) &&
    !comments
  ) {
    throw new Error("Dịch vụ này cần có nội dung bình luận ở cột cuối.")
  }

  return {
    service,
    link: fields[1],
    quantity,
    ...(comments ? { comments } : {}),
  }
}

export default function BulkOrdersPage() {
  const notify = useNotify()
  const stopRequested = React.useRef(false)
  const [lines, setLines] = React.useState("")
  const [commonNote, setCommonNote] = React.useState("")
  const [services, setServices] = React.useState<ServiceOption[]>([])
  const [servicesLoading, setServicesLoading] = React.useState(true)
  const [servicesError, setServicesError] = React.useState("")
  const [running, setRunning] = React.useState(false)
  const [results, setResults] = React.useState<BulkLine[]>([])
  const [progress, setProgress] = React.useState({ done: 0, success: 0, failed: 0 })
  const [converting, setConverting] = React.useState(false)
  const [uidProgress, setUidProgress] = React.useState({ done: 0, total: 0, success: 0, failed: 0 })
  const [uidSummary, setUidSummary] = React.useState("")

  React.useEffect(() => {
    let active = true
    laravelApiFetch("/services")
      .then(async (response) => {
        const data = (await response.json()) as {
          servers?: ServiceOption[]
          error?: string
        }
        if (!response.ok) throw new Error(data.error || "Không thể tải danh sách dịch vụ.")
        if (active) setServices(data.servers || [])
      })
      .catch((error: unknown) => {
        if (active) {
          setServicesError(error instanceof Error ? error.message : "Không thể tải danh sách dịch vụ.")
        }
      })
      .finally(() => {
        if (active) setServicesLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function convertFacebookLinks() {
    const sourceLines = lines.split(/\r?\n/)
    const candidates = sourceLines
      .map((line, index) => ({ line, index }))
      .filter(({ line }) => line.trim() !== "")

    if (candidates.length === 0) {
      notify.warning("Hãy nhập danh sách đơn trước.")
      return
    }

    setConverting(true)
    setUidSummary("")
    setUidProgress({ done: 0, total: candidates.length, success: 0, failed: 0 })
    let success = 0
    let failed = 0

    for (let index = 0; index < candidates.length; index++) {
      const { line, index: lineIndex } = candidates[index]
      const fields = line.split("|").map((field) => field.trim())

      if (fields.length < 2 || !fields[1]) {
        failed++
        setUidProgress({ done: index + 1, total: candidates.length, success, failed })
        continue
      }

      if (/^\d{6,}$/.test(fields[1])) {
        success++
        setUidProgress({ done: index + 1, total: candidates.length, success, failed })
        continue
      }

      try {
        const response = await laravelApiFetch("/tool/get-uid", {
          method: "POST",
          body: JSON.stringify({ link: fields[1] }),
        })
        const data = (await response.json().catch(() => ({}))) as {
          uid?: string
          id?: string
          error?: string
          message?: string
        }
        const uid = data.uid || data.id
        if (!response.ok || !uid) {
          throw new Error(data.error || data.message || "Không lấy được ID.")
        }

        fields[1] = String(uid)
        sourceLines[lineIndex] = fields.join(" | ")
        success++
      } catch {
        failed++
      }

      setUidProgress({ done: index + 1, total: candidates.length, success, failed })
    }

    setLines(sourceLines.join("\n"))
    const summary = `Đã chuyển ${success} dòng; ${failed} dòng chưa chuyển được. Link lỗi được giữ nguyên.`
    setUidSummary(summary)
    if (failed === 0) notify.success(summary)
    else notify.warning(summary)
    setConverting(false)
  }

  async function startBulkOrder() {
    const inputRows = lines
      .split(/\r?\n/)
      .map((raw, index) => ({ raw, lineNumber: index + 1 }))
      .filter(({ raw }) => raw.trim() !== "")

    if (inputRows.length === 0) {
      notify.warning("Vui lòng nhập ít nhất một dòng đơn hàng.")
      return
    }
    if (servicesLoading) {
      notify.warning("Đang tải danh sách dịch vụ, vui lòng đợi.")
      return
    }
    if (servicesError || services.length === 0) {
      notify.error(servicesError || "Không có dịch vụ khả dụng để đặt.")
      return
    }

    stopRequested.current = false
    setRunning(true)
    setProgress({ done: 0, success: 0, failed: 0 })
    setResults(
      inputRows.map(({ raw, lineNumber }) => ({
        lineNumber,
        raw,
        status: "pending",
        message: "Đang chờ",
      }))
    )

    let success = 0
    let failed = 0
    let done = 0

    for (let index = 0; index < inputRows.length; index++) {
      if (stopRequested.current) {
        setResults((current) =>
          current.map((item, itemIndex) =>
            itemIndex >= index && item.status === "pending"
              ? { ...item, status: "stopped", message: "Đã dừng trước khi gửi" }
              : item
          )
        )
        break
      }

      const inputRow = inputRows[index]
      setResults((current) =>
        current.map((item, itemIndex) =>
          itemIndex === index ? { ...item, status: "sending", message: "Đang gửi đơn..." } : item
        )
      )

      try {
        const parsed = parseOrderLine(inputRow.raw, services)
        const response = await laravelApiFetch("/orders", {
          method: "POST",
          body: JSON.stringify({
            serverId: parsed.service.id,
            targetLink: parsed.link,
            quantity: parsed.quantity,
            comments: parsed.comments,
            note: commonNote.trim() || undefined,
          }),
        })
        const data = (await response.json().catch(() => ({}))) as {
          order_code?: string
          error?: string
        }
        if (!response.ok) {
          throw new Error(data.error || "Không đặt được đơn.")
        }

        success++
        setResults((current) =>
          current.map((item, itemIndex) =>
            itemIndex === index
              ? {
                  ...item,
                  status: "success",
                  message: "Đặt thành công",
                  orderCode: data.order_code,
                }
              : item
          )
        )
      } catch (error) {
        failed++
        setResults((current) =>
          current.map((item, itemIndex) =>
            itemIndex === index
              ? {
                  ...item,
                  status: "failed",
                  message: error instanceof Error ? error.message : "Có lỗi xảy ra.",
                }
              : item
          )
        )
      }

      done++
      setProgress({ done, success, failed })
    }

    setRunning(false)
    if (stopRequested.current) {
      notify.warning(`Đã dừng. Thành công ${success}, thất bại ${failed}; các đơn đã gửi vẫn được ghi nhận.`)
    } else if (failed > 0) {
      notify.warning(`Đã xử lý ${done}/${inputRows.length} dòng. Thành công ${success}, thất bại ${failed}.`)
    } else {
      notify.success(`Đặt thành công ${success} đơn hàng.`)
    }
  }

  function stopBulkOrder() {
    stopRequested.current = true
  }

  const activeRows = lines.split(/\r?\n/).filter((line) => line.trim() !== "").length
  const progressPercent = results.length ? Math.round((progress.done / results.length) * 100) : 0

  return (
    <AppLayout>
      <div className="space-y-5">
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-200 bg-gradient-to-r from-blue-100 to-cyan-100 px-6 py-5 shadow-sm dark:border-sky-500/20 dark:from-blue-500/10 dark:to-cyan-500/10">
          <div>
            <h1 className="flex items-center gap-2 text-[17px] font-bold text-sky-600 dark:text-sky-300">
              <Rocket className="size-4" />
              Đặt đơn số lượng lớn
            </h1>
            <p className="mt-1 text-[12.5px] text-slate-600 dark:text-slate-300">
              Mỗi dòng = 1 đơn theo chuẩn SMM panel. Hệ thống gửi tuần tự và hiển thị tiến trình.
            </p>
          </div>
          <Link
            href="/orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-100 bg-white/80 px-4 text-[12px] font-semibold text-sky-600 shadow-sm transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-sky-300"
          >
            <ArrowLeft className="size-3.5" />
            Lịch sử đơn hàng
          </Link>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#15171c] lg:col-span-8">
            <h2 className="flex items-center gap-2 text-[14px] font-bold text-sky-600 dark:text-sky-300">
              <Rocket className="size-4" />
              Đặt đơn hàng loạt
            </h2>
            <label htmlFor="bulk-orders" className="mt-4 mb-2 block text-[12px] font-semibold text-slate-700 dark:text-slate-200">
              Danh sách đơn hàng:
            </label>
            <textarea
              id="bulk-orders"
              value={lines}
              onChange={(event) => setLines(event.target.value)}
              disabled={running || converting}
              spellCheck={false}
              placeholder={
                "123 | https://www.facebook.com/post1 | 100\n124 | https://www.facebook.com/page-package\n125 | https://www.facebook.com/post2 | 500 | Hay quá/Like nhé/Đỉnh"
              }
              className={cn(TEXTAREA, "min-h-[270px] resize-y font-mono")}
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Số dòng: {activeRows}</span>
              <button
                type="button"
                onClick={() => {
                  setLines("")
                  setResults([])
                  setProgress({ done: 0, success: 0, failed: 0 })
                }}
                disabled={running || converting || !lines}
                className="font-medium text-sky-600 hover:underline disabled:opacity-40 dark:text-sky-300"
              >
                Xóa hết
              </button>
            </div>

            <label htmlFor="bulk-note" className="mt-5 mb-2 block text-[12px] font-semibold text-slate-700 dark:text-slate-200">
              Ghi chú chung (tùy chọn):
            </label>
            <input
              id="bulk-note"
              value={commonNote}
              onChange={(event) => setCommonNote(event.target.value)}
              disabled={running}
              maxLength={1000}
              placeholder="Ghi chú gắn vào tất cả đơn"
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/10 disabled:opacity-60 dark:border-white/10 dark:bg-[#10141a] dark:text-slate-200"
            />

            <div className="mt-4 flex gap-2">
              {!running ? (
                <button
                  type="button"
                  onClick={startBulkOrder}
                  disabled={servicesLoading || converting || activeRows === 0}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 text-[12.5px] font-bold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {servicesLoading ? <LoaderCircle className="size-4 animate-spin" /> : <Rocket className="size-4" />}
                  {servicesLoading ? "Đang tải dịch vụ..." : "Bắt đầu đặt"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopBulkOrder}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 text-[12.5px] font-bold text-white transition hover:bg-amber-600"
                >
                  <Pause className="size-4" />
                  Dừng sau đơn hiện tại
                </button>
              )}
            </div>
            {servicesError && (
              <p role="alert" className="mt-2 text-[12px] text-rose-600 dark:text-rose-300">
                Không tải được danh sách dịch vụ: {servicesError}
              </p>
            )}

            <div className="my-4 border-t border-slate-200 dark:border-white/10" />
            <h3 className="flex items-center gap-2 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300">
              <RotateCw className="size-3.5" />
              Tiến trình
            </h3>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Đã xử lý: {progress.done}{results.length ? `/${results.length}` : ""}</span>
              <span className="text-emerald-600 dark:text-emerald-400">Thành công: {progress.success}</span>
              <span className="text-rose-600 dark:text-rose-400">Thất bại: {progress.failed}</span>
            </div>

            {results.length > 0 && (
              <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto rounded-lg border border-slate-100 p-2 dark:border-white/[0.06]">
                {results.map((result) => (
                  <div
                    key={result.lineNumber}
                    className="flex items-start gap-2 rounded-md px-2 py-1.5 text-[11px] text-slate-600 dark:text-slate-300"
                  >
                    {result.status === "success" ? (
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                    ) : result.status === "failed" ? (
                      <XCircle className="mt-0.5 size-3.5 shrink-0 text-rose-500" />
                    ) : result.status === "sending" ? (
                      <LoaderCircle className="mt-0.5 size-3.5 shrink-0 animate-spin text-sky-500" />
                    ) : result.status === "stopped" ? (
                      <Pause className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                    ) : (
                      <span className="mt-0.5 size-3.5 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                    )}
                    <span className="min-w-0 flex-1 break-all">
                      Dòng {result.lineNumber}: {result.message}
                      {result.orderCode ? ` — ${result.orderCode}` : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="space-y-4 lg:col-span-4">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#15171c]">
              <h2 className="flex items-center gap-2 text-[14px] font-bold text-sky-600 dark:text-sky-300">
                <Link2 className="size-4" />
                Get ID Facebook hàng loạt
              </h2>
              <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                Chuyển link Facebook ở cột link sang ID. Dòng lỗi giữ nguyên link ban đầu.
              </p>
              <button
                type="button"
                onClick={convertFacebookLinks}
                disabled={converting || running || activeRows === 0}
                className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-3 text-[12px] font-bold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {converting ? <LoaderCircle className="size-3.5 animate-spin" /> : <WandSparkles className="size-3.5" />}
                {converting ? `Đang chuyển ${uidProgress.done}/${uidProgress.total}...` : "Chuyển link Facebook sang ID"}
              </button>
              <p className="mt-2 text-[10.5px] leading-4 text-slate-500 dark:text-slate-400">
                Chỉ thay cột link trong các dòng <code className="text-pink-500">service_id | link</code> hoặc{" "}
                <code className="text-pink-500">service_id | link | quantity</code>.
              </p>
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-white/10 dark:bg-[#10141a] dark:text-slate-300">
                {uidSummary || "Kết quả Get ID sẽ hiển thị tại đây."}
              </div>
              {uidProgress.total > 0 && converting && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-sky-500 transition-all"
                    style={{ width: `${Math.round((uidProgress.done / uidProgress.total) * 100)}%` }}
                  />
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#15171c]">
              <h2 className="flex items-center gap-2 text-[14px] font-bold text-amber-500">
                <CircleHelp className="size-4" />
                Hướng dẫn chuẩn SMM
              </h2>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[10.5px] leading-4 text-slate-600 dark:border-white/10 dark:bg-[#10141a] dark:text-slate-300">
{`service_id | link | quantity (Default)
service_id | link (Package)
service_id | link | quantity | comment1/comment2/comment3
(Custom Comments — phân cách bình luận bằng /)`}
              </pre>
              <ul className="mt-3 space-y-2 text-[10.5px] leading-4 text-slate-500 dark:text-slate-400">
                <li className="flex gap-2">
                  <Sparkles className="mt-0.5 size-3 shrink-0 text-sky-500" />
                  Tách bằng dấu <code>|</code>; bỏ qua khoảng trắng xung quanh.
                </li>
                <li className="flex gap-2">
                  <Play className="mt-0.5 size-3 shrink-0 text-sky-500" />
                  Mỗi dòng được gửi tuần tự; dòng lỗi không làm dừng các dòng sau.
                </li>
                <li className="flex gap-2">
                  <Pause className="mt-0.5 size-3 shrink-0 text-sky-500" />
                  Có thể dừng giữa chừng; đơn đã đặt vẫn lưu trong lịch sử.
                </li>
              </ul>
              {servicesLoading ? (
                <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-slate-400">
                  <LoaderCircle className="size-3 animate-spin" />
                  Đang tải danh sách dịch vụ...
                </p>
              ) : (
                <p className="mt-3 text-[10.5px] text-slate-400">
                  Dịch vụ khả dụng: {services.length}
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </AppLayout>
  )
}
