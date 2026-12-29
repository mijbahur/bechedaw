import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, PackageOpen } from "lucide-react"
import Reveal from "@/components/ui/reveal"
import { OrderStatusBadge, PaymentStatusBadge, formatOrderAmount, formatOrderDate } from "@/components/dashboard/order-status-badge"
import { Button } from "@/components/ui/button"
import { PaymentButton } from "@/components/checkout/payment-button"
import { MarkDeliveredButton } from "@/components/dashboard/mark-delivered-button"
import type { BuyerOrderDetails } from "@/lib/api/orders"

const conditionLabels = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
}

export function BuyerOrderDetailsView({
  order,
}: {
  order: BuyerOrderDetails
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <Reveal>
        <header className="space-y-3">
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/dashboard/user/orders" />}
            className="h-auto p-0"
          >
            <ArrowLeft aria-hidden="true" />
            Back to my orders
          </Button>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                Order details
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                {order.orderNumber}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Placed {formatOrderDate(order.createdAt, true)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          </div>
        </header>
      </Reveal>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <Reveal className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Purchased item</h2>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row">
              <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg bg-muted sm:aspect-square sm:w-40">
                {order.listingSnapshot.image ? (
                  <Image
                    src={order.listingSnapshot.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 160px"
                    className="object-cover"
                  />
                ) : (
                  <PackageOpen
                    aria-hidden="true"
                    className="absolute inset-0 m-auto size-8 text-muted-foreground"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <h3 className="text-lg font-semibold">
                  {order.listingSnapshot.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {conditionLabels[order.listingSnapshot.condition]}
                </p>
                <p className="text-sm text-muted-foreground">
                  Snapshot price: BDT{" "}
                  {formatOrderAmount(order.listingSnapshot.price)}
                </p>
                <p className="text-lg font-bold">
                  Order amount: BDT {formatOrderAmount(order.amount)}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Order timeline</h2>
            {order.timeline.length > 0 ? (
              <ol className="mt-4 space-y-4">
                {order.timeline.map((entry, index) => (
                  <li key={`${entry.status}-${entry.at}-${index}`} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <OrderStatusBadge status={entry.status} />
                      <time
                        dateTime={entry.at}
                        className="text-xs text-muted-foreground"
                      >
                        {formatOrderDate(entry.at, true)}
                      </time>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                No order history is available yet.
              </p>
            )}
          </section>

          {order.refundRequest && (
            <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
              <h2 className="font-semibold">Refund request</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {order.refundRequest.reason}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium capitalize">
                  {order.refundRequest.status}
                </span>
                <time
                  dateTime={order.refundRequest.requestedAt}
                  className="text-xs text-muted-foreground"
                >
                  Requested{" "}
                  {formatOrderDate(order.refundRequest.requestedAt, true)}
                </time>
              </div>
            </section>
          )}
        </Reveal>

        <Reveal delay={0.08} className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Payment</h2>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">
                Payment status
              </span>
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
              <span className="font-medium">Total amount</span>
              <span className="font-bold">
                BDT {formatOrderAmount(order.amount)}
              </span>
            </div>
            {order.status === "pending" &&
              (order.paymentStatus === "unpaid" ||
                order.paymentStatus === "failed") && (
                <div className="mt-4">
                  <PaymentButton orderId={order.id} label="Pay now" />
                </div>
              )}
            {order.status === "delivered" && order.paymentStatus === "paid" && (
              <Button
                nativeButton={false}
                render={
                  <Link
                    href={`/dashboard/user/reviews?orderId=${encodeURIComponent(order.id)}`}
                  />
                }
                className="mt-4 h-10 w-full"
              >
                Leave a review
              </Button>
            )}
            {order.status === "shipped" && order.paymentStatus === "paid" && (
              <MarkDeliveredButton orderId={order.id} />
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Shipping address</h2>
            <address className="mt-3 space-y-1 text-sm not-italic text-muted-foreground">
              <p className="font-medium text-foreground">
                {order.shippingAddress.name}
              </p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.address}</p>
              <p>{order.shippingAddress.city}</p>
            </address>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Seller</h2>
            {order.seller ? (
              <div className="mt-3 space-y-1 text-sm">
                <p className="font-medium">{order.seller.name}</p>
                {order.seller.businessName && (
                  <p className="text-muted-foreground">
                    {order.seller.businessName}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Seller information is unavailable.
              </p>
            )}
          </section>
        </Reveal>
      </div>
    </div>
  )
}
