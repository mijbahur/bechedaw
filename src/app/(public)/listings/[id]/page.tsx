import { notFound } from "next/navigation"
import { ListingDetails } from "@/components/listings/listing-details"
import { getListingById } from "@/lib/api/listings"
import { getWishlist } from "@/lib/api/wishlist"
import { getSession } from "@/lib/core/server"

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [listing, session] = await Promise.all([
    getListingById(id),
    getSession(),
  ])

  if (!listing) {
    notFound()
  }

  const canWishlist =
    session?.user.role === "user" ||
    (session?.user.role === "seller" &&
      session.user.sellerStatus === "approved")
  const wishlist = canWishlist ? await getWishlist() : []

  return (
    <main className="bg-background px-4 py-8 sm:px-8 sm:py-12">
      <ListingDetails
        listing={listing}
        canWishlist={canWishlist}
        initiallyWishlisted={wishlist.some((item) => item.id === listing.id)}
      />
    </main>
  )
}
