import { AdminListingsTable } from "@/components/dashboard/admin-listings-table"
import { getAdminListings } from "@/lib/api/admin-listings"
import { requireRole } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireRole("admin")
  const params = await searchParams
  const filters = {
    q: firstValue(params.q),
    status: firstValue(params.status),
  }
  const listings = await getAdminListings({
    ...filters,
    page: firstValue(params.page),
  })

  return (
    <main className="mx-auto max-w-7xl">
      <AdminListingsTable listings={listings} filters={filters} />
    </main>
  )
}
