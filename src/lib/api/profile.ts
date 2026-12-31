import "server-only"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"
import { apiPaths, getApiUrl } from "@/lib/config/api"

export type ProfileRole = "admin" | "user" | "seller"
export type ProfileSellerStatus = "pending" | "approved" | "rejected" | "suspended"

export type UserProfile = {
  id: string
  name: string
  email: string
  profileImage: string | null
  phone: string | null
  address: string | null
  role: ProfileRole
  sellerStatus: ProfileSellerStatus | null
  businessName: string | null
  businessDescription: string | null
}

export type ProfileUpdate = {
  name: string
  phone: string | null
  address: string | null
  profileImage: string | null
  businessName?: string | null
  businessDescription?: string | null
}

export type SignedProfileUpload = {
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

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string"
}

function readProfile(value: unknown): UserProfile {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.email !== "string" ||
    !isNullableString(value.profileImage) ||
    !isNullableString(value.phone) ||
    !isNullableString(value.address) ||
    (value.role !== "admin" && value.role !== "user" && value.role !== "seller") ||
    (value.sellerStatus !== null &&
      value.sellerStatus !== "pending" &&
      value.sellerStatus !== "approved" &&
      value.sellerStatus !== "rejected" &&
      value.sellerStatus !== "suspended") ||
    !isNullableString(value.businessName) ||
    !isNullableString(value.businessDescription)
  ) {
    throw new Error("The profile response was not valid.")
  }
  return {
    id: value.id,
    name: value.name,
    email: value.email,
    profileImage: value.profileImage,
    phone: value.phone,
    address: value.address,
    role: value.role,
    sellerStatus: value.sellerStatus,
    businessName: value.businessName,
    businessDescription: value.businessDescription,
  }
}

function readUploadSignature(value: unknown): SignedProfileUpload {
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
    throw new Error("The profile image upload response was not valid.")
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

export async function getMyProfile(): Promise<UserProfile> {
  const response = await authFetch(getApiUrl(apiPaths.me), {
    method: "GET",
    cache: "no-store",
  })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error("Could not load your profile.")
  }
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The profile response was not valid.")
  }
  return readProfile(result.data)
}

export async function saveMyProfile(input: ProfileUpdate): Promise<UserProfile> {
  const result: unknown = await protectedMutation(
    getApiUrl(apiPaths.me),
    "PATCH",
    input,
  )
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The profile update response was not valid.")
  }
  return readProfile(result.data)
}

export async function requestProfileUploadSignature(): Promise<SignedProfileUpload> {
  const result: unknown = await protectedMutation(
    getApiUrl(apiPaths.uploadSignature),
    "POST",
    { kind: "profile" },
  )
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The profile image upload response was not valid.")
  }
  return readUploadSignature(result.data)
}
