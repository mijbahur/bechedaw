"use client"

import { useRouter } from "next/navigation"
import { useRef, useState, useTransition, type FormEvent } from "react"
import {
  createSellerDocumentUploadSignature,
  submitSellerApplication,
} from "@/lib/action/seller-applications"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

type CloudinaryUploadResponse = {
  secure_url?: string
  public_id?: string
  error?: { message?: string }
}

export function SellerApplicationForm() {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()

  function reportError(message: string) {
    setError(message)
    toast.error(message)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    const formData = new FormData(event.currentTarget)
    const businessName = String(formData.get("businessName") ?? "").trim()
    const businessDescription = String(
      formData.get("businessDescription") ?? "",
    ).trim()
    const document = formData.get("document")

    if (!(document instanceof File) || document.size === 0) {
      reportError("Choose your NID or a supporting document.")
      return
    }

    if (!["application/pdf", "image/jpeg", "image/png"].includes(document.type)) {
      reportError("Upload a PDF, JPG, or PNG document.")
      return
    }

    if (!businessName || !businessDescription) {
      reportError("Enter your business name and description.")
      return
    }

    startTransition(async () => {
      try {
        const signedUpload = await createSellerDocumentUploadSignature()
        const uploadData = new FormData()
        uploadData.set("file", document)
        uploadData.set("api_key", signedUpload.apiKey)
        uploadData.set("timestamp", String(signedUpload.timestamp))
        uploadData.set("signature", signedUpload.signature)
        uploadData.set("folder", signedUpload.folder)
        uploadData.set("public_id", signedUpload.publicId)
        uploadData.set("type", signedUpload.type)

        const uploadResponse = await fetch(
          `https://api.cloudinary.com/v1_1/${signedUpload.cloudName}/${signedUpload.resourceType}/upload`,
          { method: "POST", body: uploadData },
        )
        const uploadResult =
          (await uploadResponse.json()) as CloudinaryUploadResponse

        if (
          !uploadResponse.ok ||
          typeof uploadResult.secure_url !== "string" ||
          typeof uploadResult.public_id !== "string"
        ) {
          throw new Error(
            uploadResult.error?.message ??
              "Could not upload your document. Please try again.",
          )
        }

        await submitSellerApplication({
          businessName,
          businessDescription,
          nidOrDocument: {
            url: uploadResult.secure_url,
            publicId: uploadResult.public_id,
          },
        })

        formRef.current?.reset()
        toast.success("Seller application submitted successfully.")
        router.refresh()
      } catch (submissionError) {
        reportError(
          submissionError instanceof Error
            ? submissionError.message
            : "Could not submit your application. Please try again.",
        )
      }
    })
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-7"
    >
      <div>
        <h2 className="text-lg font-semibold">Seller application</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Share your business details and upload an identity document for review.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="businessName" className="text-sm font-medium">
          Business name
        </label>
        <input
          id="businessName"
          name="businessName"
          required
          maxLength={100}
          autoComplete="organization"
          className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="businessDescription" className="text-sm font-medium">
          What will you sell?
        </label>
        <textarea
          id="businessDescription"
          name="businessDescription"
          required
          rows={4}
          maxLength={1000}
          className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="sellerDocument" className="text-sm font-medium">
          NID or supporting document
        </label>
        <input
          id="sellerDocument"
          name="document"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          required
          className="block w-full rounded-lg border border-border bg-background p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium"
        />
        <p className="text-xs text-muted-foreground">
          PDF, JPG, or PNG. This document is uploaded as private.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="h-10 px-5">
        {isPending ? "Submitting application..." : "Submit application"}
      </Button>
    </form>
  )
}
