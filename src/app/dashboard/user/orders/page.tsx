import { BuyerOrdersTable } from "@/components/dashboard/buyer-orders-table"
import { getBuyerOrders } from "@/lib/api/orders"
import { requireRole } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function UserOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireRole("user")
  const params = await searchParams
  const status = firstValue(params.status)
  const orders = await getBuyerOrders(status)

  return <BuyerOrdersTable orders={orders} status={status} />
}
