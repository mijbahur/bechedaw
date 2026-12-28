import { AuthPageShell } from "@/components/auth/auth-page-shell"
import { SignInForm } from "@/components/auth/sign-in-form"
import { safeReturnPath } from "@/lib/core/safe-return-path"

export default async function LoginPage({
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
      <SignInForm returnTo={safeReturnPath(rawReturnTo)} />
    </AuthPageShell>
  )
}
