import { AdminOverview } from "@/components/dashboard/admin-overview"
import { getAdminDashboard } from "@/lib/api/dashboard"
import { requireRole } from "@/lib/core/server"

export default async function AdminDashboardPage() {
  await requireRole("admin")
  const dashboard = await getAdminDashboard()
  return <AdminOverview dashboard={dashboard} />
}
