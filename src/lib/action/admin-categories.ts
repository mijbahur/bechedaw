"use server"

import { revalidatePath } from "next/cache"
import { createAdminCategory, deleteAdminCategory, updateAdminCategory } from "@/lib/api/admin-categories"
import { requireRole } from "@/lib/core/server"

export async function saveAdminCategory(input: {
  name: string
  description: string
  image: string
  isActive: boolean
}) {
  await requireRole("admin")
  const name = input.name.trim()
  if (!name || name.length > 80) throw new Error("Enter a name up to 80 characters.")
  if (input.description.trim().length > 500) throw new Error("Description must be 500 characters or fewer.")
  if (input.image && !URL.canParse(input.image)) throw new Error("Enter a valid image URL.")
  await createAdminCategory({ ...input, name, description: input.description.trim(), image: input.image.trim() })
  revalidatePath("/dashboard/admin/categories")
}

export async function editAdminCategory(id: string, input: { name: string; description: string; image: string; isActive: boolean }) {
  await requireRole("admin")
  await updateAdminCategory(id, input)
  revalidatePath("/dashboard/admin/categories")
}

export async function removeAdminCategory(id: string) {
  await requireRole("admin")
  await deleteAdminCategory(id)
  revalidatePath("/dashboard/admin/categories")
}
