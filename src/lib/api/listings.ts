import "server-only"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"
import { apiPaths, getApiUrl } from "@/lib/config/api"

export type ListingCategory = {
  id: string
  name: string
  slug: string
  description: string
}

export type ListingCondition = "new" | "like-new" | "used" | "refurbished"
export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "suspended"

export type ListingMutationInput = {
  title: string
  description: string
  categoryId: string
  condition: ListingCondition
  price: number
  location: string
  images: ListingImageInput[]
}

export type ListingQuery = Partial<
  Record<
    | "q"
    | "category"
    | "minPrice"
    | "maxPrice"
    | "condition"
    | "location"
    | "sort"
    | "page",
    string
  >
>

export function parseListingQuery(
  params: Record<string, string | string[] | undefined>,
): ListingQuery {
  const firstValue = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value

  return {
    q: firstValue(params.q),
    category: firstValue(params.category),
    minPrice: firstValue(params.minPrice),
    maxPrice: firstValue(params.maxPrice),
    condition: firstValue(params.condition),
    location: firstValue(params.location),
    sort: firstValue(params.sort),
    page: firstValue(params.page),
  }
}

export type ListingCardData = {
  id: string
  title: string
  description: string
  image: string
  price: number
  categoryName: string
  condition: ListingCondition
  location: string
}

export type ListingSearchResult = {
  listings: ListingCardData[]
  page: number
  total: number
  totalPages: number
}

export type ListingImageInput = {
  url: string
  publicId: string
}

export type SellerListingDetails = ListingMutationInput & {
  id: string
  status: ListingStatus
}

export type PublicListingDetails = {
  id: string
  title: string
  description: string
  images: ListingImageInput[]
  price: number
  categoryName: string
  condition: ListingCondition
  location: string
  views: number
  createdAt: string
  seller: {
    name: string
    businessName?: string
    ratingAvg: number
    ratingCount: number
  }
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

function isListingStatus(value: unknown): value is ListingStatus {
  return (
    value === "pending" ||
    value === "approved" ||
    value === "rejected" ||
    value === "sold" ||
    value === "suspended"
  )
}

function readErrorMessage(
  value: unknown,
  fallback = "Could not load listing categories.",
) {
  if (
    isRecord(value) &&
    isRecord(value.error) &&
    typeof value.error.message === "string"
  ) {
    return value.error.message
  }
  return fallback
}

export async function getListingCategories(): Promise<ListingCategory[]> {
  const response = await fetch(getApiUrl(apiPaths.categories), {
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
      typeof category.slug !== "string" ||
      typeof category.description !== "string" ||
      category.isActive !== true
    ) {
      throw new Error("The category response was not valid.")
    }
    return {
      id: category._id,
      name: category.name,
      slug: category.slug,
      description: category.description,
    }
  })
}

function readListingCard(value: unknown): ListingCardData {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.description !== "string" ||
    typeof value.image !== "string" ||
    typeof value.price !== "number" ||
    typeof value.categoryName !== "string" ||
    !isListingCondition(value.condition) ||
    typeof value.location !== "string"
  ) {
    throw new Error("The listings response was not valid.")
  }
  return {
    id: value.id,
    title: value.title,
    description: value.description,
    image: value.image,
    price: value.price,
    categoryName: value.categoryName,
    condition: value.condition,
    location: value.location,
  }
}

export async function getFeaturedListings(): Promise<ListingCardData[]> {
  const response = await fetch(getApiUrl(`${apiPaths.listings}/featured`), {
    method: "GET",
    cache: "no-store",
  })
  if (response.status === 404) {
    const fallback = await getListings({ sort: "newest", page: "1" })
    return fallback.listings.slice(0, 8)
  }
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load featured listings."))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The featured listings response was not valid.")
  }

  return result.data.map(readListingCard)
}

export async function getListings(
  filters: ListingQuery,
): Promise<ListingSearchResult> {
  const url = new URL(getApiUrl(apiPaths.listings))
  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      url.searchParams.set(key, value)
    }
  }

  const response = await fetch(url, { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load listings."))
  }
  if (
    !isRecord(result) ||
    !Array.isArray(result.data) ||
    !isRecord(result.pagination) ||
    typeof result.pagination.page !== "number" ||
    typeof result.pagination.total !== "number" ||
    typeof result.pagination.totalPages !== "number"
  ) {
    throw new Error("The listings response was not valid.")
  }

  return {
    listings: result.data.map(readListingCard),
    page: result.pagination.page,
    total: result.pagination.total,
    totalPages: result.pagination.totalPages,
  }
}

