import Reveal from "@/components/ui/reveal"
import { AdminOrdersTable } from "@/components/dashboard/admin-orders-table"
import { getAdminOrders } from "@/lib/api/admin-orders"
import { requireRole } from "@/lib/core/server"

function first(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value }

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin")
  const params = await searchParams
  const filters = { q: first(params.q), status: first(params.status), paymentStatus: first(params.paymentStatus), date: first(params.date) }
  const from = filters.date === "7" || filters.date === "30" ? new Date(Date.now() - Number(filters.date) * 86_400_000).toISOString() : undefined
  const orders = await getAdminOrders({ ...filters, from, page: first(params.page) })

  return (
    <main className="mx-auto max-w-7xl space-y-6">
      <Reveal>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Admin dashboard</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Manage orders</h1>
        </div>
      </Reveal>
      <Reveal delay={0.08}><AdminOrdersTable orders={orders} filters={filters} /></Reveal>
    </main>
  )
}
