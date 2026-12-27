"use server"

import { revalidatePath } from "next/cache"
import {
  deleteSellerListingById,
  postListing,
  updateSellerListingById,
  type ListingCondition,
  type ListingImageInput,
  type ListingMutationInput,
} from "@/lib/api/listings"
import { requireApprovedSeller } from "@/lib/core/server"
import { requestListingUploadSignature } from "@/lib/api/listings"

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

function parseListingInput(input: unknown): ListingMutationInput {
  if (
    !isRecord(input) ||
    typeof input.title !== "string" ||
    typeof input.description !== "string" ||
    typeof input.categoryId !== "string" ||
    !isCondition(input.condition) ||
    typeof input.price !== "number" ||
    typeof input.location !== "string" ||
    !Array.isArray(input.images)
  ) {
    throw new Error("Complete all listing fields and add images.")
  }

  const title = input.title.trim()
  const description = input.description.trim()
  const categoryId = input.categoryId.trim()
  const location = input.location.trim()
  if (title.length < 5 || title.length > 100) {
    throw new Error("Title must be between 5 and 100 characters.")
  }
  if (description.length < 20 || description.length > 2000) {
    throw new Error("Description must be between 20 and 2,000 characters.")
  }
  if (!categoryId || !location) {
    throw new Error("Choose a category and enter a location.")
  }
  if (
    !Number.isInteger(input.price) ||
    input.price < 1 ||
    input.price > 100_000_000
  ) {
    throw new Error("Enter a valid whole-number price.")
  }
  if (input.images.length < 1 || input.images.length > 6) {
    throw new Error("Add between 1 and 6 listing images.")
  }

  const images: ListingImageInput[] = input.images.map((image) => {
    if (
      !isRecord(image) ||
      typeof image.url !== "string" ||
      !image.url.trim() ||
      typeof image.publicId !== "string" ||
      !image.publicId.trim()
    ) {
      throw new Error("Upload each listing image before submitting.")
    }
    return { url: image.url.trim(), publicId: image.publicId.trim() }
  })
  if (new Set(images.map((image) => image.publicId)).size !== images.length) {
    throw new Error("Remove duplicate listing images.")
  }

  return {
    title,
    description,
    categoryId,
    condition: input.condition,
    price: input.price,
    location,
    images,
  }
}

function revalidateSellerListings() {
  revalidatePath("/dashboard/seller/listings")
  revalidatePath("/dashboard/seller")
}

export async function createListingImageUploadSignature() {
  await requireApprovedSeller()
  return requestListingUploadSignature()
}

export async function submitListing(input: unknown) {
  await requireApprovedSeller()
  await postListing(parseListingInput(input))
  revalidateSellerListings()
}

export async function saveSellerListing(id: string, input: unknown) {
  await requireApprovedSeller()
  const result = await updateSellerListingById(id, parseListingInput(input))
  revalidateSellerListings()
  revalidatePath(`/dashboard/seller/listings/${id}/edit`)
  return result
}

export async function removeSellerListing(id: string) {
  await requireApprovedSeller()
  await deleteSellerListingById(id)
  revalidateSellerListings()
}
