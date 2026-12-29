import { BuyerOrdersTable } from "@/components/dashboard/buyer-orders-table"
import { getBuyerOrders } from "@/lib/api/orders"
import { requireApprovedSeller } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function SellerPurchasesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireApprovedSeller()
  const params = await searchParams
  const status = firstValue(params.status)
  const orders = await getBuyerOrders(status)

  return (
    <BuyerOrdersTable
      orders={orders}
      status={status}
      workspaceLabel="Seller workspace"
      title="My purchases"
      description="Review orders you placed as a buyer."
      basePath="/dashboard/seller/purchases"
      reviewPath="/dashboard/user/reviews"
    />
  )
}
