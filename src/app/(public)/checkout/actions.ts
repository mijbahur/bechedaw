"use server"

import { createBuyerOrder } from "@/lib/api/orders"
import { beginBuyerPayment } from "@/lib/api/payments"
import { requireBuyer } from "@/lib/core/server"

export type CheckoutActionState = {
  error: string | null
  orderId: string | null
}

export async function createCheckoutOrder(
  listingId: string,
  _previousState: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const returnTo = `/checkout?listingId=${encodeURIComponent(listingId)}`
  await requireBuyer(`/login?returnTo=${encodeURIComponent(returnTo)}`)

  const readField = (name: string) => {
    const value = formData.get(name)
    return typeof value === "string" ? value.trim() : ""
  }

  const result = await createBuyerOrder({
    listingId,
    shippingAddress: {
      name: readField("name"),
      phone: readField("phone"),
      address: readField("address"),
      city: readField("city"),
    },
  })
  if ("error" in result && typeof result.error === "string") {
    return { error: result.error, orderId: null }
  }

  return { error: null, orderId: result.id }
}

export async function beginCheckoutPayment(orderId: string): Promise<string> {
  await requireBuyer()
  return beginBuyerPayment(orderId)
}
