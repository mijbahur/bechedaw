"use server"

import { revalidatePath } from "next/cache"
import { addToWishlist, removeFromWishlist } from "@/lib/api/wishlist"
import { requireBuyer } from "@/lib/core/server"

export async function setWishlistItem(listingId: string, saved: boolean) {
  await requireBuyer()
  if (saved) {
    await addToWishlist(listingId)
  } else {
    await removeFromWishlist(listingId)
  }
  revalidatePath("/dashboard/user/wishlist")
  revalidatePath("/dashboard/user")
  revalidatePath(`/listings/${encodeURIComponent(listingId)}`)
}
