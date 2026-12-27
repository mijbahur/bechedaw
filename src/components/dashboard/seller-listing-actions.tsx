"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { removeSellerListing } from "@/lib/action/listings"
import type { SellerListing } from "@/lib/api/seller-listings"

export function SellerListingActions({
  listing,
}: {
  listing: SellerListing
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()
  const canEdit =
    !listing.isDeleted &&
    listing.status !== "sold" &&
    listing.status !== "suspended"

  function handleDelete() {
    setError("")
    startTransition(async () => {
      try {
        await removeSellerListing(listing.id)
        toast.success("Listing deleted successfully.")
        setOpen(false)
        router.refresh()
      } catch (deleteError) {
        const message =
          deleteError instanceof Error
            ? deleteError.message
            : "Could not delete this listing. Please try again."
        setError(message)
        toast.error(message)
      }
    })
  }

  return (
    <div className="flex items-center gap-2">
      {listing.status === "approved" && !listing.isDeleted && (
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href={`/listings/${listing.id}`} />}
        >
          View
        </Button>
      )}
      {canEdit && (
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={
            <Link href={`/dashboard/seller/listings/${listing.id}/edit`} />
          }
        >
          Edit
        </Button>
      )}
      {!listing.isDeleted && (
        <AlertDialog
          open={open}
          onOpenChange={(nextOpen) => {
            if (!isPending) {
              setOpen(nextOpen)
              if (!nextOpen) setError("")
            }
          }}
        >
          <AlertDialogTrigger
            disabled={isPending}
            className={buttonVariants({ variant: "destructive", size: "sm" })}
          >
            Delete
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
              <AlertDialogDescription>
                The listing {listing.title} will be removed from your listings.
                Listings with order history are kept as deleted records.
                Deletion is unavailable while an order is confirmed or shipped.
              </AlertDialogDescription>
            </AlertDialogHeader>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={isPending}
                onClick={handleDelete}
              >
                {isPending ? "Deleting..." : "Delete listing"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
}
