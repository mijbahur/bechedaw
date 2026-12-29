"use client"

import { useRouter } from "next/navigation"
import { useTransition, type FormEvent } from "react"
import { toast } from "sonner"
import { submitBuyerReview } from "@/lib/action/reviews"
import { Button } from "@/components/ui/button"

export function LeaveReviewForm({
  orderId,
}: {
  orderId: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const rating = Number(formData.get("rating"))
    const comment = String(formData.get("comment") ?? "")
    startTransition(async () => {
      try {
        await submitBuyerReview(orderId, rating, comment)
        toast.success("Review submitted.")
        router.push("/dashboard/user/reviews")
        router.refresh()
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not submit your review.",
        )
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor={`review-rating-${orderId}`}
          className="text-sm font-medium"
        >
          Rating
        </label>
        <select
          id={`review-rating-${orderId}`}
          name="rating"
          defaultValue="5"
          required
          className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
        >
          {[5, 4, 3, 2, 1].map((rating) => (
            <option key={rating} value={rating}>
              {rating} out of 5
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor={`review-comment-${orderId}`}
          className="text-sm font-medium"
        >
          Your review
        </label>
        <textarea
          id={`review-comment-${orderId}`}
          name="comment"
          required
          minLength={3}
          maxLength={1000}
          rows={4}
          className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
          placeholder="Share your experience with this seller."
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Submitting..." : "Submit review"}
      </Button>
    </form>
  )
}
