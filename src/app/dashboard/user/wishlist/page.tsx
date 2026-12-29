import Image from "next/image"
import Link from "next/link"
import { PackageOpen } from "lucide-react"
import { WishlistToggle } from "@/components/listings/wishlist-toggle"
import { formatOrderAmount } from "@/components/dashboard/order-status-badge"
import { getWishlist } from "@/lib/api/wishlist"
import { requireBuyer } from "@/lib/core/server"

export default async function UserWishlistPage() {
  await requireBuyer()
  const wishlist = await getWishlist()

  return (
    <main className="mx-auto max-w-7xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Buyer workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          My wishlist
        </h1>
        <p className="text-sm text-muted-foreground">
          Keep track of listings you may want to buy.
        </p>
      </header>

      {wishlist.length === 0 ? (
        <section className="rounded-xl border border-border bg-card px-5 py-12 text-center">
          <PackageOpen
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <h2 className="mt-3 font-semibold">Your wishlist is empty</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Save a listing to find it here later.
          </p>
          <Link
            href="/listings"
            className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
          >
            Browse listings
          </Link>
        </section>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {wishlist.map((listing) => (
            <li
              key={listing.id}
              className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
            >
              <Link
                href={`/listings/${encodeURIComponent(listing.id)}`}
                className="block"
              >
                <div className="relative aspect-4/3 bg-muted">
                  {listing.image ? (
                    <Image
                      src={listing.image}
                      alt={listing.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <PackageOpen
                      aria-hidden="true"
                      className="absolute inset-0 m-auto size-8 text-muted-foreground"
                    />
                  )}
                </div>
                <div className="space-y-1 p-4">
                  <h2 className="truncate font-semibold">{listing.title}</h2>
                  <p className="text-sm font-bold text-brand-forest">
                    BDT {formatOrderAmount(listing.price)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {listing.condition} · {listing.location}
                  </p>
                </div>
              </Link>
              <div className="px-4 pb-4">
                <WishlistToggle
                  listingId={listing.id}
                  initiallySaved
                  canSave
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
