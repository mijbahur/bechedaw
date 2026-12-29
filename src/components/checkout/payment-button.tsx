"use client"

import { useTransition } from "react"
import { ArrowRight, LoaderCircle } from "lucide-react"
import { toast } from "sonner"
import { beginCheckoutPayment } from "@/app/(public)/checkout/actions"
import { Button } from "@/components/ui/button"

export function PaymentButton({
  orderId,
  label = "Continue to SSLCommerz",
}: {
  orderId: string
  label?: string
}) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    startTransition(async () => {
      try {
        const url = await beginCheckoutPayment(orderId)
        window.location.assign(url)
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not start payment.",
        )
      }
    })
  }

  return (
    <Button
      type="button"
      disabled={isPending}
      onClick={handleClick}
      aria-busy={isPending}
      className="h-11 w-full"
    >
      {isPending ? (
        <>
          <LoaderCircle aria-hidden="true" className="animate-spin" />
          Connecting to SSLCommerz
        </>
      ) : (
        <>
          {label}
          <ArrowRight aria-hidden="true" />
        </>
      )}
    </Button>
  )
}
