"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition, type FormEvent } from "react"
import { PackageOpen } from "lucide-react"
import { toast } from "sonner"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  formatOrderAmount,
  formatOrderDate,
  orderStatusOptions,
} from "@/components/dashboard/order-status-badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { shipSellerOrder } from "@/lib/action/seller-sales"
import type { SellerSalesPage } from "@/lib/api/seller-sales"
import type { PaymentStatus } from "@/lib/api/orders"

const paymentStatusOptions: { value: PaymentStatus; label: string }[] = [
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
]

function pageHref(
  status: string | undefined,
  paymentStatus: string | undefined,
  page: number,
) {
  const query = new URLSearchParams({ page: String(page) })
  if (status) {
    query.set("status", status)
  }
  if (paymentStatus) {
    query.set("paymentStatus", paymentStatus)
  }
  return `/dashboard/seller/sales?${query.toString()}`
}

export function SellerSalesTable({
  sales,
  status,
  paymentStatus,
}: {
  sales: SellerSalesPage
  status?: string
  paymentStatus?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const query = new URLSearchParams()
    const selectedStatus = String(formData.get("status") ?? "")
    const selectedPaymentStatus = String(
      formData.get("paymentStatus") ?? "",
    )
    const queryPage = String(formData.get("page") ?? "")
    if (selectedStatus) {
      query.set("status", selectedStatus)
    }
    if (selectedPaymentStatus) {
      query.set("paymentStatus", selectedPaymentStatus)
    }
    if (queryPage) {
      query.set("page", queryPage)
    }
    startTransition(() => {
      router.push(
        query.size
          ? `/dashboard/seller/sales?${query.toString()}`
          : "/dashboard/seller/sales",
      )
    })
  }

  function handleShip(orderId: string) {
    startTransition(async () => {
      try {
        await shipSellerOrder(orderId)
        toast.success("Order marked as shipped.")
        router.refresh()
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not update shipment status.",
        )
      }
    })
  }

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Seller workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Sales and shipments
        </h1>
        <p className="text-sm text-muted-foreground">
          Review your orders and mark paid, confirmed orders as shipped.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {sales.pagination.total} order
          {sales.pagination.total === 1 ? "" : "s"}
        </p>
        <form
          action="/dashboard/seller/sales"
          method="get"
          onSubmit={handleFilterSubmit}
          className="flex flex-wrap items-center gap-2"
        >
          <label htmlFor="sellerSaleStatus" className="sr-only">
            Filter sales by order status
          </label>
          <select
            id="sellerSaleStatus"
            name="status"
            defaultValue={status ?? ""}
            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
          >
            <option value="">All order statuses</option>
            {orderStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <input type="hidden" name="page" value="1" />
          <label htmlFor="sellerSalePaymentStatus" className="sr-only">
            Filter sales by payment status
          </label>
          <select
            id="sellerSalePaymentStatus"
            name="paymentStatus"
            defaultValue={paymentStatus ?? ""}
            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
          >
            <option value="">All payment statuses</option>
            {paymentStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Button type="submit" variant="outline" className="h-9">
            Filter
          </Button>
          {(status || paymentStatus) && (
            <Button
              type="button"
              variant="link"
              nativeButton={false}
              render={<Link href="/dashboard/seller/sales" />}
              className="h-9 px-1"
            >
              Clear
            </Button>
          )}
        </form>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order and item</TableHead>
              <TableHead>Ship to</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Order status</TableHead>
              <TableHead>Placed</TableHead>
              <TableHead className="text-right">Shipment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <div className="px-4 py-8 text-center">
                    <PackageOpen
                      aria-hidden="true"
                      className="mx-auto size-8 text-muted-foreground"
                    />
                    <h2 className="mt-3 font-semibold">No sales found</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Try another filter or check back when you receive an order.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              sales.data.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell>
                    <div className="min-w-48">
                      <p className="font-semibold">{sale.listingSnapshot.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {sale.orderNumber} · {sale.listingSnapshot.condition}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="min-w-44 text-sm">
                      <p className="font-medium">{sale.shippingAddress.name}</p>
                      <p className="text-muted-foreground">
                        {sale.shippingAddress.phone}
                      </p>
                      <p className="text-muted-foreground">
                        {sale.shippingAddress.address},{" "}
                        {sale.shippingAddress.city}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-semibold">
                    BDT {formatOrderAmount(sale.amount)}
                  </TableCell>
                  <TableCell>
                    <PaymentStatusBadge status={sale.paymentStatus} />
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={sale.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatOrderDate(sale.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    {sale.status === "confirmed" &&
                    sale.paymentStatus === "paid" ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleShip(sale.id)}
                      >
                        {isPending ? "Updating..." : "Mark shipped"}
                      </Button>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {sale.status === "shipped" ||
                        sale.status === "delivered"
                          ? "Shipped"
                          : "—"}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {sales.pagination.totalPages > 1 && (
        <nav
          aria-label="Sales pages"
          className="flex items-center justify-end gap-2"
        >
          {sales.pagination.page > 1 && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link
                  href={pageHref(
                    status,
                    paymentStatus,
                    sales.pagination.page - 1,
                  )}
                />
              }
            >
              Previous
            </Button>
          )}
          <span className="px-2 text-sm text-muted-foreground">
            Page {sales.pagination.page} of {sales.pagination.totalPages}
          </span>
          {sales.pagination.page < sales.pagination.totalPages && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link
                  href={pageHref(
                    status,
                    paymentStatus,
                    sales.pagination.page + 1,
                  )}
                />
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
