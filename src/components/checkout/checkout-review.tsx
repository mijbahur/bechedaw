import Image from "next/image"
import Link from "next/link"
import { LockKeyhole, PackageOpen, ShieldCheck } from "lucide-react"
import Reveal from "@/components/ui/reveal"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  formatOrderAmount,
} from "@/components/dashboard/order-status-badge"
import { Button } from "@/components/ui/button"
import type { BuyerOrderDetails } from "@/lib/api/orders"

export function CheckoutReview({ order }: { order: BuyerOrderDetails }) {
  const canPay =
    order.status === "pending" && order.paymentStatus === "unpaid"

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Reveal>
        <header className="space-y-2">
          <Link
            href="/dashboard/user/orders"
            className="text-sm font-medium text-primary hover:underline"
          >
            Back to my orders
          </Link>
          <p className="pt-3 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Secure checkout
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Review your order
          </h1>
          <p className="text-sm text-muted-foreground">
            Confirm the order details before continuing to payment.
          </p>
        </header>
      </Reveal>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <Reveal className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Order {order.orderNumber}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Review the item and delivery address.
                </p>
              </div>
              <div className="flex gap-2">
                <OrderStatusBadge status={order.status} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row">
              <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg bg-muted sm:aspect-square sm:w-36">
                {order.listingSnapshot.image && (
                  <Image
                    src={order.listingSnapshot.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 144px"
                    className="object-cover"
                  />
                )}
                {!order.listingSnapshot.image && (
                  <PackageOpen
                    aria-hidden="true"
                    className="absolute inset-0 m-auto size-8 text-muted-foreground"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">
                  {order.listingSnapshot.title}
                </h3>
                <p className="mt-1 text-sm capitalize text-muted-foreground">
                  {order.listingSnapshot.condition.replace("-", " ")}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  Order number: {order.orderNumber}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck
                aria-hidden="true"
                className="size-5 text-primary"
              />
              <h2 className="font-semibold">Delivery address</h2>
            </div>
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
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-primary">
                <LockKeyhole aria-hidden="true" className="size-5" />
              </div>
              <div>
                <h2 className="font-semibold">Payment method</h2>
                <p className="text-sm text-muted-foreground">
                  SSLCommerz secure online payment
                </p>
              </div>
            </div>
            <p className="mt-4 rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">
              You will enter your payment details on the secure SSLCommerz
              checkout page when the sandbox integration is enabled.
            </p>
          </section>
        </Reveal>

        <Reveal delay={0.08}>
          <aside className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Order amount</span>
              <span>BDT {formatOrderAmount(order.amount)}</span>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-4">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-bold">
                BDT {formatOrderAmount(order.amount)}
              </span>
            </div>
            {canPay ? (
              <>
                <Button type="button" disabled className="h-11 w-full">
                  Continue to SSLCommerz
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Sandbox payment will be available after payment integration.
                </p>
              </>
            ) : (
              <p className="rounded-lg bg-warning-bg p-3 text-sm text-warning-fg">
                This order is not awaiting payment.
              </p>
            )}
          </aside>
        </Reveal>
      </div>
    </main>
  )
}
