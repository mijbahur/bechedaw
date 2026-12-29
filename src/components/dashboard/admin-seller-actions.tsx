"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { suspendSeller } from "@/lib/action/admin-sellers"
import type { AdminSeller } from "@/lib/api/admin-sellers"

export function AdminSellerActions({
  seller,
}: {
  seller: Pick<AdminSeller, "id" | "sellerStatus" | "name">
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()

  if (
    seller.sellerStatus !== "approved" &&
    seller.sellerStatus !== "suspended"
  ) {
    return null
  }

  const isSuspended = seller.sellerStatus === "suspended"

  function handleConfirm() {
    setError("")
    startTransition(async () => {
      try {
        await suspendSeller(seller.id, !isSuspended)
        toast.success(
          isSuspended ? "Seller reinstated." : "Seller suspended.",
        )
        setOpen(false)
        router.refresh()
      } catch (updateError) {
        const message =
          updateError instanceof Error
            ? updateError.message
            : "Could not update this seller."
        setError(message)
        toast.error(message)
      }
    })
  }

  return (
    <>
      <Button
        type="button"
        variant={isSuspended ? "outline" : "destructive"}
        size="sm"
        disabled={isPending}
        onClick={() => setOpen(true)}
      >
        {isSuspended ? "Reinstate" : "Suspend"}
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!isPending) {
            setOpen(nextOpen)
            if (!nextOpen) setError("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isSuspended
                ? `Reinstate ${seller.name}?`
                : `Suspend ${seller.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isSuspended
                ? "Their suspended listings will become public again."
                : "Their approved listings will be hidden until they are reinstated."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={isSuspended ? "default" : "destructive"}
              disabled={isPending}
              onClick={handleConfirm}
            >
              {isPending
                ? "Updating..."
                : isSuspended
                  ? "Reinstate seller"
                  : "Suspend seller"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
