import type { Role } from "@/lib/constants"

const roleLabels: Record<Role, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
}

export function DashboardOverview({ role }: { role: Role }) {
  const roleLabel = roleLabels[role]

  return (
    <section className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
        {roleLabel} workspace
      </p>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        {roleLabel} dashboard
      </h1>
      <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
        Manage your Bechedaw marketplace activity from one place.
      </p>
    </section>
  )
}
