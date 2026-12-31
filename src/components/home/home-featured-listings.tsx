import Link from "next/link"
import { Sparkles } from "lucide-react"
import { HomeSectionHeading } from "@/components/home/home-section-heading"
import { ListingCard } from "@/components/listings/listing-card"
import Reveal from "@/components/ui/reveal"
import type { ListingCardData } from "@/lib/api/listings"

export function HomeFeaturedListings({
  listings,
}: {
  listings: ListingCardData[]
}) {
  const visibleListings = listings.slice(0, 8)

  return (
    <section aria-labelledby="home-featured-title" className="space-y-5">
      <HomeSectionHeading
        id="home-featured-title"
        eyebrow="Handpicked"
        title="Featured listings"
        description="Fresh finds from verified sellers in your community."
        action={
          <Link
            href="/listings"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Browse all listings
          </Link>
        }
      />

      {visibleListings.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-border bg-card px-6 py-10 text-center">
          <Sparkles
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <p className="mt-3 text-sm text-muted-foreground">
            Featured listings will appear here soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleListings.map((listing, index) => (
            <Reveal
              key={listing.id}
              delay={Math.min(index * 0.05, 0.25)}
              className="h-full"
            >
              <div className="h-full transition-transform duration-200 hover:-translate-y-1 [&_article]:h-full">
                <ListingCard listing={listing} />
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  )
}
