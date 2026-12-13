import { ServiceOrderView } from "@/components/dashboard/service-order-view"
import { ViolationNoticeModal } from "@/components/dashboard/violation-notice-modal"

export default async function PlatformServicePage({
  params,
}: {
  params: Promise<{ platform: string }>
}) {
  const { platform } = await params

  return (
    <>
      <ServiceOrderView platformSlug={platform} />
      <ViolationNoticeModal />
    </>
  )
}
