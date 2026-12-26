"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"

export default function AuthCallbackPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  useEffect(() => {
    if (isPending) {
      return
    }

    if (session) {
      router.replace("/")
      return
    }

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
