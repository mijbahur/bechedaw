import Link from "next/link"
import { DashboardRecentOrders } from "@/components/dashboard/dashboard-recent-orders"
import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import { DashboardMetricGrid } from "@/components/dashboard/dashboard-overview"
import Reveal from "@/components/ui/reveal"
import { formatOrderAmount, formatOrderDate } from "@/components/dashboard/order-status-badge"
import { getUserDashboard } from "@/lib/api/dashboard"
import { requireRole } from "@/lib/core/server"

export default async function UserDashboardPage() {
  await requireRole("user")
  const dashboard = await getUserDashboard()

  return (
    <DashboardOverview role="user">
      <DashboardMetricGrid
        metrics={[
          {
            label: "Total orders",
            value: String(dashboard.totalOrders),
            description: "All orders you have placed",
          },
          {
            label: "Total spent",
            value: `BDT ${formatOrderAmount(dashboard.totalSpent)}`,
            description: "Paid purchases",
          },
          {
            label: "Wishlist items",
            value: String(dashboard.wishlistCount),
            description: "Items saved for later",
          },
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <DashboardRecentOrders
          orders={dashboard.recentOrders}
          href="/dashboard/user/orders"
          emptyMessage="Your purchases will appear here."
        />
        <Reveal delay={0.18}>
          <section className="h-full rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-semibold">Recent reviews</h2>
              <Link
                href="/dashboard/user/reviews"
                className="text-sm font-semibold text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            {dashboard.recentReviews.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Reviews you leave will appear here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {dashboard.recentReviews.map((review) => (
                  <li key={review.id} className="py-3 first:pt-0">
                    <p className="text-sm font-medium">
                      {review.listingSnapshot.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Order {review.orderNumber} · {review.rating}/5 ·{" "}
                      {formatOrderDate(review.createdAt)}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Reveal>
      </div>
    </DashboardOverview>
  )
}
