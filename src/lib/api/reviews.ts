import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import type { OrderListingSnapshot } from "@/lib/api/orders"
import { authFetch, readApiJson } from "@/lib/core/server"

export type MyReview = {
  id: string
  orderId: string
  orderNumber: string
  listingSnapshot: OrderListingSnapshot
  rating: number
  comment: string
  createdAt: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isListingSnapshot(value: unknown): value is OrderListingSnapshot {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    (value.image === null || typeof value.image === "string") &&
    typeof value.price === "number" &&
    (value.condition === "new" ||
      value.condition === "like-new" ||
      value.condition === "used" ||
      value.condition === "refurbished")
  )
}

function readMyReview(value: unknown): MyReview {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.orderId !== "string" ||
    typeof value.orderNumber !== "string" ||
    !isListingSnapshot(value.listingSnapshot) ||
    typeof value.rating !== "number" ||
    typeof value.comment !== "string" ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error("The reviews response was not valid.")
  }
  return {
    id: value.id,
    orderId: value.orderId,
    orderNumber: value.orderNumber,
    listingSnapshot: value.listingSnapshot,
    rating: value.rating,
    comment: value.comment,
    createdAt: value.createdAt,
  }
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

export async function getMyReviews(): Promise<MyReview[]> {
  const response = await authFetch(
    getApiUrl(`${apiPaths.reviews}/my`),
    { cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load your reviews."))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The reviews response was not valid.")
  }
  return result.data.map(readMyReview)
}

export async function postBuyerReview(input: {
  orderId: string
  rating: number
  comment: string
}): Promise<void> {
  const response = await authFetch(getApiUrl(apiPaths.reviews), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
  })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not submit your review."))
  }
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    typeof result.data.id !== "string"
  ) {
    throw new Error("The review creation response was not valid.")
  }
}
