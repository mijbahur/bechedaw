import { AuthPageShell } from "@/components/auth/auth-page-shell"
import { SignInForm } from "@/components/auth/sign-in-form"

export default function LoginPage() {
  return (
    <AuthPageShell>
      <SignInForm />
    </AuthPageShell>
  )
}
