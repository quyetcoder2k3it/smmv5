import { laravelFetch } from "./laravel"
import type { SessionUser } from "./types"

export interface RecentOrderStat {
  id: number
  order_code: string
  service_name: string
  category_name?: string
  platform_name?: string
  link?: string
  quantity: number
  charge: number
  status: string
  status_label: string
  created_at: string
}

export interface Chart6MonthPoint {
  month: string
  label?: string
  deposits: number
  orders: number
}

export interface ClientStatisticsData {
  availableBalance: number
  totalDepositThisMonth: number
  totalOrders: number
  totalProductsPurchased: number
  chart6Months: Chart6MonthPoint[]
  recentOrders: RecentOrderStat[]
}

export interface DashboardData {
  dbConnected: boolean
  user: SessionUser | null
  settings: {
    site_name: string
    site_title: string
    notice_banner: string | null
    support_telegram: string | null
    support_zalo: string | null
    status_notice?: string | null
    notice_modal?: string | null
    script_video?: string | null
    avatar_user?: string | null
  }
  stats: {
    totalOrders: number
    processingOrders: number
    completedOrders: number
    pendingOrders: number
    canceledOrders: number
    refundedOrders: number
    totalAmount: number
  }
  statistics: ClientStatisticsData
  navPlatforms: {
    id: number
    slug: string
    name: string
    icon: string | null
    services: { id: number; name: string; slug: string }[]
  }[]
  platformStats: {
    slug: string
    name: string
    orderCount: number
    totalQty: number
    totalSpent: number
  }[]
  monthlyChart: Chart6MonthPoint[]
  notifications: {
    id: number
    title: string
    content: string
    type: string
    pin?: number
    created_at: string
  }[]
}

export async function getDashboardData(): Promise<DashboardData> {
  try {
    const res = await laravelFetch<DashboardData>("/api/v2/statistics")
    if (res.ok && res.data) {
      return res.data
    }
  } catch {
    // Fallback below
  }

  return {
    dbConnected: false,
    user: null,
    settings: {
      site_name: "SMMV5",
      site_title: "SMMV5",
      notice_banner: null,
      support_telegram: null,
      support_zalo: null,
    },
    stats: {
      totalOrders: 0,
      processingOrders: 0,
      completedOrders: 0,
      pendingOrders: 0,
      canceledOrders: 0,
      refundedOrders: 0,
      totalAmount: 0,
    },
    statistics: {
      availableBalance: 0,
      totalDepositThisMonth: 0,
      totalOrders: 0,
      totalProductsPurchased: 0,
      chart6Months: [],
      recentOrders: [],
    },
    navPlatforms: [],
    platformStats: [],
    monthlyChart: [],
    notifications: [],
  }
}
