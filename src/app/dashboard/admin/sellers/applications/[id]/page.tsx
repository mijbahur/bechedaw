import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, FileText } from "lucide-react"
import { AdminApplicationReview } from "@/components/dashboard/admin-application-review"
import { formatOrderDate } from "@/components/dashboard/order-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getAdminApplication } from "@/lib/api/admin-sellers"
import type { AdminApplicationStatus } from "@/lib/api/admin-sellers"
import { requireRole } from "@/lib/core/server"

const statusStyles: Record<AdminApplicationStatus, string> = {
  pending: "bg-warning-bg text-warning-fg",
  approved: "bg-muted text-brand-forest",
  rejected: "bg-danger-bg text-destructive",
}

export default async function AdminSellerApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("admin")
  const { id } = await params
  const application = await getAdminApplication(id)
  if (!application) {
    notFound()
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2">
        <Link
          href="/dashboard/admin/sellers"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to sellers
        </Link>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Admin workspace
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {application.businessName}
          </h1>
          <Badge
            variant="outline"
            className={statusStyles[application.status]}
          >
            {application.status}
          </Badge>
        </div>
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Applicant</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Name
            </dt>
            <dd className="mt-1 text-sm">{application.applicantName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Email
            </dt>
            <dd className="mt-1 break-words text-sm">
              {application.applicantEmail}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Role / seller status
            </dt>
            <dd className="mt-1 text-sm">
              {application.applicantRole} /{" "}
              {application.applicantSellerStatus ?? "none"}
              {application.applicantIsBanned ? " (banned)" : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Submitted
            </dt>
            <dd className="mt-1 text-sm">
              {formatOrderDate(application.createdAt)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Business details</h2>
        <p className="mt-1 font-medium">{application.businessName}</p>
        <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
          {application.businessDescription}
        </p>
        {application.rejectionReason && (
          <p className="mt-4 rounded-lg bg-danger-bg p-3 text-sm text-destructive">
            Rejection reason: {application.rejectionReason}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Identity document</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Private document. The link below is signed and expires shortly.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          nativeButton={false}
          render={
            <a
              href={application.document.url}
              target="_blank"
              rel="noreferrer"
            />
          }
        >
          <FileText aria-hidden="true" />
          Open document
        </Button>
      </section>

      {application.status === "pending" && (
        <AdminApplicationReview
          applicationId={application.id}
          applicantName={application.applicantName}
        />
      )}
    </main>
  )
}
