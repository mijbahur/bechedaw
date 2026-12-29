"use server"

import { revalidatePath } from "next/cache"
import { postBuyerReview } from "@/lib/api/reviews"
import { requireBuyer } from "@/lib/core/server"

export async function submitBuyerReview(
  orderId: string,
  rating: number,
  comment: string,
) {
  await requireBuyer()
  await postBuyerReview({ orderId, rating, comment })
  revalidatePath("/dashboard/user/reviews")
  revalidatePath("/dashboard/user/orders")
}
