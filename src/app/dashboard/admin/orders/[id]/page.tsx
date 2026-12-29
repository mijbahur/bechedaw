import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import Reveal from "@/components/ui/reveal"
import { OrderStatusBadge, PaymentStatusBadge, formatOrderAmount, formatOrderDate } from "@/components/dashboard/order-status-badge"
import { Button } from "@/components/ui/button"
import { getBuyerOrderById } from "@/lib/api/orders"
import { requireRole } from "@/lib/core/server"

export default async function AdminOrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin")
  const { id } = await params
  const order = await getBuyerOrderById(id)
  if (!order) notFound()

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <Reveal>
        <Button variant="link" nativeButton={false} render={<Link href="/dashboard/admin/orders" />} className="h-auto p-0"><ArrowLeft /> Back to orders</Button>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Admin dashboard</p><h1 className="mt-1 text-2xl font-bold">{order.orderNumber}</h1><p className="mt-1 text-sm text-muted-foreground">Placed {formatOrderDate(order.createdAt, true)}</p></div>
          <div className="flex gap-2"><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.paymentStatus} /></div>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <section className="grid gap-5 rounded-xl border bg-card p-5 sm:grid-cols-2">
          <div><h2 className="font-semibold">Listing</h2><p className="mt-2">{order.listingSnapshot.title}</p><p className="text-sm text-muted-foreground">Order amount: BDT {formatOrderAmount(order.amount)}</p></div>
          <div><h2 className="font-semibold">Seller</h2><p className="mt-2">{order.seller?.name ?? "Seller unavailable"}</p></div>
          <div><h2 className="font-semibold">Shipping address</h2><p className="mt-2">{order.shippingAddress.name}</p><p className="text-sm text-muted-foreground">{order.shippingAddress.address}, {order.shippingAddress.city}</p><p className="text-sm text-muted-foreground">{order.shippingAddress.phone}</p></div>
          <div><h2 className="font-semibold">Order timeline</h2><ul className="mt-2 space-y-1 text-sm">{order.timeline.map((event, index) => <li key={`${event.status}-${index}`}>{event.status} · {formatOrderDate(event.at, true)}</li>)}</ul></div>
          {order.refundRequest && <div className="sm:col-span-2"><h2 className="font-semibold">Refund request · {order.refundRequest.status}</h2><p className="mt-2 text-sm text-muted-foreground">{order.refundRequest.reason}</p></div>}
        </section>
      </Reveal>
    </main>
  )
}
