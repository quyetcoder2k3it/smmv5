import type { Metadata } from "next"

interface ProductMetaRow {
  id: number
  name: string
  description?: string | null
}

function getServerApiBaseUrl(): string {
  return (
    process.env.LARAVEL_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_LARAVEL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.smmnew.top"
  ).replace(/\/+$/, "")
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const productId = Number(id || 0)

  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v2/products`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (res.ok) {
      const data = (await res.json()) as { products?: ProductMetaRow[] }
      const product = (data.products || []).find((p) => Number(p.id) === productId)
      if (product?.name) {
        return {
          title: product.name,
          alternates: {
            canonical: `/products/${productId}`,
          },
        }
      }
    }
  } catch {
    // Fallback to default title
  }

  return {
    title: "Sản phẩm",
    alternates: {
      canonical: `/products/${productId}`,
    },
  }
}

export default function ProductDetailLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
