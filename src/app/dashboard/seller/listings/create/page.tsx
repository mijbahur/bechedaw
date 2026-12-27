import { ListingForm } from "@/components/dashboard/listing-form"
import { getListingCategories } from "@/lib/api/listings"
import { requireApprovedSeller } from "@/lib/core/server"

export default async function CreateListingPage() {
  await requireApprovedSeller()
  const categories = await getListingCategories()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Seller workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Create a listing
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Share the details of an item you want to sell.
        </p>
      </header>

      <ListingForm categories={categories} />
    </div>
  )
}
