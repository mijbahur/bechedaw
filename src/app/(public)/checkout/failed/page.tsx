import { notFound } from "next/navigation"
import { PaymentResult } from "@/components/checkout/payment-result"
import { getBuyerOrderById } from "@/lib/api/orders"
import { requireBuyer } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function CheckoutFailedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireBuyer()
  const params = await searchParams
  const orderId = firstValue(params.orderId)
  const order = orderId ? await getBuyerOrderById(orderId) : null
  if (orderId && !order) {
    notFound()
  }

  return (
    <PaymentResult
      variant={order?.paymentStatus === "failed" ? "failed" : "pending"}
      order={order}
    />
  )
}
