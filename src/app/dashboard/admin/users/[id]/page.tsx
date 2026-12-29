import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { AdminUserActions } from "@/components/dashboard/admin-user-actions"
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
import { getAdminUser } from "@/lib/api/admin-users"
import { requireRole } from "@/lib/core/server"

export default async function AdminUserDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("admin")
  const { id } = await params
  const user = await getAdminUser(id)
  if (!user) {
    notFound()
  }

  const details = [
    { label: "Email", value: user.email },
    { label: "Phone", value: user.phone ?? "Not provided" },
    { label: "Address", value: user.address ?? "Not provided" },
    { label: "Business name", value: user.businessName ?? "Not provided" },
    {
      label: "Business description",
      value: user.businessDescription ?? "Not provided",
    },
    { label: "Joined", value: formatOrderDate(user.createdAt) },
  ]

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2">
        <Link
          href="/dashboard/admin/users"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to users
        </Link>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Admin workspace
        </p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {user.name}
            </h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge variant="outline">{user.role}</Badge>
              {user.sellerStatus && (
                <Badge variant="outline">{user.sellerStatus}</Badge>
              )}
              <Badge
                variant="outline"
                className={
                  user.isBanned
                    ? "bg-danger-bg text-destructive"
                    : "bg-muted text-brand-forest"
                }
              >
                {user.isBanned ? "Banned" : "Active"}
              </Badge>
            </div>
          </div>
          <AdminUserActions user={user} />
        </div>
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Account details</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {details.map((detail) => (
            <div key={detail.label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {detail.label}
              </dt>
              <dd className="mt-1 break-words text-sm">{detail.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Orders</h2>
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
              {user.orders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    This user has no orders yet.
                  </TableCell>
                </TableRow>
              ) : (
                user.orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>{order.listingTitle}</TableCell>
                    <TableCell>
                      BDT {formatOrderAmount(order.amount)}
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>{formatOrderDate(order.createdAt)}</TableCell>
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
