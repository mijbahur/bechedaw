import Link from "next/link"
import { FileText, Store } from "lucide-react"
import { AdminSellerActions } from "@/components/dashboard/admin-seller-actions"
import { formatOrderDate } from "@/components/dashboard/order-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  getAdminApplications,
  getAdminSellers,
} from "@/lib/api/admin-sellers"
import type {
  AdminApplicationStatus,
  AdminSeller,
} from "@/lib/api/admin-sellers"
import type { AdminSellerStatus } from "@/lib/api/admin-users"
import { requireRole } from "@/lib/core/server"

const sellerStatusLabels: Record<AdminSellerStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
}

const sellerStatusStyles: Record<AdminSellerStatus, string> = {
  pending: "bg-warning-bg text-warning-fg",
  approved: "bg-muted text-brand-forest",
  rejected: "bg-danger-bg text-destructive",
  suspended: "bg-danger-bg text-destructive",
}

const applicationStatusLabels: Record<AdminApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

const applicationStatusStyles: Record<AdminApplicationStatus, string> = {
  pending: "bg-warning-bg text-warning-fg",
  approved: "bg-muted text-brand-forest",
  rejected: "bg-danger-bg text-destructive",
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function listHref(filters: {
  status?: string
  page?: number
  appStatus?: string
  appPage?: number
}) {
  const query = new URLSearchParams()
  if (filters.status) query.set("status", filters.status)
  if (filters.page) query.set("page", String(filters.page))
  if (filters.appStatus) query.set("appStatus", filters.appStatus)
  if (filters.appPage) query.set("appPage", String(filters.appPage))
  return query.size
    ? `/dashboard/admin/sellers?${query.toString()}`
    : "/dashboard/admin/sellers"
}

function SellerStatusBadge({ status }: { status: AdminSellerStatus | null }) {
  if (!status) {
    return (
      <Badge variant="outline" className="bg-muted text-muted-foreground">
        Not set
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className={sellerStatusStyles[status]}>
      {sellerStatusLabels[status]}
    </Badge>
  )
}

export default async function AdminSellersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireRole("admin")
  const params = await searchParams
  const status = firstValue(params.status)
  const page = firstValue(params.page)
  const appStatus = firstValue(params.appStatus)
  const appPage = firstValue(params.appPage)

  const [sellers, applications] = await Promise.all([
    getAdminSellers({ status, page }),
    getAdminApplications({ status: appStatus, page: appPage }),
  ])
  const hasFilters = Boolean(status || appStatus)

  return (
    <main className="mx-auto max-w-7xl space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Admin workspace
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Sellers
          </h1>
          <p className="text-sm text-muted-foreground">
            Review seller applications, manage seller accounts, and inspect
            their listings and sales.
          </p>
        </div>
        {hasFilters && (
          <Link
            href="/dashboard/admin/sellers"
            className="text-sm font-medium text-primary hover:underline"
          >
            Clear filters
          </Link>
        )}
      </header>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Seller applications</h2>
            <p className="text-sm text-muted-foreground">
              {applications.pagination.total} application
              {applications.pagination.total === 1 ? "" : "s"}
            </p>
          </div>
          <form
            action="/dashboard/admin/sellers"
            method="get"
            className="flex items-center gap-2"
          >
            <input type="hidden" name="status" value={status ?? ""} />
            <label htmlFor="applicationStatus" className="sr-only">
              Filter applications by status
            </label>
            <select
              id="applicationStatus"
              name="appStatus"
              defaultValue={appStatus ?? ""}
              className="h-9 rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="">All statuses</option>
              {Object.entries(applicationStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Button type="submit" variant="outline" className="h-9">
              Filter
            </Button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Business</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <div className="px-4 py-8 text-center">
                      <FileText
                        aria-hidden="true"
                        className="mx-auto size-8 text-muted-foreground"
                      />
                      <h2 className="mt-3 font-semibold">
                        No seller applications
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {appStatus
                          ? "Try another status filter."
                          : "New applications will appear here."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                applications.data.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell>
                      <div className="min-w-44">
                        <p className="font-semibold">
                          {application.applicantName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {application.applicantEmail}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="min-w-44">
                        <p className="font-medium">
                          {application.businessName}
                        </p>
                        <p className="max-w-64 truncate text-xs text-muted-foreground">
                          {application.businessDescription}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={applicationStatusStyles[application.status]}
                      >
                        {applicationStatusLabels[application.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {formatOrderDate(application.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          nativeButton={false}
                          render={
                            <Link
                              href={`/dashboard/admin/sellers/applications/${encodeURIComponent(application.id)}`}
                            />
                          }
                        >
                          {application.status === "pending"
                            ? "Review"
                            : "View"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {applications.pagination.totalPages > 1 && (
          <nav
            aria-label="Seller application pages"
            className="flex justify-end gap-2"
          >
            {applications.pagination.page > 1 && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    href={listHref({
                      status,
                      page: page ? Number(page) : undefined,
                      appStatus,
                      appPage: applications.pagination.page - 1,
                    })}
                  />
                }
              >
                Previous
              </Button>
            )}
            <span className="flex items-center px-2 text-sm text-muted-foreground">
              Page {applications.pagination.page} of{" "}
              {applications.pagination.totalPages}
            </span>
            {applications.pagination.page <
              applications.pagination.totalPages && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    href={listHref({
                      status,
                      page: page ? Number(page) : undefined,
                      appStatus,
                      appPage: applications.pagination.page + 1,
                    })}
                  />
                }
              >
                Next
              </Button>
            )}
          </nav>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Seller accounts</h2>
            <p className="text-sm text-muted-foreground">
              {sellers.pagination.total} seller
              {sellers.pagination.total === 1 ? "" : "s"}
            </p>
          </div>
          <form
            action="/dashboard/admin/sellers"
            method="get"
            className="flex items-center gap-2"
          >
            <input type="hidden" name="appStatus" value={appStatus ?? ""} />
            <label htmlFor="sellerStatus" className="sr-only">
              Filter sellers by status
            </label>
            <select
              id="sellerStatus"
              name="status"
              defaultValue={status ?? ""}
              className="h-9 rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="">All statuses</option>
              {Object.entries(sellerStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Button type="submit" variant="outline" className="h-9">
              Filter
            </Button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Seller</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sellers.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <div className="px-4 py-8 text-center">
                      <Store
                        aria-hidden="true"
                        className="mx-auto size-8 text-muted-foreground"
                      />
                      <h2 className="mt-3 font-semibold">No sellers found</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {status
                          ? "Try another status filter."
                          : "Seller accounts will appear here."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                sellers.data.map((seller: AdminSeller) => (
                  <TableRow key={seller.id}>
                    <TableCell>
                      <div className="min-w-48">
                        <p className="font-semibold">{seller.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {seller.email}
                          {seller.businessName ? ` · ${seller.businessName}` : ""}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <SellerStatusBadge status={seller.sellerStatus} />
                        {seller.isBanned && (
                          <Badge
                            variant="outline"
                            className="bg-danger-bg text-destructive"
                          >
                            Banned
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{formatOrderDate(seller.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <AdminSellerActions seller={seller} />
                        <Button
                          variant="outline"
                          size="sm"
                          nativeButton={false}
                          render={
                            <Link
                              href={`/dashboard/admin/sellers/${encodeURIComponent(seller.id)}`}
                            />
                          }
                        >
                          Listings &amp; sales
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {sellers.pagination.totalPages > 1 && (
          <nav
            aria-label="Seller account pages"
            className="flex justify-end gap-2"
          >
            {sellers.pagination.page > 1 && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    href={listHref({
                      status,
                      page: sellers.pagination.page - 1,
                      appStatus,
                      appPage: appPage ? Number(appPage) : undefined,
                    })}
                  />
                }
              >
                Previous
              </Button>
            )}
            <span className="flex items-center px-2 text-sm text-muted-foreground">
              Page {sellers.pagination.page} of{" "}
              {sellers.pagination.totalPages}
            </span>
            {sellers.pagination.page < sellers.pagination.totalPages && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    href={listHref({
                      status,
                      page: sellers.pagination.page + 1,
                      appStatus,
                      appPage: appPage ? Number(appPage) : undefined,
                    })}
                  />
                }
              >
                Next
              </Button>
            )}
          </nav>
        )}
      </section>
    </main>
  )
}
