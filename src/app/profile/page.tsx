import { redirect } from "next/navigation"
import { ProfileForm } from "@/components/profile/profile-form"
import { getMyProfile } from "@/lib/api/profile"
import { getSession } from "@/lib/core/server"

export default async function ProfilePage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const profile = await getMyProfile()

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Account settings
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Your profile
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Keep your contact details current so your marketplace account is up to date.
        </p>
      </header>
      <ProfileForm profile={profile} />
    </main>
  )
}
