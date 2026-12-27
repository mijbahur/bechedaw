"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition, type FormEvent } from "react"
import { Search } from "lucide-react"
import { ListingCard } from "@/components/listings/listing-card"
import { ListingResultsLoading } from "@/components/listings/listing-results-loading"
import Reveal from "@/components/ui/reveal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type {
  ListingCategory,
  ListingQuery,
  ListingSearchResult,
} from "@/lib/api/listings"

const conditions = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
]

function PreservedFilters({
  filters,
  exclude,
}: {
  filters: ListingQuery
  exclude: string[]
}) {
  return (
    <>
      {Object.entries(filters)
        .filter(([key, value]) => value && !exclude.includes(key))
        .map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
    </>
  )
}

function pageHref(filters: ListingQuery, page: number, basePath: string) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "page") {
      query.set(key, value)
    }
  }
  query.set("page", String(page))
  return `${basePath}?${query.toString()}`
}

export function ListingBrowser({
  categories,
  filters,
  results,
  heading,
  description = "Find great pre-owned items from verified sellers.",
  basePath = "/listings",
}: {
  categories: ListingCategory[]
  filters: ListingQuery
  results: ListingSearchResult
  heading: string
  description?: string
  basePath?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const pageNumbers =
    results.totalPages > 0
      ? Array.from(
          {
            length: Math.min(3, results.totalPages),
          },
          (_, index) =>
            Math.max(
              1,
              Math.min(
                results.page - 1,
                results.totalPages - 2,
              ),
            ) + index,
        )
      : []

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = new URLSearchParams()
    for (const [key, value] of new FormData(event.currentTarget).entries()) {
      if (typeof value === "string" && value.trim()) {
        query.set(key, value.trim())
      }
    }

    let path = basePath
    if (
      basePath !== "/listings" &&
      event.currentTarget.elements.namedItem("filterCategory") instanceof
        HTMLSelectElement
    ) {
      const selectedCategory = query.get("category")
      path = selectedCategory
        ? `/categories/${encodeURIComponent(selectedCategory)}`
        : "/listings"
      query.delete("category")
    }

    startTransition(() => {
      router.push(query.size ? `${path}?${query.toString()}` : path)
    })
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Reveal className="mb-5">
        <header className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-primary">
            Categories <span className="px-1 text-muted-foreground">/</span>{" "}
            {heading}
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h1>
          <p className="text-sm text-muted-foreground">{description}</p>

          <form
            action={basePath}
            method="get"
            onSubmit={handleFilterSubmit}
            className="flex gap-2 rounded-lg border border-border bg-card p-1.5"
          >
            <PreservedFilters
              filters={filters}
              exclude={["q", "page"]}
            />
            <Search
              aria-hidden="true"
              className="my-auto ml-2 size-4 shrink-0 text-muted-foreground"
            />
            <Input
              type="search"
              name="q"
              defaultValue={filters.q}
              aria-label="Search listings"
              placeholder="Search phones, furniture, and more..."
              className="h-9 border-0 shadow-none focus-visible:ring-0"
            />
            <Button type="submit" className="h-9 px-4">
              Search
            </Button>
          </form>
        </header>
      </Reveal>

      <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-bold">Filters</h2>
          <form
            action={basePath}
            method="get"
            onSubmit={handleFilterSubmit}
            className="space-y-4"
          >
            <PreservedFilters
              filters={filters}
              exclude={[
                "category",
                "minPrice",
                "maxPrice",
                "condition",
                "location",
                "page",
              ]}
            />
            <div className="space-y-1.5">
              <label htmlFor="filterCategory" className="text-xs font-semibold">
                Category
              </label>
              <select
                id="filterCategory"
                name="category"
                defaultValue={filters.category ?? ""}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold">Price in BDT</legend>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  name="minPrice"
                  min={0}
                  placeholder="Min"
                  defaultValue={filters.minPrice}
                  aria-label="Minimum price"
                  className="h-9 px-2 text-xs"
                />
                <Input
                  type="number"
                  name="maxPrice"
                  min={0}
                  placeholder="Max"
                  defaultValue={filters.maxPrice}
                  aria-label="Maximum price"
                  className="h-9 px-2 text-xs"
                />
              </div>
            </fieldset>

            <div className="space-y-1.5">
              <label htmlFor="filterCondition" className="text-xs font-semibold">
                Condition
              </label>
              <select
                id="filterCondition"
                name="condition"
                defaultValue={filters.condition ?? ""}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <option value="">All conditions</option>
                {conditions.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="filterLocation" className="text-xs font-semibold">
                Location
              </label>
              <Input
                id="filterLocation"
                name="location"
                placeholder="All locations"
                defaultValue={filters.location}
                className="h-9 px-2 text-xs"
              />
            </div>

            <Button type="submit" className="h-9 w-full">
              Apply filters
            </Button>
            <Link
              href="/listings"
              className="block text-xs font-semibold text-primary hover:underline"
            >
              Clear all
            </Link>
          </form>
        </aside>

        <section
          aria-label="Listing results"
          aria-busy={isPending}
          className="min-w-0"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {results.total} listing{results.total === 1 ? "" : "s"} in{" "}
              {heading}
              {results.totalPages > 0 &&
                ` · Page ${results.page} of ${results.totalPages}`}
            </p>
            <form
              action={basePath}
              method="get"
              onSubmit={handleFilterSubmit}
              className="flex items-center gap-2"
            >
              <PreservedFilters filters={filters} exclude={["sort", "page"]} />
              <label htmlFor="sortListings" className="sr-only">
                Sort listings
              </label>
              <select
                id="sortListings"
                name="sort"
                defaultValue={filters.sort ?? "newest"}
                className="h-9 rounded-md border border-border bg-card px-2 text-xs"
                onChange={(event) => event.currentTarget.form?.requestSubmit()}
              >
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to high</option>
                <option value="price_desc">Price: High to low</option>
                <option value="popular">Most popular</option>
              </select>
              {/* <Button type="submit" variant="outline" className="h-9 px-3">
                Apply
              </Button> */}
            </form>
          </div>

          {isPending ? (
            <ListingResultsLoading />
          ) : results.listings.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {results.listings.map((listing, index) => (
                <Reveal
                  key={listing.id}
                  delay={index * 0.06}
                  className="h-full"
                >
                  <ListingCard listing={listing} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <h2 className="font-semibold">No listings found</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Try changing your search or filters.
              </p>
            </div>
          )}

          {pageNumbers.length > 1 && (
            <nav
              aria-label="Listing pages"
              className="mt-4 flex items-center gap-2"
            >
              {pageNumbers.map((page) => (
                <Link
                  key={page}
                  href={pageHref(filters, page, basePath)}
                  aria-current={page === results.page ? "page" : undefined}
                  className={
                    page === results.page
                      ? "inline-flex size-9 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground"
                      : "inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-sm font-semibold hover:bg-muted"
                  }
                >
                  {page}
                </Link>
              ))}
              {results.page < results.totalPages && (
                <Link
                  href={pageHref(filters, results.page + 1, basePath)}
                  className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-semibold hover:bg-muted"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  )
}
