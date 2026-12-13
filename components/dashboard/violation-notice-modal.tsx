"use client"

import * as React from "react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Modal } from "antd"

export function ViolationNoticeModal() {
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const dismissedKey = `client:vipham-notice:${pathname}`

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpen(window.sessionStorage.getItem(dismissedKey) !== "1")
    }, 0)
    return () => window.clearTimeout(timer)
  }, [dismissedKey])

  function dismiss() {
    window.sessionStorage.setItem(dismissedKey, "1")
    setOpen(false)
  }

  return (
    <Modal
      open={open}
      onCancel={dismiss}
      centered
      closable={false}
      keyboard={false}
      mask={{ closable: false }}
      footer={null}
      width={520}
      styles={{ body: { padding: 0 } }}
    >
      <div className="flex flex-col items-center gap-3 p-3">
        <Image
          src="/images/vipham.png"
          alt="Thông báo quan trọng: nghiêm cấm buff nội dung vi phạm"
          width={1024}
          height={1535}
          priority
          sizes="(max-width: 560px) 90vw, 480px"
          className="h-auto max-h-[68vh] w-full rounded-md object-contain"
        />
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex h-9 items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Đã hiểu
        </button>
      </div>
    </Modal>
  )
}
