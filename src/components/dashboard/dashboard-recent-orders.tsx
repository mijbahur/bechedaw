import Link from "next/link"
import { OrderStatusBadge, PaymentStatusBadge, formatOrderAmount, formatOrderDate } from "@/components/dashboard/order-status-badge"
import Reveal from "@/components/ui/reveal"
import type { DashboardOrder } from "@/lib/api/dashboard"

export function DashboardRecentOrders({
  orders,
  href,
  emptyMessage,
}: {
  orders: DashboardOrder[]
  href: string
  emptyMessage: string
}) {
  return (
    <Reveal delay={0.12}>
      <section className="h-full rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-semibold">Recent orders</h2>
          <Link
            href={href}
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {order.listingSnapshot.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {order.orderNumber} · {formatOrderDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    BDT {formatOrderAmount(order.amount)}
                  </span>
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Reveal>
  )
}
