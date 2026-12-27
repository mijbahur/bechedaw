import "server-only"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"
import { apiPaths, getApiUrl } from "@/lib/config/api"

export type ListingCategory = {
  id: string
  name: string
}

export type ListingCondition = "new" | "like-new" | "used" | "refurbished"

export type ListingImageInput = {
  url: string
  publicId: string
}

export type SignedListingUpload = {
  cloudName: string
  apiKey: string
  timestamp: number
  signature: string
  folder: string
  publicId: string
  type: "upload"
  resourceType: "image"
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function readErrorMessage(value: unknown) {
  if (
    isRecord(value) &&
    isRecord(value.error) &&
    typeof value.error.message === "string"
  ) {
    return value.error.message
  }
  return "Could not load listing categories."
}

export async function getListingCategories(): Promise<ListingCategory[]> {
  const response = await authFetch(getApiUrl(apiPaths.categories), {
    method: "GET",
    cache: "no-store",
  })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The category response was not valid.")
  }

  return result.data.map((category: unknown) => {
    if (
      !isRecord(category) ||
      typeof category._id !== "string" ||
      typeof category.name !== "string" ||
      category.isActive !== true
    ) {
      throw new Error("The category response was not valid.")
    }
    return { id: category._id, name: category.name }
  })
}

function readUploadSignature(value: unknown): SignedListingUpload {
  if (
    !isRecord(value) ||
    typeof value.cloudName !== "string" ||
    typeof value.apiKey !== "string" ||
    typeof value.timestamp !== "number" ||
    typeof value.signature !== "string" ||
    typeof value.folder !== "string" ||
    typeof value.publicId !== "string" ||
    value.type !== "upload" ||
    value.resourceType !== "image"
  ) {
    throw new Error("The listing image upload signature was not valid.")
  }
  return {
    cloudName: value.cloudName,
    apiKey: value.apiKey,
    timestamp: value.timestamp,
    signature: value.signature,
    folder: value.folder,
    publicId: value.publicId,
    type: "upload",
    resourceType: "image",
  }
}

export async function requestListingUploadSignature() {
  const result: unknown = await protectedMutation(
    getApiUrl(apiPaths.uploadSignature),
    "POST",
    { kind: "listing" },
  )
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The listing image upload signature was not valid.")
  }
  return readUploadSignature(result.data)
}

export async function postListing(input: {
  title: string
  description: string
  categoryId: string
  condition: ListingCondition
  price: number
  location: string
  images: ListingImageInput[]
}) {
  return protectedMutation(getApiUrl(apiPaths.listings), "POST", input)
}
