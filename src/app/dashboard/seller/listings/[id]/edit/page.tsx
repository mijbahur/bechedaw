import Link from "next/link"
import { notFound } from "next/navigation"
import { ListingForm } from "@/components/dashboard/listing-form"
import { Button } from "@/components/ui/button"
import {
  getListingCategories,
  getSellerListingById,
} from "@/lib/api/listings"
import { requireApprovedSeller } from "@/lib/core/server"

export default async function EditSellerListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireApprovedSeller()
  const { id } = await params
  const [listing, categories] = await Promise.all([
    getSellerListingById(id),
    getListingCategories(),
  ])

  if (
    !listing ||
    listing.status === "sold" ||
    listing.status === "suspended"
  ) {
    notFound()
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <Button
          variant="link"
          nativeButton={false}
          render={<Link href="/dashboard/seller/listings" />}
          className="h-auto p-0"
        >
          Back to my listings
        </Button>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Seller workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Edit listing
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Update your listing details and save your changes.
        </p>
      </header>

      <ListingForm categories={categories} initialListing={listing} />
    </main>
  )
}
