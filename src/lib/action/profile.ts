"use server"

import { revalidatePath } from "next/cache"
import {
  requestProfileUploadSignature,
  saveMyProfile,
  type ProfileUpdate,
} from "@/lib/api/profile"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export async function createProfileImageUploadSignature() {
  return requestProfileUploadSignature()
}

export async function updateProfile(input: unknown) {
  if (
    !isRecord(input) ||
    typeof input.name !== "string" ||
    typeof input.phone !== "string" && input.phone !== null ||
    typeof input.address !== "string" && input.address !== null ||
    typeof input.profileImage !== "string" && input.profileImage !== null
  ) {
    throw new Error("Complete your profile details and try again.")
  }

  const profile: ProfileUpdate = {
    name: input.name.trim(),
    phone: input.phone,
    address: input.address,
    profileImage: input.profileImage,
  }
  if (typeof input.businessName === "string" || input.businessName === null) {
    profile.businessName = input.businessName
  }
  if (
    typeof input.businessDescription === "string" ||
    input.businessDescription === null
  ) {
    profile.businessDescription = input.businessDescription
  }

  const updated = await saveMyProfile(profile)
  revalidatePath("/profile")
  revalidatePath("/")
  return updated
}
