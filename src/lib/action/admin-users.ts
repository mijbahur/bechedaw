"use server"

import { revalidatePath } from "next/cache"
import { promoteAdminUser, setAdminUserBanned } from "@/lib/api/admin-users"
import { requireRole } from "@/lib/core/server"

export async function setUserBanned(userId: string, isBanned: boolean) {
  await requireRole("admin")
  await setAdminUserBanned(userId, isBanned)
  revalidatePath("/dashboard/admin/users")
  revalidatePath(`/dashboard/admin/users/${encodeURIComponent(userId)}`)
}

export async function promoteUserToSeller(userId: string) {
  await requireRole("admin")
  await promoteAdminUser(userId)
  revalidatePath("/dashboard/admin/users")
  revalidatePath(`/dashboard/admin/users/${encodeURIComponent(userId)}`)
}
