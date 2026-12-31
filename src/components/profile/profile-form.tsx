"use client"

import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Camera, LoaderCircle, Save, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  createProfileImageUploadSignature,
  updateProfile,
} from "@/lib/action/profile"
import type { UserProfile } from "@/lib/api/profile"
import { toast } from "sonner"

type CloudinaryUploadResult = {
  secure_url?: unknown
  error?: { message?: unknown }
}

function displayName(name: string, email: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || email.slice(0, 1).toUpperCase() || "U"
  )
}

export function ProfileForm({ profile }: { profile: UserProfile }) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [profileImage, setProfileImage] = useState(profile.profileImage)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.")
      input.value = ""
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile pictures must be 5 MB or smaller.")
      input.value = ""
      return
    }

    setError("")
    setIsUploading(true)
    try {
      const signed = await createProfileImageUploadSignature()
      const uploadData = new FormData()
      uploadData.set("file", file)
      uploadData.set("api_key", signed.apiKey)
      uploadData.set("timestamp", String(signed.timestamp))
      uploadData.set("signature", signed.signature)
      uploadData.set("folder", signed.folder)
      uploadData.set("public_id", signed.publicId)
      uploadData.set("type", signed.type)

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/${signed.resourceType}/upload`,
        { method: "POST", body: uploadData },
      )
      const result = (await response.json()) as CloudinaryUploadResult
      if (!response.ok || typeof result.secure_url !== "string") {
        const message =
          typeof result.error?.message === "string"
            ? result.error.message
            : "Could not upload your profile picture. Please try again."
        throw new Error(message)
      }

      setProfileImage(result.secure_url)
      toast.success("Picture uploaded. Save your profile to apply it.")
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Could not upload your profile picture. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setIsUploading(false)
      input.value = ""
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setIsSaving(true)
    const values = new FormData(event.currentTarget)
    const input = {
      name: String(values.get("name") ?? "").trim(),
      phone: String(values.get("phone") ?? "").trim() || null,
      address: String(values.get("address") ?? "").trim() || null,
      profileImage,
      ...(profile.role === "seller"
        ? {
            businessName: String(values.get("businessName") ?? "").trim() || null,
            businessDescription:
              String(values.get("businessDescription") ?? "").trim() || null,
          }
        : {}),
    }

    try {
      await updateProfile(input)
      toast.success("Profile updated.")
      router.refresh()
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Could not save your profile. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const busy = isUploading || isSaving

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-border bg-card"
    >
      <section className="border-b border-border p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar size="lg" className="size-20 ring-4 ring-muted">
            {profileImage && <AvatarImage src={profileImage} alt="" />}
            <AvatarFallback className="text-xl font-semibold">
              {displayName(profile.name, profile.email)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">Profile picture</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a clear picture so people can recognize your account. Maximum size: 5 MB.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
                aria-label="Choose a profile picture"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <Camera aria-hidden="true" className="size-4" />
                )}
                {isUploading ? "Uploading..." : "Change picture"}
              </Button>
              {profileImage && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => setProfileImage(null)}
                >
                  <X aria-hidden="true" className="size-4" />
                  Remove
                </Button>
              )}
            </div>
          </div>
          <div className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
            <span className="block font-semibold capitalize text-foreground">
              {profile.role}
            </span>
            {profile.sellerStatus && (
              <span className="mt-1 block capitalize">
                Seller {profile.sellerStatus}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-5 p-5 sm:p-7">
        <div>
          <h2 className="text-base font-semibold">Personal information</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your email address is used to sign in and can’t be changed here.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium">
            Full name
            <Input
              name="name"
              autoComplete="name"
              defaultValue={profile.name}
              maxLength={100}
              required
              minLength={2}
              className="h-11"
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Email address
            <Input
              type="email"
              value={profile.email}
              readOnly
              className="h-11 bg-muted text-muted-foreground"
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Phone number
            <Input
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={profile.phone ?? ""}
              maxLength={30}
              placeholder="Add a phone number"
              className="h-11"
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Address
            <Input
              name="address"
              autoComplete="street-address"
              defaultValue={profile.address ?? ""}
              maxLength={300}
              placeholder="City, area, or delivery address"
              className="h-11"
            />
          </label>
        </div>

        {profile.role === "seller" && (
          <div className="space-y-5 border-t border-border pt-5">
            <div>
              <h2 className="text-base font-semibold">Seller information</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                These details help buyers learn about your shop.
              </p>
            </div>
            <label className="block space-y-2 text-sm font-medium">
              Business name
              <Input
                name="businessName"
                defaultValue={profile.businessName ?? ""}
                maxLength={100}
                placeholder="Your shop or business name"
                className="h-11"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              About your business
              <Textarea
                name="businessDescription"
                defaultValue={profile.businessDescription ?? ""}
                maxLength={1000}
                placeholder="Tell buyers a little about what you sell"
                className="min-h-28"
              />
            </label>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex justify-end border-t border-border pt-5">
          <Button type="submit" disabled={busy} className="h-11 px-5">
            {isSaving ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Save aria-hidden="true" className="size-4" />
            )}
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </section>
    </form>
  )
}
