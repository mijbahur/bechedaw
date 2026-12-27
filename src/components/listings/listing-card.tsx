import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { ListingCardData } from "@/lib/api/listings"

const conditionLabels = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
} as const

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(price)

export function ListingCard({ listing }: { listing: ListingCardData }) {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card">
      <Link
        href={`/listings/${listing.id}`}
        aria-label={`View ${listing.title}`}
        className="block"
      >
        <div className="relative aspect-4/2 bg-muted">
          <Image
            src={listing.image}
            alt={listing.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
          />
        </div>
        <div className="space-y-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[10px] font-bold uppercase tracking-wide text-primary">
              {listing.categoryName}
            </p>
            <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[10px] font-semibold text-foreground">
              {conditionLabels[listing.condition]}
            </span>
          </div>
          <h2 className="truncate text-sm font-bold">{listing.title}</h2>
          <p className="line-clamp-2 min-h-8 text-xs text-muted-foreground">
            {listing.description}
          </p>
          <p className="font-bold text-brand-forest">
            BDT {formatPrice(listing.price)}
          </p>
          <div className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
            <span className="truncate">{listing.location}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
              View details <ArrowRight aria-hidden="true" className="size-3" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}
