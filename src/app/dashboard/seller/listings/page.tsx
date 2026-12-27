import { SellerListingsTable } from "@/components/dashboard/seller-listings-table"
import { getSellerListings } from "@/lib/api/seller-listings"
import { requireApprovedSeller } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function SellerListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireApprovedSeller()
  const params = await searchParams
  const status = firstValue(params.status)
  const page = firstValue(params.page)
  const listings = await getSellerListings({ status, page })

  return (
    <main className="mx-auto max-w-7xl">
      <SellerListingsTable
        listings={listings}
        pagination={listings.pagination}
        status={status}
      />
    </main>
  )
}
