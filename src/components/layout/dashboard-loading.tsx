import { Skeleton } from "@/components/ui/skeleton"

export function DashboardLoading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto min-h-[50svh] max-w-7xl space-y-8 px-4 py-8 sm:px-6"
    >
      <p role="status" className="sr-only">
        Loading dashboard...
      </p>
      <div aria-hidden="true" className="space-y-8">
        <Skeleton className="h-7 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border bg-card p-4"
            >
              <Skeleton className="h-3 w-2/5" />
              <Skeleton className="h-7 w-3/5" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          ))}
        </div>
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      </div>
    </main>
  )
}
