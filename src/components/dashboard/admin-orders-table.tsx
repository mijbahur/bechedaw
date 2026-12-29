import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { OrderStatusBadge, PaymentStatusBadge, formatOrderAmount, formatOrderDate } from "@/components/dashboard/order-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { AdminOrdersPage } from "@/lib/api/admin-orders"

type Filters = { q?: string; status?: string; paymentStatus?: string; date?: string }

function pageHref(filters: Filters, page: number) {
  const params = new URLSearchParams({ page: String(page) })
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value)
  return `/dashboard/admin/orders?${params}`
}

export function AdminOrdersTable({ orders, filters }: { orders: AdminOrdersPage; filters: Filters }) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="border-b p-4">
        <h2 className="text-lg font-semibold">All orders</h2>
        <form action="/dashboard/admin/orders" className="mt-3 flex flex-wrap gap-2">
          <Input name="q" defaultValue={filters.q} placeholder="Search order ID or user" className="h-10 min-w-56 flex-1" />
          <select name="status" defaultValue={filters.status ?? ""} aria-label="Order status" className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="">Order status</option>
            { ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((value) => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>) }
          </select>
          <select name="paymentStatus" defaultValue={filters.paymentStatus ?? ""} aria-label="Payment status" className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="">Payment</option>
            {["unpaid", "paid", "failed", "refunded"].map((value) => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
          </select>
          <select name="date" defaultValue={filters.date ?? ""} aria-label="Date range" className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="">Any date</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
          <Button type="submit" variant="outline" size="sm">Apply</Button>
        </form>
      </div>
      <Table>
        <TableHeader><TableRow>
          <TableHead>Order ID</TableHead><TableHead>Listing</TableHead><TableHead>Amount</TableHead><TableHead>Payment</TableHead><TableHead>Order status</TableHead><TableHead>Action</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {orders.data.map((order) => <TableRow key={order.id}>
            <TableCell className="font-semibold">#{order.orderNumber}</TableCell>
            <TableCell>{order.listingTitle}</TableCell>
            <TableCell>BDT {formatOrderAmount(order.amount)}</TableCell>
            <TableCell><PaymentStatusBadge status={order.paymentStatus} /></TableCell>
            <TableCell><OrderStatusBadge status={order.status} /></TableCell>
            <TableCell><Button variant="link" nativeButton={false} render={<Link href={`/dashboard/admin/orders/${order.id}`} />} className="h-auto p-0">View order <ArrowRight /></Button></TableCell>
          </TableRow>)}
          {!orders.data.length && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No orders found.</TableCell></TableRow>}
        </TableBody>
      </Table>
      <div className="flex items-center justify-between border-t p-3 text-sm text-muted-foreground">
        <span>Showing {orders.data.length} of {orders.pagination.total} records</span>
        <div className="flex gap-2">
          {orders.pagination.page > 1 && <Button variant="outline" size="sm" nativeButton={false} render={<Link href={pageHref(filters, orders.pagination.page - 1)} />}>Previous</Button>}
          <Button variant="outline" size="sm" disabled>{orders.pagination.page}</Button>
          {orders.pagination.page < orders.pagination.totalPages && <Button variant="outline" size="sm" nativeButton={false} render={<Link href={pageHref(filters, orders.pagination.page + 1)} />}>Next <ArrowRight /></Button>}
        </div>
      </div>
    </section>
  )
}
