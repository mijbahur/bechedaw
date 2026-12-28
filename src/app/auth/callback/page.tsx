"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"
import { safeReturnPath } from "@/lib/core/safe-return-path"
import { toast } from "sonner"

export default function AuthCallbackPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const didNotify = useRef(false)

  useEffect(() => {
    if (isPending || didNotify.current) {
      return
    }
    didNotify.current = true

    if (session) {
      toast.success("Signed in successfully.")
      const returnTo = new URLSearchParams(window.location.search).get("returnTo")
      router.replace(safeReturnPath(returnTo))
      return
    }

    toast.error("Could not complete sign in. Please try again.")
    router.replace("/login")
  }, [isPending, router, session])

  return (
    <main className="flex min-h-svh items-center justify-center">
      <p role="status" className="text-sm text-muted-foreground">
        Finishing sign in...
      </p>
    </main>
  )
}
