import "server-only"
import { authFetch, protectedMutation } from "@/lib/core/server"
import { apiPaths, getApiUrl } from "@/lib/config/api"

export type SellerApplicationStatus = "pending" | "approved" | "rejected"

export type SellerApplication = {
  businessName: string
  businessDescription: string
  status: SellerApplicationStatus
  rejectionReason?: string
}

export type SignedDocumentUpload = {
  cloudName: string
  apiKey: string
  timestamp: number
  signature: string
  folder: string
  publicId: string
  type: "authenticated"
  resourceType: "raw"
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function readApplication(value: unknown): SellerApplication | null {
  if (value === null) {
    return null
  }

  if (
    !isRecord(value) ||
    typeof value.businessName !== "string" ||
    typeof value.businessDescription !== "string" ||
    (value.status !== "pending" &&
      value.status !== "approved" &&
      value.status !== "rejected")
  ) {
    throw new Error("The seller application response was not valid.")
  }

  return {
    businessName: value.businessName,
    businessDescription: value.businessDescription,
    status: value.status,
    ...(typeof value.rejectionReason === "string"
      ? { rejectionReason: value.rejectionReason }
      : {}),
  }
}

function readUploadSignature(value: unknown): SignedDocumentUpload {
  if (
    !isRecord(value) ||
    typeof value.cloudName !== "string" ||
    !/^[a-z0-9-]+$/i.test(value.cloudName) ||
    typeof value.apiKey !== "string" ||
    typeof value.timestamp !== "number" ||
    typeof value.signature !== "string" ||
    typeof value.folder !== "string" ||
    typeof value.publicId !== "string" ||
    value.type !== "authenticated" ||
    value.resourceType !== "raw"
  ) {
    throw new Error("The document upload signature response was not valid.")
  }

  return {
    cloudName: value.cloudName,
    apiKey: value.apiKey,
    timestamp: value.timestamp,
    signature: value.signature,
    folder: value.folder,
    publicId: value.publicId,
    type: "authenticated",
    resourceType: "raw",
  }
}

async function getErrorMessage(response: Response) {
  const result: unknown = await response.json()
  if (isRecord(result) && isRecord(result.error) && typeof result.error.message === "string") {
    return result.error.message
  }
  return "Could not load your seller application."
}

export async function getMySellerApplication() {
  const response = await authFetch(getApiUrl(apiPaths.mySellerApplication), {
    method: "GET",
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  const result: unknown = await response.json()
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The seller application response was not valid.")
  }

  return readApplication(result.data)
}

export async function requestDocumentUploadSignature() {
  const result: unknown = await protectedMutation(
    getApiUrl(apiPaths.uploadSignature),
    "POST",
    { kind: "document" },
  )

  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The document upload signature response was not valid.")
  }

  return readUploadSignature(result.data)
}

export async function postSellerApplication(input: {
  businessName: string
  businessDescription: string
  nidOrDocument: { url: string; publicId: string }
}) {
  return protectedMutation(
    getApiUrl(apiPaths.sellerApplications),
    "POST",
    input,
  )
}
