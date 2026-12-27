"use server"

import { revalidatePath } from "next/cache"
import {
  postListing,
  type ListingCondition,
  type ListingImageInput,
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

export async function createListingImageUploadSignature() {
  await requireApprovedSeller()
  return requestListingUploadSignature()
}

export async function submitListing(input: unknown) {
  await requireApprovedSeller()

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

  const images: ListingImageInput[] = input.images.map((image) => {
    if (
      !isRecord(image) ||
      typeof image.url !== "string" ||
      typeof image.publicId !== "string"
    ) {
      throw new Error("Upload each listing image before submitting.")
    }
    return { url: image.url, publicId: image.publicId }
  })

  await postListing({
    title: input.title,
    description: input.description,
    categoryId: input.categoryId,
    condition: input.condition,
    price: input.price,
    location: input.location,
    images,
  })

  revalidatePath("/dashboard/seller/listings")
  revalidatePath("/dashboard/seller")
}
