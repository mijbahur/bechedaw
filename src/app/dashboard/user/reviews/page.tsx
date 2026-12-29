import Link from "next/link"
import { notFound } from "next/navigation"
import { LeaveReviewForm } from "@/components/dashboard/leave-review-form"
import { getBuyerOrderById } from "@/lib/api/orders"
import { getMyReviews } from "@/lib/api/reviews"
import { formatOrderDate } from "@/components/dashboard/order-status-badge"
import { requireBuyer } from "@/lib/core/server"
import { dashboardPaths } from "@/lib/constants"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function UserReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireBuyer()
  const params = await searchParams
  const orderId = firstValue(params.orderId)
  const [reviews, order] = await Promise.all([
    getMyReviews(),
    orderId ? getBuyerOrderById(orderId) : Promise.resolve(null),
  ])
  if (orderId && !order) {
    notFound()
  }

  const alreadyReviewed =
    orderId !== undefined && reviews.some((review) => review.orderId === orderId)
  const canReview =
    order?.status === "delivered" && order.paymentStatus === "paid"

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Buyer workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          My reviews
        </h1>
        <p className="text-sm text-muted-foreground">
          Reviews are available for delivered, paid orders.
        </p>
      </header>

      {order && (
        <section className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">{order.orderNumber}</p>
          <h2 className="mt-1 text-lg font-semibold">
            {order.listingSnapshot.title}
          </h2>
          {alreadyReviewed ? (
            <p role="status" className="mt-4 text-sm text-muted-foreground">
              You have already reviewed this order.
            </p>
          ) : canReview ? (
            <LeaveReviewForm orderId={order.id} />
          ) : (
            <p role="status" className="mt-4 text-sm text-muted-foreground">
              You can leave a review after this order is delivered.
            </p>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Submitted reviews</h2>
        {reviews.length === 0 ? (
          <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
            You have not submitted any reviews yet.
          </p>
        ) : (
          reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={dashboardPaths.user.orderDetails(review.orderId)}
                    className="font-semibold text-primary hover:underline"
                  >
                    {review.listingSnapshot.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Order {review.orderNumber}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{review.rating} / 5</p>
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-muted-foreground"
                  >
                    {formatOrderDate(review.createdAt)}
                  </time>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                {review.comment}
              </p>
            </article>
          ))
        )}
      </section>
    </main>
  )
}
