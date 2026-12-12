import type { Metadata } from "next"
import { requireAuth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Thông Tin Tài Khoản & Bảo Mật",
  description:
    "Quản lý hồ sơ cá nhân, đổi mật khẩu, lấy API Key, liên kết Telegram và kích hoạt bảo mật 2FA Google Authenticator.",
}

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth("/profile")
  return children
}
