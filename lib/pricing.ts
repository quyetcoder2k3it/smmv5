export interface TierPricedServer {
  price_per_unit: number | string
  price_ctv?: number | string | null
  price_agency?: number | string | null
  price_distributor?: number | string | null
}

/**
 * Resolve unit price for a service_server based on the user's role/tier.
 * - user / member / guest -> price_per_unit
 * - ctv / collaborator    -> price_ctv
 * - agency                -> price_agency
 * - distributor / admin   -> price_distributor
 */
export function resolveServerPriceForRole(
  server: TierPricedServer,
  role?: string | null
): number {
  const base = Number(server.price_per_unit || 0)
  const r = (role || "user").toLowerCase()

  if (r === "distributor" || r === "admin") {
    const dist = Number(server.price_distributor || 0)
    if (dist > 0) return dist
    const ag = Number(server.price_agency || 0)
    if (ag > 0) return ag
    const ctv = Number(server.price_ctv || 0)
    if (ctv > 0) return ctv
    return base
  }

  if (r === "agency") {
    const ag = Number(server.price_agency || 0)
    if (ag > 0) return ag
    const ctv = Number(server.price_ctv || 0)
    if (ctv > 0) return ctv
    return base
  }

  if (r === "ctv" || r === "collaborator") {
    const ctv = Number(server.price_ctv || 0)
    if (ctv > 0) return ctv
    return base
  }

  return base
}
