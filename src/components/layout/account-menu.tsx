"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { LayoutDashboard, LogOut, UserRound } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getDashboardPath, isRole } from "@/lib/constants"
import { signOut, useSession } from "@/lib/auth-client"
import { toast } from "sonner"

type AccountUser = NonNullable<ReturnType<typeof useSession>["data"]>["user"]

function AccountAvatar({
  user,
  className,
}: {
  user: AccountUser
  className?: string
}) {
  const name = user.name?.trim() || user.email
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  return (
    <Avatar className={className}>
      {user.image && <AvatarImage src={user.image} alt="" />}
      <AvatarFallback>{initials || "U"}</AvatarFallback>
    </Avatar>
  )
}

export function AccountMenu({ user }: { user: AccountUser }) {
  const router = useRouter()
  const [error, setError] = useState("")
  const name = user.name?.trim() || user.email
  const role = user.role
    ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}`
    : "User"
  const dashboardHref = isRole(user.role) ? getDashboardPath(user.role) : "/dashboard"

  async function handleSignOut() {
    setError("")
    try {
      const result = await signOut()
      if (result.error) {
        const message =
          result.error.message ?? "Could not log out. Please try again."
        setError(message)
        toast.error(message)
        return
      }
      toast.success("Logged out successfully.")
      router.replace("/login")
      router.refresh()
    } catch {
      const message = "Could not connect to the server. Please try again."
      setError(message)
      toast.error(message)
    }
  }

  return (
    <details className="group relative">
      <summary
        aria-label={`Account menu for ${name}`}
        className="flex size-9 cursor-pointer list-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
      >
        <AccountAvatar user={user} className="size-9" />
      </summary>
      <div className="absolute top-full right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-lg">
        <div className="flex items-center gap-3 px-3 py-3">
          <AccountAvatar user={user} className="size-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="text-xs text-muted-foreground">{role}</p>
          </div>
        </div>
        <nav aria-label="Account" className="border-t border-border py-1.5">
          <Link
            href={dashboardHref}
            className="flex items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-muted"
          >
            <LayoutDashboard aria-hidden="true" size={16} />
            Dashboard
          </Link>
          <Link
            href="/profile"
            className="flex items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-muted"
          >
            <UserRound aria-hidden="true" size={16} />
            Profile Settings
          </Link>
        </nav>
        <div className="border-t border-border py-1.5">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
          >
            <LogOut aria-hidden="true" size={16} />
            Logout
          </button>
          {error && (
            <p role="alert" className="px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
    </details>
  )
}
