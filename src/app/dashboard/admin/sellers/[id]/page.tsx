import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { AdminSellerActions } from "@/components/dashboard/admin-seller-actions"
import {
  formatOrderAmount,
  formatOrderDate,
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/order-status-badge"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getAdminSellerListings, getAdminSellerSales } from "@/lib/api/admin-sellers"
import { getAdminUser } from "@/lib/api/admin-users"
import { requireRole } from "@/lib/core/server"

export default async function AdminSellerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("admin")
  const { id } = await params
  const user = await getAdminUser(id)
  if (!user || user.role !== "seller") {
    notFound()
  }
  const [listings, sales] = await Promise.all([
    getAdminSellerListings(id),
    getAdminSellerSales(id),
  ])

  return (
    <main className="mx-auto max-w-6xl space-y-6">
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
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {user.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {user.email}
              {user.businessName ? ` · ${user.businessName}` : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge variant="outline">
                {user.sellerStatus ?? "pending"}
              </Badge>
              {user.isBanned && (
                <Badge
                  variant="outline"
                  className="bg-danger-bg text-destructive"
                >
                  Banned
                </Badge>
              )}
            </div>
          </div>
          <AdminSellerActions
            seller={{
              id: user.id,
              name: user.name,
              sellerStatus: user.sellerStatus,
            }}
          />
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Listings</h2>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {listings.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    This seller has no listings.
                  </TableCell>
                </TableRow>
              ) : (
                listings.map((listing) => (
                  <TableRow key={listing.id}>
                    <TableCell className="font-medium">
                      {listing.title}
                    </TableCell>
                    <TableCell>
                      BDT {formatOrderAmount(listing.price)}
                    </TableCell>
                    <TableCell>{listing.status}</TableCell>
                    <TableCell>{listing.views}</TableCell>
                    <TableCell>{formatOrderDate(listing.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Sales</h2>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    This seller has no sales yet.
                  </TableCell>
                </TableRow>
              ) : (
                sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">
                      {sale.orderNumber}
                    </TableCell>
                    <TableCell>{sale.listingTitle}</TableCell>
                    <TableCell>BDT {formatOrderAmount(sale.amount)}</TableCell>
                    <TableCell>
                      <OrderStatusBadge status={sale.status} />
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={sale.paymentStatus} />
                    </TableCell>
                    <TableCell>{formatOrderDate(sale.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  )
}
