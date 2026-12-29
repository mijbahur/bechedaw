import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, Eye, MapPin, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import Reveal from "@/components/ui/reveal"
import { WishlistToggle } from "@/components/listings/wishlist-toggle"
import type { PublicListingDetails } from "@/lib/api/listings"

const conditionLabels = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
} as const

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(price)

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date))

export function ListingDetails({
  listing,
  initiallyWishlisted,
  canWishlist,
}: {
  listing: PublicListingDetails
  initiallyWishlisted: boolean
  canWishlist: boolean
}) {
  return (
    <div className="mx-auto max-w-6xl">
      <Reveal>
        <p className="mb-4 text-[10px] font-bold uppercase tracking-wide text-primary">
          Browse listings <span className="px-1 text-muted-foreground">/</span>{" "}
          {listing.categoryName}
        </p>
      </Reveal>

      <article className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
        <Reveal className="h-full">
          <section aria-label="Listing images" className="space-y-3">
            <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-muted">
              <Image
                src={listing.images[0].url}
                alt={listing.title}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
            </div>
            {listing.images.length > 1 && (
              <div className="flex gap-2">
                {listing.images.slice(1).map((image, index) => (
                  <div
                    key={image.publicId}
                    className="relative aspect-4/3 w-20 overflow-hidden rounded-md border border-border bg-muted"
                  >
                    <Image
                      src={image.url}
                      alt={`${listing.title}, photo ${index + 2}`}
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Condition: {conditionLabels[listing.condition]}
              <span className="px-2">·</span>
              Category: {listing.categoryName}
              <span className="px-2">·</span>
              <Eye aria-hidden="true" className="mr-1 inline size-3.5" />
              {listing.views} views
            </p>
          </section>
        </Reveal>

        <Reveal delay={0.12} className="h-full">
          <section className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
            <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">
              {conditionLabels[listing.condition]}
            </span>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              {listing.title}
            </h1>
            <p className="text-xl font-bold text-brand-forest">
              BDT {formatPrice(listing.price)}
            </p>

            <p className="text-xs text-muted-foreground">
              {listing.location} · Listed {formatDate(listing.createdAt)}
            </p>
            <p className="text-sm leading-5 text-muted-foreground">
              {listing.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                nativeButton={false}
                render={
                  <Link
                    href={`/checkout?listingId=${encodeURIComponent(listing.id)}`}
                  />
                }
                className="h-9"
              >
                Buy now
              </Button>
              <WishlistToggle
                listingId={listing.id}
                initiallySaved={initiallyWishlisted}
                canSave={canWishlist}
              />
            </div>

            <div className="flex gap-3 rounded-lg bg-muted p-3">
              <BadgeCheck
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wide text-primary">
                  Verified seller
                </p>
                <p className="truncate text-sm font-semibold">
                  {listing.seller.businessName || listing.seller.name}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Star
                    aria-hidden="true"
                    className="size-3 fill-current text-brand-amber"
                  />
                  {listing.seller.ratingCount > 0
                    ? `${listing.seller.ratingAvg.toFixed(1)} · ${listing.seller.ratingCount} reviews`
                    : "No reviews yet"}
                  <span>·</span>
                  <MapPin aria-hidden="true" className="size-3" />
                  {listing.location}
                </p>
              </div>
            </div>

            <p className="text-[10px] font-semibold text-primary">
              Secure checkout · review your order before payment
            </p>
          </section>
        </Reveal>
      </article>
    </div>
  )
}
