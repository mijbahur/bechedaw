"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"

export default function BecomeSellerError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="mx-auto max-w-3xl space-y-4 rounded-xl border border-border bg-card p-6">
      <div>
        <h1 className="text-xl font-semibold">Could not load your application</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please try again. Your application details have not been changed.
        </p>
      </div>
      <Button type="button" variant="outline" onClick={reset}>
        Try again
      </Button>
    </section>
  )
}
