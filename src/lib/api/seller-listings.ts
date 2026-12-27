import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, readApiJson } from "@/lib/core/server"
import type { ListingCondition } from "@/lib/api/listings"

export type SellerListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "suspended"

export type SellerListing = {
  id: string
  title: string
  image: string | null
  categoryName: string
  condition: ListingCondition
  price: number
  status: SellerListingStatus
  views: number
  createdAt: string
  isDeleted: boolean
}

export type SellerListingsPage = {
  data: SellerListing[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const statuses: SellerListingStatus[] = [
  "pending",
  "approved",
  "rejected",
  "sold",
  "suspended",
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isCondition(value: unknown): value is ListingCondition {
  return (
    value === "new" ||
    value === "like-new" ||
    value === "used" ||
    value === "refurbished"
  )
}

function isStatus(value: unknown): value is SellerListingStatus {
  return statuses.some((status) => status === value)
}

function readSellerListing(value: unknown): SellerListing {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    (value.image !== null && typeof value.image !== "string") ||
    typeof value.categoryName !== "string" ||
    !isCondition(value.condition) ||
    typeof value.price !== "number" ||
    !isStatus(value.status) ||
    typeof value.views !== "number" ||
    typeof value.createdAt !== "string" ||
    typeof value.isDeleted !== "boolean"
  ) {
    throw new Error("The seller listings response was not valid.")
  }

  return {
    id: value.id,
    title: value.title,
    image: value.image,
    categoryName: value.categoryName,
    condition: value.condition,
    price: value.price,
    status: value.status,
    views: value.views,
    createdAt: value.createdAt,
    isDeleted: value.isDeleted,
  }
}

export async function getSellerListings(filters: {
  status?: string
  page?: string
}): Promise<SellerListingsPage> {
  const url = new URL(getApiUrl(apiPaths.sellerListings))
  url.searchParams.set("limit", "12")
  if (filters.status) {
    url.searchParams.set("status", filters.status)
  }
  if (filters.page) {
    url.searchParams.set("page", filters.page)
  }

  const response = await authFetch(url.toString(), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    const message =
      isRecord(result) &&
      isRecord(result.error) &&
      typeof result.error.message === "string"
        ? result.error.message
        : "Could not load your listings."
    throw new Error(message)
  }
  if (
    !isRecord(result) ||
    !Array.isArray(result.data) ||
    !isRecord(result.pagination) ||
    typeof result.pagination.page !== "number" ||
    typeof result.pagination.limit !== "number" ||
    typeof result.pagination.total !== "number" ||
    typeof result.pagination.totalPages !== "number"
  ) {
    throw new Error("The seller listings response was not valid.")
  }

  return {
    data: result.data.map(readSellerListing),
    pagination: {
      page: result.pagination.page,
      limit: result.pagination.limit,
      total: result.pagination.total,
      totalPages: result.pagination.totalPages,
    },
  }
}
