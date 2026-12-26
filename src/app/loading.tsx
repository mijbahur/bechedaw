import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto min-h-[50svh] max-w-7xl px-4 py-8 sm:px-6"
    >
      <p role="status" className="sr-only">
        Loading page...
      </p>
      <div
        aria-hidden="true"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2 rounded-lg bg-card p-2">
            <Skeleton className="aspect-square w-full rounded-md" />
            <Skeleton className="h-2.5 w-4/5" />
            <Skeleton className="h-2.5 w-3/5" />
          </div>
        ))}
      </div>
    </main>
  )
}
