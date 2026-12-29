"use server"

import { revalidatePath } from "next/cache"
import { deleteAdminReview } from "@/lib/api/admin-moderation"
import { requireRole } from "@/lib/core/server"

export async function removeAdminReview(id: string) {
  await requireRole("admin")
  await deleteAdminReview(id)
  revalidatePath("/dashboard/admin/reviews")
}
