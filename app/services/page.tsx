"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { Spin } from "antd"
import { AppLayout } from "@/components/dashboard/app-layout"
import { ServiceOrderView } from "@/components/dashboard/service-order-view"

function ServicesFallback() {
  const searchParams = useSearchParams()
  return (
    <ServiceOrderView
      platformSlug={searchParams.get("platform")}
      serviceSlug={searchParams.get("service")}
    />
  )
}

export default function ServicesPage() {
  return (
    <React.Suspense
      fallback={
        <AppLayout>
          <div className="flex min-h-[60vh] items-center justify-center">
            <Spin size="large" />
          </div>
        </AppLayout>
      }
    >
      <ServicesFallback />
    </React.Suspense>
  )
}
