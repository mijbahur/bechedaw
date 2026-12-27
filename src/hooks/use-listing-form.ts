"use client"

import {
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  createListingImageUploadSignature,
  saveSellerListing,
  submitListing,
} from "@/lib/action/listings"
import type {
  ListingImageInput,
  SellerListingDetails,
} from "@/lib/api/listings"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

async function uploadImage(file: File): Promise<ListingImageInput> {
  const signature = await createListingImageUploadSignature()
  const body = new FormData()
  body.set("file", file)
  body.set("api_key", signature.apiKey)
  body.set("timestamp", String(signature.timestamp))
  body.set("signature", signature.signature)
  body.set("folder", signature.folder)
  body.set("public_id", signature.publicId)
  body.set("type", signature.type)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${signature.cloudName}/${signature.resourceType}/upload`,
    { method: "POST", body },
  )

  let result: unknown
  try {
    result = await response.json()
  } catch {
    throw new Error("The image service returned an invalid response.")
  }

  if (
    !response.ok ||
    !isRecord(result) ||
    typeof result.secure_url !== "string" ||
    typeof result.public_id !== "string"
  ) {
    const message =
      isRecord(result) &&
      isRecord(result.error) &&
      typeof result.error.message === "string"
        ? result.error.message
        : "Could not upload an image. Please try again."
    throw new Error(message)
  }

  return { url: result.secure_url, publicId: result.public_id }
}

export function useListingForm(initialListing?: SellerListingDetails) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [images, setImages] = useState<File[]>([])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isPending, startTransition] = useTransition()

  function reportError(message: string) {
    setError(message)
    toast.error(message)
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    setImages(Array.from(event.currentTarget.files ?? []))
    setError("")
    setSuccess("")
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")

    const formData = new FormData(event.currentTarget)
    const title = String(formData.get("title") ?? "").trim()
    const description = String(formData.get("description") ?? "").trim()
    const categoryId = String(formData.get("categoryId") ?? "")
    const condition = String(formData.get("condition") ?? "")
    const price = Number(formData.get("price"))
    const location = String(formData.get("location") ?? "").trim()

    if (title.length < 5 || title.length > 100) {
      reportError("Title must be between 5 and 100 characters.")
      return
    }
    if (description.length < 20 || description.length > 2000) {
      reportError("Description must be between 20 and 2,000 characters.")
      return
    }
    if (!categoryId || !condition) {
      reportError("Choose a category and condition.")
      return
    }
    if (!Number.isInteger(price) || price < 1 || price > 100_000_000) {
      reportError("Price must be a whole amount from BDT 1 to BDT 100,000,000.")
      return
    }
    if (!location) {
      reportError("Enter a location.")
      return
    }
    if (
      (images.length === 0 && !initialListing) ||
      images.length > 6
    ) {
      reportError("Choose between 1 and 6 listing images.")
      return
    }
    if (images.some((image) => !image.type.startsWith("image/"))) {
      reportError("Choose valid image files.")
      return
    }

    startTransition(async () => {
      try {
        const listingImages =
          images.length > 0
            ? await Promise.all(images.map(uploadImage))
            : initialListing?.images ?? []
        const listingInput = {
          title,
          description,
          categoryId,
          condition,
          price,
          location,
          images: listingImages,
        }
        if (initialListing) {
          const updatedListing = await saveSellerListing(
            initialListing.id,
            listingInput,
          )
          toast.success(
            updatedListing.status === "pending"
              ? "Listing saved and submitted for review."
              : "Listing updated successfully.",
          )
          router.replace("/dashboard/seller/listings")
          return
        }
        await submitListing(listingInput)
        formRef.current?.reset()
        setImages([])
        setSuccess("Your listing was submitted for review.")
        toast.success("Listing created successfully and sent for review.")
      } catch (submissionError) {
        reportError(
          submissionError instanceof Error
            ? submissionError.message
            : "Could not submit your listing. Please try again.",
        )
      }
    })
  }

  return {
    formRef,
    images,
    error,
    success,
    isPending,
    handleImageChange,
    handleSubmit,
  }
}
