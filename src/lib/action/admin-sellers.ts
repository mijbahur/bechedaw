"use server"

import { revalidatePath } from "next/cache"
import {
  approveAdminSellerApplication,
  rejectAdminSellerApplication,
  setAdminSellerSuspended,
} from "@/lib/api/admin-sellers"
import { requireRole } from "@/lib/core/server"

export async function approveSellerApplication(applicationId: string) {
  await requireRole("admin")
  await approveAdminSellerApplication(applicationId)
  revalidatePath("/dashboard/admin/sellers")
  revalidatePath(
    `/dashboard/admin/sellers/applications/${encodeURIComponent(applicationId)}`,
  )
}

export async function rejectSellerApplication(
  applicationId: string,
  reason: string,
) {
  await requireRole("admin")
  await rejectAdminSellerApplication(applicationId, reason)
  revalidatePath("/dashboard/admin/sellers")
  revalidatePath(
    `/dashboard/admin/sellers/applications/${encodeURIComponent(applicationId)}`,
  )
}

export async function suspendSeller(sellerId: string, suspended: boolean) {
  await requireRole("admin")
  await setAdminSellerSuspended(sellerId, suspended)
  revalidatePath("/dashboard/admin/sellers")
  revalidatePath(`/dashboard/admin/sellers/${encodeURIComponent(sellerId)}`)
}
