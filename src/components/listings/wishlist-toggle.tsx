"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { setWishlistItem } from "@/lib/action/wishlist"

export function WishlistToggle({
  listingId,
  initiallySaved,
  canSave,
}: {
  listingId: string
  initiallySaved: boolean
  canSave: boolean
}) {
  const router = useRouter()
  const [isSaved, setIsSaved] = useState(initiallySaved)
  const [isPending, startTransition] = useTransition()

  if (!canSave) {
    return (
      <Button
        nativeButton={false}
        render={<Link href="/login" />}
        variant="outline"
        className="h-9"
      >
        <Heart aria-hidden="true" />
        Sign in to save
      </Button>
    )
  }

  function toggle() {
    const nextSaved = !isSaved
    startTransition(async () => {
      try {
        await setWishlistItem(listingId, nextSaved)
        setIsSaved(nextSaved)
        toast.success(
          nextSaved ? "Added to your wishlist." : "Removed from your wishlist.",
        )
        router.refresh()
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not update wishlist.",
        )
      }
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-9"
      disabled={isPending}
      aria-pressed={isSaved}
      onClick={toggle}
    >
      <Heart
        aria-hidden="true"
        className={isSaved ? "fill-current text-primary" : ""}
      />
      {isPending
        ? "Updating..."
        : isSaved
          ? "Remove from wishlist"
          : "Save to wishlist"}
    </Button>
  )
}
