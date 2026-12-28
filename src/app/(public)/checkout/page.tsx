import { notFound } from "next/navigation"
import { CheckoutStart } from "@/components/checkout/checkout-start"
import { getListingById } from "@/lib/api/listings"
import { requireBuyer } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function CheckoutStartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const listingId = firstValue(params.listingId)
  if (!listingId) {
    notFound()
  }

  const returnTo = `/checkout?listingId=${encodeURIComponent(listingId)}`
  await requireBuyer(`/login?returnTo=${encodeURIComponent(returnTo)}`)

  const listing = await getListingById(listingId)
  if (!listing) {
    notFound()
  }

  return (
    <main className="bg-background px-4 py-8 sm:px-6 sm:py-12">
      <CheckoutStart listing={listing} />
    </main>
  )
}
