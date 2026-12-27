import Link from "next/link"
import { CircleAlert, Clock3, ShieldAlert } from "lucide-react"
import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import { getMySellerApplication } from "@/lib/api/seller-applications"
import { requireRole } from "@/lib/core/server"

export default async function SellerDashboardPage() {
  const session = await requireRole("seller")
  const sellerStatus = session.user.sellerStatus

  if (sellerStatus === "approved") {
    return <DashboardOverview role="seller" />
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
