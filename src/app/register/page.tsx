import { AuthPageShell } from "@/components/auth/auth-page-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"

export default function RegisterPage() {
  return (
    <AuthPageShell>
      <SignUpForm />
    </AuthPageShell>
  )
}
