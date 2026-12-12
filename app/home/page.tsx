import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getDashboardData } from "@/lib/dashboard-data"

export default async function HomePage() {
  const dashboardData = await getDashboardData()
  const user = dashboardData.user
  const initialUser = user
    ? {
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        level: user.level,
        level_display_name: user.level_display_name,
        balance: user.balance,
        total_deposited: user.total_deposited,
        avatar_url: user.avatar_url,
      }
    : null

  return (
    <DashboardShell initialUser={initialUser} initialData={dashboardData} />
  )
}
