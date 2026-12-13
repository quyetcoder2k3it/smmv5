import { getCurrentUser } from "@/lib/auth"
import { NewOrderClient } from "./new-order-client"
import { ViolationNoticeModal } from "@/components/dashboard/violation-notice-modal"

export const dynamic = "force-dynamic"

export default async function NewOrderPage() {
  const user = await getCurrentUser()
  return (
    <>
      <NewOrderClient initialUser={user} />
      <ViolationNoticeModal />
    </>
  )
}
