import Reveal from "@/components/ui/reveal"
import { AdminTransactionsTable } from "@/components/dashboard/admin-transactions-table"
import { getAdminTransactions } from "@/lib/api/admin-moderation"
import { requireRole } from "@/lib/core/server"

function first(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value }
export default async function AdminTransactionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin")
  const params = await searchParams
  const filters = { q: first(params.q), status: first(params.status), date: first(params.date) }
  const transactions = await getAdminTransactions({ ...filters, page: first(params.page) })
  return <main className="mx-auto max-w-7xl space-y-6"><Reveal><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Admin dashboard</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Manage transactions</h1></div></Reveal><Reveal delay={0.08}><AdminTransactionsTable transactions={transactions} filters={filters} /></Reveal></main>
}
