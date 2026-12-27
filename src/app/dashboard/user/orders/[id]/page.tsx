import { notFound } from "next/navigation"
import { BuyerOrderDetailsView } from "@/components/dashboard/buyer-order-details"
import { getBuyerOrderById } from "@/lib/api/orders"
import { requireRole } from "@/lib/core/server"

export default async function UserOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("user")
  const { id } = await params
  const order = await getBuyerOrderById(id)
  if (!order) {
    notFound()
  }

  return <BuyerOrderDetailsView order={order} />
}
