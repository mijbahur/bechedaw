import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PaymentStatusBadge, formatOrderAmount } from "@/components/dashboard/order-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { AdminPage, AdminTransaction } from "@/lib/api/admin-moderation"

type Filters = { q?: string; status?: string; date?: string }
function pageHref(filters: Filters, page: number) { const query = new URLSearchParams({ page: String(page) }); for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value); return `/dashboard/admin/transactions?${query}` }

export function AdminTransactionsTable({ transactions, filters }: { transactions: AdminPage<AdminTransaction>; filters: Filters }) {
  return <section className="overflow-hidden rounded-xl border bg-card">
    <div className="border-b p-3"><h2 className="px-1 text-sm font-semibold">Payment transactions</h2>
      <form action="/dashboard/admin/transactions" className="mt-2 flex flex-wrap gap-2">
        <Input name="q" defaultValue={filters.q} placeholder="Search transaction or order ID" className="h-9 min-w-56 flex-1" />
        <select name="status" defaultValue={filters.status ?? ""} aria-label="Payment status" className="h-9 rounded-lg border border-input bg-background px-3 text-sm"><option value="">Payment status</option>{["pending", "paid", "failed", "refunded"].map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}</select>
        <select name="date" defaultValue={filters.date ?? ""} aria-label="Date range" className="h-9 rounded-lg border border-input bg-background px-3 text-sm"><option value="">Date</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select><Button type="submit" size="sm" variant="outline">Apply</Button>
      </form>
    </div>
    <Table><TableHeader><TableRow><TableHead>Transaction ID</TableHead><TableHead>Order</TableHead><TableHead>Buyer</TableHead><TableHead>Seller</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
      <TableBody>{transactions.data.map((transaction) => <TableRow key={transaction.id}><TableCell className="font-semibold">{transaction.id}</TableCell><TableCell>{transaction.orderNumber}</TableCell><TableCell>{transaction.buyerName}</TableCell><TableCell>{transaction.sellerName}</TableCell><TableCell>BDT {formatOrderAmount(transaction.amount)}</TableCell><TableCell>{transaction.method === "sslcommerz" ? "SSLCommerz" : transaction.method}</TableCell><TableCell><PaymentStatusBadge status={transaction.status} /></TableCell></TableRow>)}
        {!transactions.data.length && <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No transactions found.</TableCell></TableRow>}</TableBody>
    </Table>
    <div className="flex items-center justify-between border-t p-3 text-xs text-muted-foreground"><span>Showing {transactions.data.length} records</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled>{transactions.pagination.page}</Button>{transactions.pagination.page < transactions.pagination.totalPages && <Button size="sm" variant="outline" nativeButton={false} render={<Link href={pageHref(filters, transactions.pagination.page + 1)} />}>Next <ArrowRight /></Button>}</div></div>
  </section>
}
