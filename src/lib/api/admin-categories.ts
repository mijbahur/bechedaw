import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"

export type AdminCategory = {
  id: string
  name: string
  slug: string
  description: string
  image: string
  isActive: boolean
  listingCount: number
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const response = await authFetch(getApiUrl(apiPaths.adminCategories))
  const result: unknown = await readApiJson(response)
  if (!response.ok || typeof result !== "object" || result === null || !("data" in result) || !Array.isArray(result.data)) {
    throw new Error("Could not load categories.")
  }
  return result.data.map((item: unknown) => {
    if (typeof item !== "object" || item === null || !("_id" in item) || typeof item._id !== "string" || !("name" in item) || typeof item.name !== "string" || !("slug" in item) || typeof item.slug !== "string" || !("description" in item) || typeof item.description !== "string" || !("image" in item) || typeof item.image !== "string" || !("isActive" in item) || typeof item.isActive !== "boolean" || !("listingCount" in item) || typeof item.listingCount !== "number") {
      throw new Error("The category response was not valid.")
    }
    return { id: item._id, name: item.name, slug: item.slug, description: item.description, image: item.image, isActive: item.isActive, listingCount: item.listingCount }
  })
}

export function updateAdminCategory(id: string, input: { name: string; description: string; image: string; isActive: boolean }) {
  return protectedMutation(`${getApiUrl(apiPaths.adminCategories)}/${id}`, "PATCH", input)
}

export function deleteAdminCategory(id: string) {
  return protectedMutation(`${getApiUrl(apiPaths.adminCategories)}/${id}`, "DELETE")
}

export async function createAdminCategory(input: {
  name: string
  description: string
  image: string
  isActive: boolean
}) {
  return protectedMutation(getApiUrl(apiPaths.adminCategories), "POST", input)
}
