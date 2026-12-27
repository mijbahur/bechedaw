"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useListingForm } from "@/hooks/use-listing-form"
import type {
  ListingCategory,
  ListingCondition,
  SellerListingDetails,
} from "@/lib/api/listings"

const conditions: { value: ListingCondition; label: string }[] = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
]

export function ListingForm({
  categories,
  initialListing,
}: {
  categories: ListingCategory[]
  initialListing?: SellerListingDetails
}) {
  const {
    formRef,
    images,
    error,
    success,
    isPending,
    handleImageChange,
    handleSubmit,
  } = useListingForm(initialListing)

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-7"
    >
      <div>
        <h2 className="text-lg font-semibold">
          {initialListing ? "Edit listing details" : "Listing details"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {initialListing
            ? "Update the details of your listing. Important changes may need review."
            : "Add accurate details and clear images. New listings are reviewed before they appear in the marketplace."}
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="listingTitle" className="text-sm font-medium">
          Title
        </label>
        <Input
          id="listingTitle"
          name="title"
          required
          minLength={5}
          maxLength={100}
          defaultValue={initialListing?.title}
          className="h-11"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="listingDescription" className="text-sm font-medium">
          Description
        </label>
        <Textarea
          id="listingDescription"
          name="description"
          required
          minLength={20}
          maxLength={2000}
          rows={5}
          defaultValue={initialListing?.description}
          className="min-h-32 resize-y"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="listingCategory" className="text-sm font-medium">
            Category
          </label>
          <select
            id="listingCategory"
            name="categoryId"
            required
            defaultValue={initialListing?.categoryId ?? ""}
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="listingCondition" className="text-sm font-medium">
            Condition
          </label>
          <select
            id="listingCondition"
            name="condition"
            required
            defaultValue={initialListing?.condition ?? ""}
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="" disabled>
              Select condition
            </option>
            {conditions.map((condition) => (
              <option key={condition.value} value={condition.value}>
                {condition.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="listingPrice" className="text-sm font-medium">
            Price (BDT)
          </label>
          <Input
            id="listingPrice"
            name="price"
            type="number"
            required
            min={1}
            max={100_000_000}
            step={1}
            inputMode="numeric"
            defaultValue={initialListing?.price}
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="listingLocation" className="text-sm font-medium">
            Location
          </label>
          <Input
            id="listingLocation"
            name="location"
            required
            placeholder="e.g. Dhaka"
            defaultValue={initialListing?.location}
            className="h-11"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="listingImages" className="text-sm font-medium">
          Images
        </label>
        <Input
          id="listingImages"
          name="images"
          type="file"
          accept="image/*"
          multiple
          required={!initialListing}
          onChange={handleImageChange}
          className="h-auto cursor-pointer p-2 file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium"
        />
        <p className="text-xs text-muted-foreground">
          {initialListing
            ? "Keep the current images, or select 1 to 6 new images to replace them."
            : "Select 1 to 6 image files. They are uploaded securely before submission."}
        </p>
        {initialListing && images.length === 0 && (
          <div className="flex flex-wrap gap-3">
            {initialListing.images.map((image) => (
              <div
                key={image.publicId}
                className="relative size-16 overflow-hidden rounded-md bg-muted"
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
        {images.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {images.length} image{images.length === 1 ? "" : "s"} selected
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {success && (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted p-3 text-sm text-foreground"
        >
          {success}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="h-10 px-5">
        {isPending
          ? initialListing
            ? "Uploading and saving..."
            : "Uploading and submitting..."
          : initialListing
            ? "Save changes"
            : "Submit for review"}
      </Button>
    </form>
  )
}
