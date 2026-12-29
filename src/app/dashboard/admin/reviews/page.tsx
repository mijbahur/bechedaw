import Reveal from "@/components/ui/reveal"
import { AdminReviewsTable } from "@/components/dashboard/admin-reviews-table"
import { getAdminReviews } from "@/lib/api/admin-moderation"
import { requireRole } from "@/lib/core/server"

function first(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value }
export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin")
  const params = await searchParams
  const filters = { q: first(params.q), rating: first(params.rating) }
  const reviews = await getAdminReviews({ ...filters, page: first(params.page) })
  return <main className="mx-auto max-w-7xl space-y-6"><Reveal><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Admin dashboard</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Manage reviews</h1></div></Reveal><Reveal delay={0.08}><AdminReviewsTable reviews={reviews} filters={filters} /></Reveal></main>
}
