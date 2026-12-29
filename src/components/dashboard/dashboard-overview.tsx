import type { ReactNode } from "react"
import type { Role } from "@/lib/constants"
import Reveal from "@/components/ui/reveal"

const roleLabels: Record<Role, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "User",
}

export type DashboardMetric = {
  label: string
  value: string
  description: ReactNode
}

export function DashboardOverview({
  role,
  children,
}: {
  role: Role
  children?: ReactNode
}) {
  const roleLabel = roleLabels[role]

  return (
    <div className="space-y-6">
      <Reveal>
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
      </Reveal>
      {children}
    </div>
  )
}

export function DashboardMetricGrid({
  metrics,
}: {
  metrics: DashboardMetric[]
}) {
  return (
    <section
      aria-label="Dashboard summary"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric, index) => (
        <Reveal key={metric.label} delay={index * 0.05}>
          <article className="h-full rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            <p className="text-sm font-medium text-muted-foreground">
              {metric.label}
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              {metric.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {metric.description}
            </p>
          </article>
        </Reveal>
      ))}
    </section>
  )
}
