"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition, type FormEvent } from "react"
import { PackageOpen } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AdminListingActions } from "@/components/dashboard/admin-listing-actions"
import {
  formatOrderAmount,
  formatOrderDate,
} from "@/components/dashboard/order-status-badge"
import type {
  AdminListing,
  AdminListingStatus,
  AdminListingsPage,
} from "@/lib/api/admin-listings"

const statusLabels: Record<AdminListingStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  sold: "Sold",
  suspended: "Suspended",
}

const statusStyles: Record<AdminListingStatus, string> = {
  pending: "bg-warning-bg text-warning-fg",
  approved: "bg-muted text-brand-forest",
  rejected: "bg-danger-bg text-destructive",
  sold: "bg-secondary text-secondary-foreground",
  suspended: "bg-danger-bg text-destructive",
}

type Filters = {
  q?: string
  status?: string
}

function pageHref(filters: Filters, page: number) {
  const query = new URLSearchParams({ page: String(page) })
  if (filters.q) query.set("q", filters.q)
  if (filters.status) query.set("status", filters.status)
  return `/dashboard/admin/listings?${query.toString()}`
}

function ListingStatusBadges({ listing }: { listing: AdminListing }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="outline" className={statusStyles[listing.status]}>
        {statusLabels[listing.status]}
      </Badge>
      {listing.isDeleted && (
        <Badge
          variant="outline"
          className="bg-muted text-muted-foreground"
        >
          Deleted
        </Badge>
      )}
      {listing.isFeatured && !listing.isDeleted && (
        <Badge variant="outline" className="bg-primary/10 text-primary">
          Featured
        </Badge>
      )}
    </div>
  )
}

export function AdminListingsTable({
  listings,
  filters,
}: {
  listings: AdminListingsPage
  filters: Filters
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const hasFilters = Boolean(filters.q || filters.status)

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const query = new URLSearchParams()
    for (const key of ["q", "status"]) {
      const value = String(formData.get(key) ?? "").trim()
      if (value) query.set(key, value)
    }
    startTransition(() => {
      router.push(
        query.size
          ? `/dashboard/admin/listings?${query.toString()}`
          : "/dashboard/admin/listings",
      )
    })
  }

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Admin workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Listings
        </h1>
        <p className="text-sm text-muted-foreground">
          Review listings, approve or reject pending items, feature approved
          listings, and remove listings that break the rules.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          {listings.pagination.total} listing
          {listings.pagination.total === 1 ? "" : "s"}
        </p>
        <form
          action="/dashboard/admin/listings"
          method="get"
          onSubmit={handleFilterSubmit}
          className="flex flex-wrap items-center gap-2"
        >
          <label htmlFor="adminListingSearch" className="sr-only">
            Search listings by title
          </label>
          <Input
            id="adminListingSearch"
            name="q"
            type="search"
            placeholder="Search listing title"
            defaultValue={filters.q ?? ""}
            className="h-9 w-full sm:w-64"
          />
          <label htmlFor="adminListingStatus" className="sr-only">
            Filter listings by status
          </label>
          <select
            id="adminListingStatus"
            name="status"
            defaultValue={filters.status ?? ""}
            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
          >
            <option value="">All statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <Button type="submit" variant="outline" className="h-9">
            Filter
          </Button>
          {hasFilters && (
            <Link
              href="/dashboard/admin/listings"
              className="text-sm font-medium text-primary hover:underline"
            >
              Clear
            </Link>
          )}
        </form>
      </div>

      <div
        aria-busy={isPending}
        className="overflow-hidden rounded-xl border border-border bg-card"
      >
        {isPending && (
          <p role="status" className="sr-only">
            Loading listings
          </p>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Listing</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              Array.from({ length: 5 }, (_, index) => (
                <TableRow key={index} aria-hidden="true">
                  <TableCell>
                    <div className="flex min-w-52 items-center gap-3">
                      <Skeleton className="size-12 shrink-0" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Skeleton className="h-7 w-12" />
                      <Skeleton className="h-7 w-12" />
                      <Skeleton className="h-7 w-12" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : listings.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="px-4 py-8 text-center">
                    <PackageOpen
                      aria-hidden="true"
                      className="mx-auto size-8 text-muted-foreground"
                    />
                    <h2 className="mt-3 font-semibold">No listings found</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {hasFilters
                        ? "Try a different search or clear the filters."
                        : "Listings will appear here."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              listings.data.map((listing) => (
                <TableRow key={listing.id}>
                  <TableCell>
                    <div className="flex min-w-52 items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                        {listing.image ? (
                          <Image
                            src={listing.image}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold">{listing.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {listing.categoryName}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="min-w-28 text-sm">{listing.sellerName}</p>
                  </TableCell>
                  <TableCell>
                    BDT {formatOrderAmount(listing.price)}
                  </TableCell>
                  <TableCell>
                    <ListingStatusBadges listing={listing} />
                  </TableCell>
                  <TableCell>{formatOrderDate(listing.createdAt)}</TableCell>
                  <TableCell>
                    <AdminListingActions listing={listing} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {listings.pagination.totalPages > 1 && (
        <nav aria-label="Listings pages" className="flex justify-end gap-2">
          {listings.pagination.page > 1 && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link href={pageHref(filters, listings.pagination.page - 1)} />
              }
            >
              Previous
            </Button>
          )}
          <span className="flex items-center px-2 text-sm text-muted-foreground">
            Page {listings.pagination.page} of {listings.pagination.totalPages}
          </span>
          {listings.pagination.page < listings.pagination.totalPages && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link href={pageHref(filters, listings.pagination.page + 1)} />
              }
            >
              Next
            </Button>
          )}
        </nav>
      )}
    </div>
  )
}
