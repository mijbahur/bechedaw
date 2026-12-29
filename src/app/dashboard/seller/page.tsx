import Link from "next/link"
import { CircleAlert, Clock3, ShieldAlert } from "lucide-react"
import {
  DashboardMetricGrid,
  DashboardOverview,
} from "@/components/dashboard/dashboard-overview"
import { DashboardRecentOrders } from "@/components/dashboard/dashboard-recent-orders"
import { getMySellerApplication } from "@/lib/api/seller-applications"
import { getSellerDashboard } from "@/lib/api/dashboard"
import { requireRole } from "@/lib/core/server"
import { formatOrderAmount } from "@/components/dashboard/order-status-badge"
import Reveal from "@/components/ui/reveal"

export default async function SellerDashboardPage() {
  const session = await requireRole("seller")
  const sellerStatus = session.user.sellerStatus

  if (sellerStatus === "approved") {
    const dashboard = await getSellerDashboard()
    return (
      <DashboardOverview role="seller">
        <DashboardMetricGrid
          metrics={[
            {
              label: "Approved listings",
              value: String(dashboard.listings.approved),
              description: "Visible listings in the marketplace",
            },
            {
              label: "Orders received",
              value: String(dashboard.ordersReceived),
              description: "Paid orders for your listings",
            },
            {
              label: "Revenue",
              value: `BDT ${formatOrderAmount(dashboard.revenue)}`,
              description: "Successful payments",
            },
            {
              label: "Pending shipments",
              value: String(dashboard.pendingShipments),
              description: "Orders ready to ship",
            },
          ]}
        />

        <div className="grid gap-5 xl:grid-cols-2">
          <DashboardRecentOrders
            orders={dashboard.recentOrders}
            href="/dashboard/seller/sales"
            emptyMessage="Your paid sales will appear here."
          />
          <Reveal delay={0.18}>
            <section className="h-full rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold">Top listings</h2>
                <Link
                  href="/dashboard/seller/listings"
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Manage listings
                </Link>
              </div>
              {dashboard.topListingsByViews.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Your listings will appear here.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {dashboard.topListingsByViews.map((listing) => (
                    <li
                      key={listing.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0"
                    >
                      <p className="truncate text-sm font-medium">
                        {listing.title}
                      </p>
                      <p className="shrink-0 text-sm text-muted-foreground">
                        {listing.views} views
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

  const application =
    sellerStatus === "pending" || sellerStatus === "rejected"
      ? await getMySellerApplication()
      : null

  const isPending = sellerStatus === "pending"
  const isRejected = sellerStatus === "rejected"
  const isSuspended = sellerStatus === "suspended"

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Seller workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Seller overview
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Seller tools become available after your account is approved.
        </p>
      </header>

      <section
        role="status"
        className="flex gap-4 rounded-xl border border-border bg-card p-5 sm:p-6"
      >
        {isPending ? (
          <Clock3 aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
        ) : isRejected ? (
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-destructive"
          />
        ) : (
          <ShieldAlert
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-destructive"
          />
        )}

        <div className="space-y-2">
          <h2 className="font-semibold">
            {isPending
              ? "Seller access is pending"
              : isRejected
                ? "Your application was not approved"
                : isSuspended
                  ? "Seller access is suspended"
                  : "Seller approval status is unavailable"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isPending
              ? application?.status === "pending"
                ? `Your application for ${application.businessName} is under review. You can continue using buyer features while you wait.`
                : "Submit your business details and identity document to complete your seller application."
              : isRejected
                ? application?.rejectionReason ||
                  "Review your application details and submit an updated application."
                : isSuspended
                  ? "Seller features are disabled. Contact support if you believe this is a mistake."
                  : "Please contact support to confirm your seller account status."}
          </p>

          {(isRejected || (isPending && application?.status !== "pending")) && (
            <Link
              href="/dashboard/user/become-seller"
              className="inline-flex text-sm font-semibold text-primary hover:underline"
            >
              {isRejected ? "Review and reapply" : "Complete application"}
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}
