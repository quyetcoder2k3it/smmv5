"use client"

import { useParams } from "next/navigation"
import { AdminProductForm } from "@/components/admin/products/product-form"

export default function AdminProductEditPage() {
  const params = useParams<{ id: string }>()
  const productId = Number(params?.id)

  return <AdminProductForm mode="edit" productId={Number.isFinite(productId) ? productId : undefined} />
}
