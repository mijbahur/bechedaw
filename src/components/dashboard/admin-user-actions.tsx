"use client"

import Link from "next/link"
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
import { promoteUserToSeller, setUserBanned } from "@/lib/action/admin-users"
import type { AdminUser } from "@/lib/api/admin-users"

type PendingAction = "ban" | "unban" | "promote"

const dialogCopy: Record<
  PendingAction,
  { title: string; description: string; confirm: string }
> = {
  ban: {
    title: "Ban this user?",
    description:
      "Their sessions will be revoked and their approved listings hidden.",
    confirm: "Ban user",
  },
  unban: {
    title: "Unban this user?",
    description: "They will be able to sign in and buy again.",
    confirm: "Unban user",
  },
  promote: {
    title: "Promote this user to seller?",
    description: "Their role becomes seller with an approved seller status.",
    confirm: "Promote to seller",
  },
}

export function AdminUserActions({ user }: { user: AdminUser }) {
  const router = useRouter()
  const [action, setAction] = useState<PendingAction | null>(null)
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()

  function run(nextAction: PendingAction) {
    setError("")
    startTransition(async () => {
      try {
        if (nextAction === "promote") {
          await promoteUserToSeller(user.id)
          toast.success("User promoted to seller.")
        } else {
          await setUserBanned(user.id, nextAction === "ban")
          toast.success(
            nextAction === "ban" ? "User banned." : "User unbanned.",
          )
        }
        setAction(null)
        router.refresh()
      } catch (updateError) {
        const message =
          updateError instanceof Error
            ? updateError.message
            : "Could not update this user."
        setError(message)
        toast.error(message)
      }
    })
  }

  const copy = action ? dialogCopy[action] : null

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={
          <Link href={`/dashboard/admin/users/${encodeURIComponent(user.id)}`} />
        }
      >
        View
      </Button>
      {user.role === "user" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => setAction("promote")}
        >
          Promote
        </Button>
      )}
      {user.role !== "admin" && (
        <Button
          type="button"
          variant={user.isBanned ? "outline" : "destructive"}
          size="sm"
          disabled={isPending}
          onClick={() => setAction(user.isBanned ? "unban" : "ban")}
        >
          {user.isBanned ? "Unban" : "Ban"}
        </Button>
      )}
      <AlertDialog
        open={action !== null}
        onOpenChange={(nextOpen) => {
          if (!isPending && !nextOpen) {
            setAction(null)
            setError("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {copy?.description}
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
              variant={action === "ban" ? "destructive" : "default"}
              disabled={isPending}
              onClick={() => {
                if (action) run(action)
              }}
            >
              {isPending ? "Updating..." : copy?.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
