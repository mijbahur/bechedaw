"use server"

import { revalidatePath } from "next/cache"
import {
  approveAdminListing,
  deleteAdminListing,
  featureAdminListing,
  rejectAdminListing,
} from "@/lib/api/admin-listings"
import { requireRole } from "@/lib/core/server"

export async function approveListing(listingId: string) {
  await requireRole("admin")
  await approveAdminListing(listingId)
  revalidatePath("/dashboard/admin/listings")
}

export async function rejectListing(listingId: string, reason: string) {
  await requireRole("admin")
  await rejectAdminListing(listingId, reason)
  revalidatePath("/dashboard/admin/listings")
}

export async function setListingFeatured(
  listingId: string,
  isFeatured: boolean,
) {
  await requireRole("admin")
  await featureAdminListing(listingId, isFeatured)
  revalidatePath("/dashboard/admin/listings")
}

export async function removeListing(listingId: string) {
  await requireRole("admin")
  await deleteAdminListing(listingId)
  revalidatePath("/dashboard/admin/listings")
}
