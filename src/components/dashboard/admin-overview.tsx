import Link from "next/link"
import { ArrowRight, CircleDollarSign, ClipboardList, Layers3, Store, Users } from "lucide-react"
import Reveal from "@/components/ui/reveal"
import { DashboardMetricGrid, DashboardOverview } from "@/components/dashboard/dashboard-overview"
import type { AdminDashboard } from "@/lib/api/dashboard"

const formatCount = (value: number) => new Intl.NumberFormat("en-BD").format(value)
const formatMoney = (value: number) => `BDT ${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(value)}`

function MonthlyChart({ title, entries }: { title: string; entries: { month: string; count: number }[] }) {
  const max = Math.max(1, ...entries.map((entry) => entry.count))
  return <section className="rounded-xl border border-border bg-card p-5">
    <h2 className="font-semibold">{title}</h2>
    {entries.length ? <div className="mt-5 flex h-36 items-end gap-2 sm:gap-3">
      {entries.map((entry) => <div key={entry.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
        <span className="text-xs text-muted-foreground">{entry.count}</span>
        <div className="w-full max-w-10 rounded-t bg-primary/80" style={{ height: `${Math.max(4, (entry.count / max) * 100)}%` }} />
        <span className="text-[10px] text-muted-foreground">{entry.month.slice(5)}</span>
      </div>)}
    </div> : <p className="mt-6 text-sm text-muted-foreground">No activity yet.</p>}
  </section>
}

export function AdminOverview({ dashboard }: { dashboard: AdminDashboard }) {
  const metrics = [
    { label: "Users", value: formatCount(dashboard.users), description: <span className="inline-flex items-center gap-1"><Users className="size-3" />Marketplace accounts</span> },
    { label: "Sellers", value: formatCount(dashboard.sellers), description: <span className="inline-flex items-center gap-1"><Store className="size-3" />{formatCount(dashboard.pendingSellerApplications)} applications pending</span> },
    { label: "Listings", value: formatCount(dashboard.listings.active + dashboard.listings.pending + dashboard.listings.sold), description: <span className="inline-flex items-center gap-1"><Layers3 className="size-3" />{dashboard.listings.active} active · {dashboard.listings.pending} pending · {dashboard.listings.sold} sold</span> },
    { label: "Orders", value: formatCount(dashboard.orders), description: <span className="inline-flex items-center gap-1"><ClipboardList className="size-3" />All marketplace orders</span> },
    { label: "Revenue", value: formatMoney(dashboard.revenue), description: <span className="inline-flex items-center gap-1"><CircleDollarSign className="size-3" />Successful payments</span> },
  ]

  return <DashboardOverview role="admin">
    <DashboardMetricGrid metrics={metrics} />
    <div className="grid gap-4 lg:grid-cols-2">
      <Reveal><MonthlyChart title="Monthly listings" entries={dashboard.monthlyListings} /></Reveal>
      <Reveal delay={0.08}><MonthlyChart title="Monthly orders" entries={dashboard.monthlyOrders} /></Reveal>
    </div>
    <Reveal delay={0.12}>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold">Admin tools</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Review seller applications", "/dashboard/admin/sellers?status=pending"],
            ["Moderate listings", "/dashboard/admin/listings"],
            ["Manage orders", "/dashboard/admin/orders"],
            ["View transactions", "/dashboard/admin/transactions"],
            ["Moderate reviews", "/dashboard/admin/reviews"],
            ["Manage categories", "/dashboard/admin/categories"],
          ].map(([label, href]) => <Link key={href} href={href} className="flex items-center justify-between rounded-lg border p-3 text-sm font-medium hover:bg-muted">{label}<ArrowRight className="size-4 text-primary" /></Link>)}
        </div>
      </section>
    </Reveal>
  </DashboardOverview>
}
