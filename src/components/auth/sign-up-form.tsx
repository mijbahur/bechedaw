"use client"

import Link from "next/link"
import type { FormEvent } from "react"
import { useState } from "react"
import { AuthDivider, AuthSubmitButton, GoogleButton } from "@/components/auth/auth-form-parts"
import { AuthField, PasswordField } from "@/components/auth/auth-fields"
import { toast } from "sonner"

type SignUpResponse = {
  message?: string
  error?: { message?: string }
}

export function SignUpForm({ returnTo = "/" }: { returnTo?: string }) {
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const accountType = formData.get("role") === "sell" ? "seller" : "user"

    try {
      const response = await fetch("/api/auth/sign-up/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password: formData.get("password"),
          accountType,
        }),
      })
      const result = (await response.json()) as SignUpResponse

      if (!response.ok) {
        const message =
          result.message ??
          result.error?.message ??
          "Could not create your account."
        setError(message)
        toast.error(message)
        return
      }

      const message =
        accountType === "seller"
          ? "Your account is ready. Seller approval is pending."
          : "Your account is ready."
      setSuccess(message)
      toast.success(message)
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
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Create your account.
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Join the community where good things go round.
        </p>
      </div>

      <GoogleButton returnTo={returnTo} />
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Google signup creates a buyer account. Use email to register as a seller.
      </p>
      <AuthDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-foreground">
            I want to
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-3 text-sm text-foreground has-checked:border-primary has-checked:bg-muted">
              <input
                type="radio"
                name="role"
                value="buy"
                defaultChecked
                className="accent-primary"
              />
              Buy good finds
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-3 text-sm text-foreground has-checked:border-primary has-checked:bg-muted">
              <input
                type="radio"
                name="role"
                value="sell"
                className="accent-primary"
              />
              Sell my items
            </label>
          </div>
        </fieldset>

        <AuthField
          id="signup-name"
          label="Your name"
          name="name"
          placeholder="Your full name"
          autoComplete="name"
          required
        />
        <AuthField
          id="signup-email"
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <div>
          <PasswordField
            id="signup-password"
            autoComplete="new-password"
            required
            minLength={6}
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            At least 6 characters, including uppercase and lowercase letters.
          </p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="text-sm text-primary">
            {success}
          </p>
        )}
        <AuthSubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </AuthSubmitButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={
            returnTo === "/"
              ? "/login"
              : `/login?returnTo=${encodeURIComponent(returnTo)}`
          }
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
