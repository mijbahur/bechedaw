"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { toast } from "sonner"
import { confirmOrderDelivery } from "@/lib/action/orders"
import { Button } from "@/components/ui/button"

export function MarkDeliveredButton({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    startTransition(async () => {
      try {
        await confirmOrderDelivery(orderId)
        toast.success("Order marked as delivered.")
        router.refresh()
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not confirm order delivery.",
        )
      }
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isPending}
      onClick={handleClick}
      className="mt-4 h-10 w-full"
    >
      {isPending ? "Updating..." : "Mark as delivered"}
    </Button>
  )
}
