import { notFound } from "next/navigation"
import { ListingBrowser } from "@/components/listings/listing-browser"
import {
  getListingCategories,
  getListings,
  parseListingQuery,
} from "@/lib/api/listings"

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const filters = { ...parseListingQuery(query), category: slug }
  const [categories, results] = await Promise.all([
    getListingCategories(),
    getListings(filters),
  ])
  const category = categories.find((item) => item.slug === slug)

  if (!category) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 sm:py-10">
      <ListingBrowser
        categories={categories}
        filters={filters}
        results={results}
        heading={category.name}
        description={category.description}
        basePath={`/categories/${encodeURIComponent(category.slug)}`}
      />
    </main>
  )
}
