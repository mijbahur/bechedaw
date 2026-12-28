import { AuthPageShell } from "@/components/auth/auth-page-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"
import { safeReturnPath } from "@/lib/core/safe-return-path"

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const rawReturnTo = Array.isArray(params.returnTo)
    ? params.returnTo[0]
    : params.returnTo

  return (
    <AuthPageShell>
      <SignUpForm returnTo={safeReturnPath(rawReturnTo)} />
    </AuthPageShell>
  )
}
