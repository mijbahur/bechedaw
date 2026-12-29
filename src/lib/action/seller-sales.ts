"use server"

import { revalidatePath } from "next/cache"
import { markSellerOrderShipped } from "@/lib/api/seller-sales"
import { requireApprovedSeller } from "@/lib/core/server"

export async function shipSellerOrder(orderId: string) {
  await requireApprovedSeller()
  await markSellerOrderShipped(orderId)
  revalidatePath("/dashboard/seller/sales")
  revalidatePath("/dashboard/seller")
}
