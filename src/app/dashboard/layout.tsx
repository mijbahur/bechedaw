"use client"

import { LoaderCircle, Menu } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { AccountMenu } from "@/components/layout/account-menu"
import { NotificationBell } from "@/components/layout/notification-bell"
import { DashboardLoading } from "@/components/layout/dashboard-loading"
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { useSession } from "@/lib/auth-client"
import { getDashboardPath, isRole } from "@/lib/constants"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [navigationFromPath, setNavigationFromPath] = useState<string | null>(
    null,
  )
  const isNavigating = navigationFromPath === pathname

  function handleDashboardNavigate(href: string) {
    setMenuOpen(false)
    if (href !== pathname) {
      setNavigationFromPath(pathname)
    }
  }

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login")
    }
  }, [isPending, router, session])

  useEffect(() => {
    if (isPending || !session || !isRole(session.user.role)) {
      return
    }

    const routeRole = pathname.split("/")[2]
    const canAccessSellerApplication =
      pathname === "/dashboard/user/become-seller" &&
      session.user.role === "seller" &&
      (session.user.sellerStatus === "pending" ||
        session.user.sellerStatus === "rejected")
    const canAccessBuyerPages =
      session.user.role === "seller" &&
      session.user.sellerStatus === "approved" &&
      (pathname === "/dashboard/user/orders" ||
        pathname.startsWith("/dashboard/user/orders/") ||
        pathname === "/dashboard/user/reviews" ||
        pathname === "/dashboard/user/wishlist")

    if (
      isRole(routeRole) &&
      routeRole !== session.user.role &&
      !canAccessSellerApplication &&
      !canAccessBuyerPages
    ) {
      router.replace(getDashboardPath(session.user.role))
    }
  }, [isPending, pathname, router, session])

  if (isPending || !session) {
    return <DashboardLoading />
  }

  const role = session.user.role
  if (!isRole(role)) {
    return (
      <main className="p-6">
        <p role="alert" className="text-sm text-destructive">
          Your account role is missing. Please sign in again.
        </p>
      </main>
    )
  }

  const displayName = session.user.name?.trim() || session.user.email

  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-svh border-r border-border bg-card lg:block">
        <DashboardSidebar role={role} onNavigate={handleDashboardNavigate} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Open dashboard menu"
                  />
                }
              >
                <Menu aria-hidden="true" />
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetTitle className="sr-only">
                  Dashboard navigation
                </SheetTitle>
                <DashboardSidebar
                  role={role}
                  onNavigate={handleDashboardNavigate}
                />
              </SheetContent>
            </Sheet>
            <span className="text-sm capitalize text-muted-foreground">
              {role === "user" ? "User" : role} workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NotificationBell />
            <span className="hidden text-sm sm:block">{displayName}</span>
            <AccountMenu user={session.user} />
          </div>
        </header>

        <main className="p-4 sm:p-8">{children}</main>
      </div>
      {isNavigating && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 grid place-items-center bg-background/65 backdrop-blur-[2px]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 text-sm font-medium text-foreground shadow-lg">
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
            Loading...
          </div>
        </div>
      )}
    </div>
  )
}
