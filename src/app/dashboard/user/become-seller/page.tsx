import Link from "next/link"
import { CheckCircle2, Clock3, XCircle } from "lucide-react"
import { SellerApplicationForm } from "@/components/dashboard/seller-application-form"
import { getMySellerApplication } from "@/lib/api/seller-applications"
import { requireSellerApplicationAccess } from "@/lib/core/server"

export default async function BecomeSellerPage() {
  await requireSellerApplicationAccess()
  const application = await getMySellerApplication()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Seller program
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Become a seller
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Apply to sell on Bechedaw. Our team reviews your business details and
          identity document before enabling seller tools.
        </p>
      </header>

      {application?.status === "pending" && (
        <section
          role="status"
          className="flex gap-4 rounded-xl border border-border bg-card p-5 sm:p-6"
        >
          <Clock3 aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
          <div className="space-y-1">
            <h2 className="font-semibold">Application under review</h2>
            <p className="text-sm text-muted-foreground">
              Your application for {application.businessName} is pending. You
              can continue using your buyer account while it is reviewed.
            </p>
          </div>
        </section>
      )}

      {application?.status === "approved" && (
        <section
          role="status"
          className="flex gap-4 rounded-xl border border-border bg-card p-5 sm:p-6"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="space-y-2">
            <h2 className="font-semibold">Your seller application is approved</h2>
            <p className="text-sm text-muted-foreground">
              Seller tools are ready for {application.businessName}.
            </p>
            <Link
              href="/dashboard/seller"
              className="inline-flex text-sm font-semibold text-primary hover:underline"
            >
              Go to seller dashboard
            </Link>
          </div>
        </section>
      )}

      {application?.status === "rejected" && (
        <section
          role="status"
          className="flex gap-4 rounded-xl border border-destructive/30 bg-card p-5 sm:p-6"
        >
          <XCircle
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-destructive"
          />
          <div className="space-y-1">
            <h2 className="font-semibold">Your application needs an update</h2>
            <p className="text-sm text-muted-foreground">
              {application.rejectionReason ||
                "Your previous application was not approved. Review your details and apply again."}
            </p>
          </div>
        </section>
      )}

      {(!application ||
        application.status === "rejected") && <SellerApplicationForm />}
    </div>
  )
}
