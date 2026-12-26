"use client"

import Link from "next/link"
import type { FormEvent } from "react"
import { AuthDivider, AuthSubmitButton, GoogleButton } from "@/components/auth/auth-form-parts"
import { AuthField, PasswordField } from "@/components/auth/auth-fields"

export function SignUpForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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

      <GoogleButton />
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
        />
        <AuthField
          id="signup-email"
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
        />
        <div>
          <PasswordField id="signup-password" autoComplete="new-password" />
          <p className="mt-1.5 text-xs text-muted-foreground">
            At least 6 characters, including uppercase and lowercase letters.
          </p>
        </div>
        <AuthSubmitButton>Create account</AuthSubmitButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
