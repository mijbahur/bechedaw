"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  approveListing,
  rejectListing,
  removeListing,
  setListingFeatured,
} from "@/lib/action/admin-listings"
import type { AdminListing } from "@/lib/api/admin-listings"

type ListingAction =
  | "approve"
  | "reject"
  | "feature"
  | "unfeature"
  | "delete"

const dialogCopy: Record<
  ListingAction,
  { title: string; description: string; confirm: string }
> = {
  approve: {
    title: "Approve this listing?",
    description: "The listing becomes public and the seller is notified.",
    confirm: "Approve listing",
  },
  reject: {
    title: "Reject this listing?",
    description: "The seller will be notified with your rejection reason.",
    confirm: "Reject listing",
  },
  feature: {
    title: "Feature this listing?",
    description: "It will appear in featured sections while it is approved.",
    confirm: "Feature listing",
  },
  unfeature: {
    title: "Remove from featured?",
    description: "The listing will no longer appear in featured sections.",
    confirm: "Unfeature listing",
  },
  delete: {
    title: "Delete this listing?",
    description:
      "Listings with order history are kept as deleted records. Deletion is blocked while an order is confirmed or shipped.",
    confirm: "Delete listing",
  },
}

const successMessages: Record<ListingAction, string> = {
  approve: "Listing approved.",
  reject: "Listing rejected.",
  feature: "Listing featured.",
  unfeature: "Listing unfeatured.",
  delete: "Listing deleted.",
}

export function AdminListingActions({ listing }: { listing: AdminListing }) {
  const router = useRouter()
  const [action, setAction] = useState<ListingAction | null>(null)
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()

  const canApprove = !listing.isDeleted && listing.status === "pending"
  const canFeature = !listing.isDeleted && listing.status === "approved"
  const canDelete = !listing.isDeleted

  if (!canApprove && !canFeature && !canDelete) {
    return null
  }

  function run(nextAction: ListingAction) {
    setError("")
    if (nextAction === "reject" && !reason.trim()) {
      setError("Enter a rejection reason.")
      return
    }
    startTransition(async () => {
      try {
        if (nextAction === "approve") {
          await approveListing(listing.id)
        } else if (nextAction === "reject") {
          await rejectListing(listing.id, reason)
        } else if (nextAction === "feature" || nextAction === "unfeature") {
          await setListingFeatured(listing.id, nextAction === "feature")
        } else {
          await removeListing(listing.id)
        }
        toast.success(successMessages[nextAction])
        setAction(null)
        setReason("")
        router.refresh()
      } catch (updateError) {
        const message =
          updateError instanceof Error
            ? updateError.message
            : "Could not update this listing."
        setError(message)
        toast.error(message)
      }
    })
  }

  const copy = action ? dialogCopy[action] : null

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {canApprove && (
        <>
          <Button
            type="button"
            size="sm"
            disabled={isPending}
            onClick={() => setAction("approve")}
          >
            Approve
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => setAction("reject")}
          >
            Reject
          </Button>
        </>
      )}
      {canFeature && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() =>
            setAction(listing.isFeatured ? "unfeature" : "feature")
          }
        >
          {listing.isFeatured ? "Unfeature" : "Feature"}
        </Button>
      )}
      {canDelete && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isPending}
          onClick={() => setAction("delete")}
        >
          Delete
        </Button>
      )}
      <AlertDialog
        open={action !== null}
        onOpenChange={(nextOpen) => {
          if (!isPending && !nextOpen) {
            setAction(null)
            setReason("")
            setError("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {copy?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {action === "reject" && (
            <div className="space-y-2">
              <label htmlFor={`reject-reason-${listing.id}`} className="text-sm font-medium">
                Rejection reason
              </label>
              <Textarea
                id={`reject-reason-${listing.id}`}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain why this listing is rejected"
                maxLength={500}
                disabled={isPending}
              />
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={action === "delete" ? "destructive" : "default"}
              disabled={isPending}
              onClick={() => {
                if (action) run(action)
              }}
            >
              {isPending ? "Updating..." : copy?.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
