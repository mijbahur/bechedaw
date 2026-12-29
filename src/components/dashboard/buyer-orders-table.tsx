import Image from "next/image"
import Link from "next/link"
import { PackageOpen } from "lucide-react"
import { OrderStatusBadge, PaymentStatusBadge, formatOrderAmount, formatOrderDate, orderStatusOptions } from "@/components/dashboard/order-status-badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { BuyerOrder } from "@/lib/api/orders"
import { dashboardPaths } from "@/lib/constants"
import Reveal from "@/components/ui/reveal"

function filterHref(basePath: string, status?: string) {
  if (!status) {
    return basePath
  }
  const query = new URLSearchParams({ status })
  return `${basePath}?${query.toString()}`
}

export function BuyerOrdersTable({
  orders,
  status,
  workspaceLabel = "Buyer workspace",
  title = "My orders",
  description = "Review your purchases, payment status, and order progress.",
  basePath = "/dashboard/user/orders",
  reviewPath,
}: {
  orders: BuyerOrder[]
  status?: string
  workspaceLabel?: string
  title?: string
  description?: string
  basePath?: string
  reviewPath?: string
}) {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <Reveal>
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            {workspaceLabel}
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </header>
      </Reveal>

      <Reveal delay={0.06} className="space-y-4">
        <nav aria-label="Filter orders by status" className="flex flex-wrap gap-2">
          <Button
            variant={!status ? "default" : "outline"}
            size="sm"
            nativeButton={false}
            render={<Link href={filterHref(basePath)} />}
            aria-current={!status ? "page" : undefined}
          >
            All
          </Button>
          {orderStatusOptions.map((option) => (
            <Button
              key={option.value}
              variant={status === option.value ? "default" : "outline"}
              size="sm"
              nativeButton={false}
              render={<Link href={filterHref(basePath, option.value)} />}
              aria-current={status === option.value ? "page" : undefined}
            >
              {option.label}
            </Button>
          ))}
        </nav>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Placed</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <div className="px-4 py-10 text-center">
                      <PackageOpen
                        aria-hidden="true"
                        className="mx-auto size-8 text-muted-foreground"
                      />
                      <h2 className="mt-3 font-semibold">
                        {status
                          ? `No ${status} orders`
                          : "You have no orders yet"}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Your purchases will appear here.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>
                      <div className="flex min-w-56 items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                          {order.listingSnapshot.image ? (
                            <Image
                              src={order.listingSnapshot.image}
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
                        <span className="max-w-56 truncate font-medium">
                          {order.listingSnapshot.title}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      BDT {formatOrderAmount(order.amount)}
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>{formatOrderDate(order.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {reviewPath &&
                          order.status === "delivered" &&
                          order.paymentStatus === "paid" && (
                            <Button
                              variant="outline"
                              size="sm"
                              nativeButton={false}
                              render={
                                <Link
                                  href={`${reviewPath}?orderId=${encodeURIComponent(order.id)}`}
                                />
                              }
                            >
                              Leave review
                            </Button>
                          )}
                        <Button
                          variant="outline"
                          size="sm"
                          nativeButton={false}
                          render={
                            <Link
                              href={dashboardPaths.user.orderDetails(order.id)}
                            />
                          }
                        >
                          View
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Reveal>
    </div>
  )
}
