"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition, type FormEvent } from "react"
import { PackageOpen, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { SellerListingActions } from "@/components/dashboard/seller-listing-actions"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type {
  SellerListing,
  SellerListingsPage,
  SellerListingStatus,
} from "@/lib/api/seller-listings"

const statusLabels: Record<SellerListingStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  sold: "Sold",
  suspended: "Suspended",
}

const statusStyles: Record<SellerListingStatus, string> = {
  pending: "bg-warning-bg text-warning-fg",
  approved: "bg-muted text-brand-forest",
  rejected: "bg-danger-bg text-destructive",
  sold: "bg-secondary text-secondary-foreground",
  suspended: "bg-danger-bg text-destructive",
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(price)

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date))

function pageHref(status: string | undefined, page: number) {
  const query = new URLSearchParams({ page: String(page) })
  if (status) {
    query.set("status", status)
  }
  return `/dashboard/seller/listings?${query.toString()}`
}

function ListingStatusBadge({ listing }: { listing: SellerListing }) {
  return (
    <Badge
      variant="outline"
      className={
        listing.isDeleted
          ? "bg-muted text-muted-foreground"
          : statusStyles[listing.status]
      }
    >
      {listing.isDeleted ? "Deleted" : statusLabels[listing.status]}
    </Badge>
  )
}

export function SellerListingsTable({
  listings,
  pagination,
  status,
}: {
  listings: SellerListingsPage
  pagination: SellerListingsPage["pagination"]
  status?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const selectedStatus = String(formData.get("status") ?? "")
    const query = new URLSearchParams()
    if (selectedStatus) {
      query.set("status", selectedStatus)
    }

    startTransition(() => {
      router.push(
        query.size
          ? `/dashboard/seller/listings?${query.toString()}`
          : "/dashboard/seller/listings",
      )
    })
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Seller workspace
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My listings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your items and check their review status.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/seller/listings/create" />}
          className="h-10 px-6"
        >
          <Plus aria-hidden="true" />
          Create listing
        </Button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {listings.pagination.total} listing
          {listings.pagination.total === 1 ? "" : "s"}
        </p>
        <form
          action="/dashboard/seller/listings"
          method="get"
          onSubmit={handleFilterSubmit}
          className="flex items-center gap-2"
        >
          <label htmlFor="sellerListingStatus" className="sr-only">
            Filter listings by status
          </label>
          <select
            id="sellerListingStatus"
            name="status"
            defaultValue={status ?? ""}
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
          {status && (
            <Link
              href="/dashboard/seller/listings"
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
              <TableHead>Item</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Views</TableHead>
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
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-8" />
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
                    <h2 className="mt-3 font-semibold">
                      {status ? "No listings with this status" : "No listings yet"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {status
                        ? "Choose another status filter or view all your listings."
                        : "Create your first listing to start selling."}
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
                              unoptimized
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <PackageOpen
                              aria-hidden="true"
                              className="m-auto size-5 text-muted-foreground"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-56 truncate font-semibold">
                            {listing.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {listing.categoryName} · {listing.condition}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      BDT {formatPrice(listing.price)}
                    </TableCell>
                    <TableCell>
                      <ListingStatusBadge listing={listing} />
                    </TableCell>
                    <TableCell>{listing.views}</TableCell>
                    <TableCell>{formatDate(listing.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <SellerListingActions listing={listing} />
                      </div>
                    </TableCell>
                  </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination.totalPages > 1 && (
        <nav aria-label="Listings pages" className="flex justify-end gap-2">
          {pagination.page > 1 && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link href={pageHref(status, pagination.page - 1)} />
              }
            >
              Previous
            </Button>
          )}
          <span className="flex items-center px-2 text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          {pagination.page < pagination.totalPages && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link href={pageHref(status, pagination.page + 1)} />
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
