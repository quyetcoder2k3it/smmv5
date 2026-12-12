import { redirect } from "next/navigation"
import { laravelFetch } from "./laravel"
import type { SessionUser } from "./types"

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const res = await laravelFetch<{ user: SessionUser | null }>("/api/v2/auth/me")
    if (!res.ok || !res.data?.user) return null
    return res.data.user
  } catch {
    return null
  }
}

export async function requireAuth(nextPath?: string): Promise<SessionUser> {
  const user = await getCurrentUser()
  if (!user) {
    const dest = nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"
    redirect(dest)
  }
  return user
}
