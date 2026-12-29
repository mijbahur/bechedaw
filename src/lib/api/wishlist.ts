import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import type { ListingCondition } from "@/lib/api/listings"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"

export type WishlistListing = {
  id: string
  title: string
  image: string | null
  price: number
  condition: ListingCondition
  location: string
}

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

function readWishlistListing(value: unknown): WishlistListing {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    (value.image !== null && typeof value.image !== "string") ||
    typeof value.price !== "number" ||
    !isCondition(value.condition) ||
    typeof value.location !== "string"
  ) {
    throw new Error("The wishlist response was not valid.")
  }
  return {
    id: value.id,
    title: value.title,
    image: value.image,
    price: value.price,
    condition: value.condition,
    location: value.location,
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

export async function getWishlist(): Promise<WishlistListing[]> {
  const response = await authFetch(getApiUrl(apiPaths.wishlist), {
    cache: "no-store",
  })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load your wishlist."))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The wishlist response was not valid.")
  }
  return result.data.map(readWishlistListing)
}

async function updateWishlist(listingId: string, method: "PUT" | "DELETE") {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.wishlist)}/${encodeURIComponent(listingId)}`,
    method,
  )
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    result.data.listingId !== listingId
  ) {
    throw new Error("The wishlist update response was not valid.")
  }
}

export function addToWishlist(listingId: string): Promise<void> {
  return updateWishlist(listingId, "PUT")
}

export function removeFromWishlist(listingId: string): Promise<void> {
  return updateWishlist(listingId, "DELETE")
}
