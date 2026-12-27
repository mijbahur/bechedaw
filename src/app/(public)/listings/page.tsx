import { ListingBrowser } from "@/components/listings/listing-browser"
import {
  getListingCategories,
  getListings,
  parseListingQuery,
} from "@/lib/api/listings"

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const filters = parseListingQuery(params)
  const [categories, results] = await Promise.all([
    getListingCategories(),
    getListings(filters),
  ])
  const heading =
    categories.find((category) => category.slug === filters.category)?.name ??
    "Browse listings"

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 sm:py-10">
      <ListingBrowser
        categories={categories}
        filters={filters}
        results={results}
        heading={heading}
        description="Find great pre-owned items from verified sellers."
      />
    </main>
  )
}
