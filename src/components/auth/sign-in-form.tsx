"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import type { FormEvent } from "react"
import { useState } from "react"
import { AuthDivider, AuthSubmitButton, GoogleButton } from "@/components/auth/auth-form-parts"
import { AuthField, PasswordField } from "@/components/auth/auth-fields"
import { signIn } from "@/lib/auth-client"
import { toast } from "sonner"

export function SignInForm({ returnTo = "/" }: { returnTo?: string }) {
  const router = useRouter()
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    try {
      const result = await signIn.email({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
      })

      if (result.error) {
        const message =
          result.error.message ?? "Could not sign in. Check your credentials."
        setError(message)
        toast.error(message)
        return
      }

      toast.success("Signed in successfully.")
      router.replace(returnTo)
      router.refresh()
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
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Welcome back.
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Sign in to find your next good thing.
        </p>
      </div>

      <GoogleButton returnTo={returnTo} />
      <AuthDivider />

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          id="signin-email"
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <PasswordField
          id="signin-password"
          autoComplete="current-password"
          required
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AuthSubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in"}
        </AuthSubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Bechedaw?{" "}
        <Link
          href={
            returnTo === "/"
              ? "/register"
              : `/register?returnTo=${encodeURIComponent(returnTo)}`
          }
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
