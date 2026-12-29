import { AdminUsersTable } from "@/components/dashboard/admin-users-table"
import { getAdminUsers } from "@/lib/api/admin-users"
import { requireRole } from "@/lib/core/server"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireRole("admin")
  const params = await searchParams
  const filters = {
    search: firstValue(params.search),
    role: firstValue(params.role),
    banned: firstValue(params.banned),
  }
  const users = await getAdminUsers({
    ...filters,
    page: firstValue(params.page),
  })

  return (
    <main className="mx-auto max-w-7xl">
      <AdminUsersTable users={users} filters={filters} />
    </main>
  )
}
