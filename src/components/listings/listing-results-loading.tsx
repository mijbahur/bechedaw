import { Spinner } from "@/components/ui/spinner"

export function ListingResultsLoading() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/30 backdrop-blur-xs"
    >
      <Spinner className="size-8 text-primary" />
    </div>
  )
}
