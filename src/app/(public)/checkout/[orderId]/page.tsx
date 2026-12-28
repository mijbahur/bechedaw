import { notFound } from "next/navigation"
import { CheckoutReview } from "@/components/checkout/checkout-review"
import { getBuyerOrderById } from "@/lib/api/orders"
import { requireBuyer } from "@/lib/core/server"

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ orderId: string }>
}) {
  await requireBuyer()
  const { orderId } = await params
  const order = await getBuyerOrderById(orderId)
  if (!order) {
    notFound()
  }

  return <CheckoutReview order={order} />
}