function isListingCondition(value: unknown): value is ListingCondition {
  return (
    value === "new" ||
    value === "like-new" ||
    value === "used" ||
    value === "refurbished"
  )
}

function readListingDetails(value: unknown): PublicListingDetails {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.description !== "string" ||
    !Array.isArray(value.images) ||
    typeof value.price !== "number" ||
    typeof value.categoryName !== "string" ||
    !isListingCondition(value.condition) ||
    typeof value.location !== "string" ||
    typeof value.views !== "number" ||
    typeof value.createdAt !== "string" ||
    !isRecord(value.seller) ||
    typeof value.seller.name !== "string" ||
    typeof value.seller.ratingAvg !== "number" ||
    typeof value.seller.ratingCount !== "number" ||
    (value.seller.businessName != null &&
      typeof value.seller.businessName !== "string")
  ) {
    throw new Error("The listing response was not valid.")
  }

  const images = value.images.map((image: unknown) => {
    if (
      !isRecord(image) ||
      typeof image.url !== "string" ||
      typeof image.publicId !== "string"
    ) {
      throw new Error("The listing image response was not valid.")
    }
    return { url: image.url, publicId: image.publicId }
  })

  if (images.length < 1 || images.length > 6) {
    throw new Error("The listing image response was not valid.")
  }

  return {
    id: value.id,
    title: value.title,
    description: value.description,
    images,
    price: value.price,
    categoryName: value.categoryName,
    condition: value.condition,
    location: value.location,
    views: value.views,
    createdAt: value.createdAt,
    seller: {
      name: value.seller.name,
      ...(typeof value.seller.businessName === "string"
        ? { businessName: value.seller.businessName }
        : {}),
      ratingAvg: value.seller.ratingAvg,
      ratingCount: value.seller.ratingCount,
    },
  }
}

export async function getListingById(
  id: string,
): Promise<PublicListingDetails | null> {
  const response = await fetch(
    getApiUrl(`${apiPaths.listings}/${encodeURIComponent(id)}`),
    { cache: "no-store" },
  )
  if (response.status === 404) {
    return null
  }

  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(
      readErrorMessage(result, "Could not load this listing."),
    )
  }
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The listing response was not valid.")
  }

  return readListingDetails(result.data)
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

function readSellerListingDetails(value: unknown): SellerListingDetails {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.description !== "string" ||
    typeof value.categoryId !== "string" ||
    !isListingCondition(value.condition) ||
    typeof value.price !== "number" ||
    typeof value.location !== "string" ||
    !isListingStatus(value.status) ||
    !Array.isArray(value.images)
  ) {
    throw new Error("The seller listing response was not valid.")
  }

  const images = value.images.map((image: unknown) => {
    if (
      !isRecord(image) ||
      typeof image.url !== "string" ||
      typeof image.publicId !== "string"
    ) {
      throw new Error("The seller listing response was not valid.")
    }
    return { url: image.url, publicId: image.publicId }
  })

  return {
    id: value.id,
    title: value.title,
    description: value.description,
    categoryId: value.categoryId,
    condition: value.condition,
    price: value.price,
    location: value.location,
    status: value.status,
    images,
  }
}

export async function getSellerListingById(
  id: string,
): Promise<SellerListingDetails | null> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.sellerListings)}/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load your listing."))
  }
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The seller listing response was not valid.")
  }
  return readSellerListingDetails(result.data)
}

export async function updateSellerListingById(
  id: string,
  input: ListingMutationInput,
): Promise<{ id: string; status: ListingStatus }> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.sellerListings)}/${encodeURIComponent(id)}`,
    "PATCH",
    input,
  )
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    typeof result.data.id !== "string" ||
    !isListingStatus(result.data.status)
  ) {
    throw new Error("The listing update response was not valid.")
  }
  return { id: result.data.id, status: result.data.status }
}

export async function deleteSellerListingById(id: string) {
  return protectedMutation(
    `${getApiUrl(apiPaths.sellerListings)}/${encodeURIComponent(id)}`,
    "DELETE",
  )
}
