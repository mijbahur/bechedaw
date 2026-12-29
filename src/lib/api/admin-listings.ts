import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"

export type AdminListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "suspended"

export type AdminListing = {
  id: string
  title: string
  image: string | null
  price: number
  categoryName: string
  sellerName: string
  status: AdminListingStatus
  isFeatured: boolean
  views: number
  rejectionReason: string | null
  createdAt: string
  isDeleted: boolean
}

export type AdminListingsPage = {
  data: AdminListing[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const listingStatuses: AdminListingStatus[] = [
  "pending",
  "approved",
  "rejected",
  "sold",
  "suspended",
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string"
}

function readErrorMessage(value: unknown, fallback: string): string {
  if (
    isRecord(value) &&
    isRecord(value.error) &&
    typeof value.error.message === "string"
  ) {
    return value.error.message
  }
  return fallback
}

function readAdminListing(value: unknown): AdminListing {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    !isNullableString(value.image) ||
    typeof value.price !== "number" ||
    typeof value.categoryName !== "string" ||
    typeof value.sellerName !== "string" ||
    !listingStatuses.some((status) => status === value.status) ||
    typeof value.isFeatured !== "boolean" ||
    typeof value.views !== "number" ||
    !isNullableString(value.rejectionReason) ||
    typeof value.createdAt !== "string" ||
    typeof value.isDeleted !== "boolean"
  ) {
    throw new Error("The admin listings response was not valid.")
  }
  return {
    id: value.id,
    title: value.title,
    image: value.image,
    price: value.price,
    categoryName: value.categoryName,
    sellerName: value.sellerName,
    status: value.status as AdminListingStatus,
    isFeatured: value.isFeatured,
    views: value.views,
    rejectionReason: value.rejectionReason,
    createdAt: value.createdAt,
    isDeleted: value.isDeleted,
  }
}

function assertListingMutation(result: unknown) {
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    typeof result.data.id !== "string"
  ) {
    throw new Error("The listing update response was not valid.")
  }
}

export async function getAdminListings(filters: {
  q?: string
  status?: string
  category?: string
  seller?: string
  page?: string
}): Promise<AdminListingsPage> {
  const url = new URL(getApiUrl(apiPaths.adminListings))
  url.searchParams.set("limit", "12")
  if (filters.q) url.searchParams.set("q", filters.q)
  if (filters.status) url.searchParams.set("status", filters.status)
  if (filters.category) url.searchParams.set("category", filters.category)
  if (filters.seller) url.searchParams.set("seller", filters.seller)
  if (filters.page) url.searchParams.set("page", filters.page)

  const response = await authFetch(url.toString(), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load listings."))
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
    throw new Error("The admin listings response was not valid.")
  }
  return {
    data: result.data.map(readAdminListing),
    pagination: {
      page: result.pagination.page,
      limit: result.pagination.limit,
      total: result.pagination.total,
      totalPages: result.pagination.totalPages,
    },
  }
}

export async function approveAdminListing(listingId: string): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminListings)}/${encodeURIComponent(listingId)}/approve`,
    "PATCH",
  )
  assertListingMutation(result)
}

export async function rejectAdminListing(
  listingId: string,
  reason: string,
): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminListings)}/${encodeURIComponent(listingId)}/reject`,
    "PATCH",
    { reason },
  )
  assertListingMutation(result)
}

export async function featureAdminListing(
  listingId: string,
  isFeatured: boolean,
): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminListings)}/${encodeURIComponent(listingId)}/feature`,
    "PATCH",
    { isFeatured },
  )
  assertListingMutation(result)
}

export async function deleteAdminListing(listingId: string): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminListings)}/${encodeURIComponent(listingId)}`,
    "DELETE",
  )
  assertListingMutation(result)
}
