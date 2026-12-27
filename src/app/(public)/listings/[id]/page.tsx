import { notFound } from "next/navigation"
import { ListingDetails } from "@/components/listings/listing-details"
import { getListingById } from "@/lib/api/listings"

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const listing = await getListingById(id)

  if (!listing) {
    notFound()
  }

  return (
    <main className="bg-background px-4 py-8 sm:px-8 sm:py-12">
      <ListingDetails listing={listing} />
    </main>
  )
}
