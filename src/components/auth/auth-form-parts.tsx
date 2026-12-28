"use client"

import { ArrowRight } from "lucide-react"
import { useState } from "react"
import { signIn } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function GoogleButton({ returnTo = "/" }: { returnTo?: string }) {
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleClick() {
    setError("")
    setIsSubmitting(true)

    try {
      const callbackUrl = new URL("/auth/callback", window.location.origin)
      callbackUrl.searchParams.set("returnTo", returnTo)
      const result = await signIn.social({
        provider: "google",
        callbackURL: callbackUrl.toString(),
      })

      if (result.error) {
        const message =
          result.error.message ?? "Could not start Google sign-in."
        setError(message)
        toast.error(message)
      }
    } catch {
      const message = "Could not connect to the server. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        disabled={isSubmitting}
        onClick={handleClick}
        className="h-11 w-full justify-center gap-2.5 rounded-lg border-border bg-card font-semibold text-foreground hover:bg-background"
      >
        <span aria-hidden="true" className="text-base font-bold text-primary">
          G
        </span>
        {isSubmitting ? "Connecting to Google..." : "Continue with Google"}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export function AuthDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      or continue with email
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export function AuthSubmitButton({
  children,
  disabled = false,
  type = "button",
}: {
  children: string
  disabled?: boolean
  type?: "button" | "submit"
}) {
  return (
    <Button
      type={type}
      disabled={disabled}
      className="mt-2 h-11 w-full gap-2 rounded-lg px-4 font-semibold hover:bg-primary/90"
    >
      {children}
      <ArrowRight aria-hidden="true" size={16} />
    </Button>
  )
}
