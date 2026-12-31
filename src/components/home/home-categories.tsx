import Link from "next/link"
import { ArrowUpRight, Tags } from "lucide-react"
import { HomeSectionHeading } from "@/components/home/home-section-heading"
import type { ListingCategory } from "@/lib/api/listings"

export function HomeCategories({
  categories,
}: {
  categories: ListingCategory[]
}) {
  const visibleCategories = categories.slice(0, 6)

  return (
    <section aria-labelledby="home-categories-title" className="space-y-5">
      <HomeSectionHeading
        id="home-categories-title"
        eyebrow="Explore"
        title="Shop by category"
        description="Browse the things your community is giving a second life."
        action={
          <Link
            href="/listings"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all listings
          </Link>
        }
      />

      {visibleCategories.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-border bg-card px-6 py-10 text-center">
          <Tags
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <p className="mt-3 text-sm text-muted-foreground">
            Categories will appear here soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {visibleCategories.map((category, index) => (
            <Link
              key={category.id}
              href={`/categories/${encodeURIComponent(category.slug)}`}
              className="group relative flex min-h-32 flex-col justify-between overflow-hidden rounded-[14px] border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                aria-hidden="true"
                className="absolute right-3 top-2 text-4xl font-bold leading-none text-primary/5 transition-colors group-hover:text-primary/10"
              >
                0{index + 1}
              </span>
              <span className="relative flex size-9 items-center justify-center rounded-lg bg-muted text-sm font-bold text-brand-forest transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                {category.name.charAt(0).toUpperCase()}
              </span>
              <div className="relative mt-4">
                <p className="line-clamp-2 text-sm font-bold text-foreground">
                  {category.name}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Browse
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
