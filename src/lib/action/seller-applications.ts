"use server"

import { revalidatePath } from "next/cache"
import { requestDocumentUploadSignature, postSellerApplication } from "@/lib/api/seller-applications"
import { requireSellerApplicationAccess } from "@/lib/core/server"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export async function createSellerDocumentUploadSignature() {
  await requireSellerApplicationAccess()
  return requestDocumentUploadSignature()
}

export async function submitSellerApplication(input: unknown) {
  await requireSellerApplicationAccess()

  if (
    !isRecord(input) ||
    typeof input.businessName !== "string" ||
    typeof input.businessDescription !== "string" ||
    !isRecord(input.nidOrDocument) ||
    typeof input.nidOrDocument.url !== "string" ||
    typeof input.nidOrDocument.publicId !== "string"
  ) {
    throw new Error("Complete all fields and upload your NID or document.")
  }

  const businessName = input.businessName.trim()
  const businessDescription = input.businessDescription.trim()
  const url = input.nidOrDocument.url.trim()
  const publicId = input.nidOrDocument.publicId.trim()

  if (
    !businessName ||
    !businessDescription ||
    !url ||
    !publicId
  ) {
    throw new Error("Complete all fields and upload your NID or document.")
  }

  let documentUrl: URL
  try {
    documentUrl = new URL(url)
  } catch {
    throw new Error("The uploaded document URL is invalid.")
  }

  if (
    documentUrl.protocol !== "https:" ||
    documentUrl.hostname !== "res.cloudinary.com" ||
    !documentUrl.pathname.includes("/raw/authenticated/")
  ) {
    throw new Error("The uploaded document must be stored as a private Cloudinary file.")
  }

  await postSellerApplication({
    businessName,
    businessDescription,
    nidOrDocument: { url, publicId },
  })

  revalidatePath("/dashboard/user/become-seller")
}
