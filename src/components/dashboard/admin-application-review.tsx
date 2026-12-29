"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition, type FormEvent } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import {
  approveSellerApplication,
  rejectSellerApplication,
} from "@/lib/action/admin-sellers"

export function AdminApplicationReview({
  applicationId,
  applicantName,
}: {
  applicationId: string
  applicantName: string
}) {
  const router = useRouter()
  const [reason, setReason] = useState("")
  const [approveOpen, setApproveOpen] = useState(false)
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()

  function approve() {
    setError("")
    startTransition(async () => {
      try {
        await approveSellerApplication(applicationId)
        toast.success("Seller application approved.")
        setApproveOpen(false)
        router.refresh()
      } catch (approveError) {
        const message =
          approveError instanceof Error
            ? approveError.message
            : "Could not approve this application."
        setError(message)
        toast.error(message)
      }
    })
  }

  function handleReject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    if (!reason.trim()) {
      setError("Enter a rejection reason.")
      return
    }
    startTransition(async () => {
      try {
        await rejectSellerApplication(applicationId, reason)
        toast.success("Seller application rejected.")
        router.refresh()
      } catch (rejectError) {
        const message =
          rejectError instanceof Error
            ? rejectError.message
            : "Could not reject this application."
        setError(message)
        toast.error(message)
      }
    })
  }

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Review application</h2>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          disabled={isPending}
          onClick={() => setApproveOpen(true)}
        >
          Approve application
        </Button>
        <AlertDialog
          open={approveOpen}
          onOpenChange={(nextOpen) => {
            if (!isPending) setApproveOpen(nextOpen)
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Approve {applicantName} as a seller?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Their role becomes seller with an approved seller status, and
                they will be notified.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={isPending} onClick={approve}>
                {isPending ? "Updating..." : "Approve seller"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <form onSubmit={handleReject} className="space-y-2">
        <label
          htmlFor="rejectionReason"
          className="text-sm font-medium"
        >
          Rejection reason
        </label>
        <Textarea
          id="rejectionReason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Explain why this application is rejected"
          maxLength={500}
          disabled={isPending}
        />
        <Button
          type="submit"
          variant="destructive"
          disabled={isPending}
        >
          {isPending ? "Updating..." : "Reject application"}
        </Button>
      </form>
    </section>
  )
}
