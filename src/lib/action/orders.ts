"use server"

import { revalidatePath } from "next/cache"
import { markBuyerOrderDelivered } from "@/lib/api/orders"
import { requireBuyer } from "@/lib/core/server"

export async function confirmOrderDelivery(orderId: string) {
  await requireBuyer()
  await markBuyerOrderDelivered(orderId)
  revalidatePath("/dashboard/user/orders")
  revalidatePath(`/dashboard/user/orders/${encodeURIComponent(orderId)}`)
  revalidatePath("/dashboard/user/reviews")
  revalidatePath("/dashboard/seller/purchases")
}
