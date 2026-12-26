"use client"

import { useEffect } from "react"
import { useSession } from "@/lib/auth-client"

export function CurrentUserLogger() {
  const { data: session, isPending } = useSession()

  useEffect(() => {
    if (!isPending) {
      console.log("Current user:", session?.user ?? null)
    }
  }, [isPending, session?.user])

  return null
}
