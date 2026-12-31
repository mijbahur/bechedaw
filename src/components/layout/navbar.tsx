"use client"

import { LayoutDashboard, Menu, Search, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { AccountMenu } from "@/components/layout/account-menu"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { BrandLogo } from "@/components/shared/brand-logo"
import { Button } from "@/components/ui/button"
import { useSession } from "@/lib/auth-client"
import { getDashboardHref } from "@/lib/constants"

const links = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: session, isPending } = useSession()
  const dashboardHref = getDashboardHref(session?.user.role)

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-14.5 max-w-360 items-center justify-between px-6 md:px-12 xl:px-20">
        <BrandLogo />

        <nav aria-label="Main navigation" className="hidden items-center gap-3 md:flex lg:gap-5">
          {links.map(({ label, href }) => {
            const isActive = pathname === href

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap text-[12px] font-semibold transition-colors hover:text-primary lg:text-[13px] ${
                  isActive ? "font-bold text-primary" : "text-foreground"
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <form action="/listings" className="relative">
            <label className="sr-only" htmlFor="navbar-search">
              Search marketplace
            </label>
            <Search
              aria-hidden="true"
              className="absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
              size={13}
            />
            <input
              id="navbar-search"
              name="q"
              type="search"
              placeholder="Search marketplace"
              className="h-9 w-36.25 rounded-lg border-0 bg-background pr-2 pl-8 text-[11px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring lg:w-41.75"
            />
          </form>
          {isPending ? (
            <span aria-hidden="true" className="size-9 animate-pulse rounded-full bg-muted" />
          ) : session?.user ? (
            <>
              <Link
                href={dashboardHref}
                aria-current={pathname.startsWith(dashboardHref) ? "page" : undefined}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <LayoutDashboard aria-hidden="true" size={14} />
                Dashboard
              </Link>
              <AccountMenu user={session.user} />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-white px-3 text-[12px] font-semibold text-foreground transition-colors hover:bg-background"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-[12px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Register
              </Link>
            </>
          )}
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          {session?.user && <AccountMenu user={session.user} />}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            className="size-9 rounded-lg text-foreground hover:bg-muted"
          >
            {menuOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-border bg-card px-6 py-4 md:hidden"
        >
          <form action="/listings" className="relative mb-4">
            <label className="sr-only" htmlFor="mobile-navbar-search">
              Search marketplace
            </label>
            <Search
              aria-hidden="true"
              className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              size={16}
            />
            <input
              id="mobile-navbar-search"
              name="q"
              type="search"
              placeholder="Search marketplace"
              className="h-10 w-full rounded-lg border border-border bg-background pr-3 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
          </form>
          <div className="flex flex-col">
            {links.map(({ label, href }) => {
              const isActive = pathname === href

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                    isActive
                      ? "bg-muted text-brand-forest dark:text-brand-forest-muted"
                      : "text-foreground hover:bg-background"
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </div>
          {!isPending && session?.user && (
            <div className="mt-4 border-t border-border pt-4">
              <Link
                href={dashboardHref}
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <LayoutDashboard aria-hidden="true" size={16} />
                Dashboard
              </Link>
            </div>
          )}
          {!isPending && !session?.user && (
            <div className="mt-4 flex gap-3 border-t border-border pt-4">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-border bg-card text-sm font-semibold text-foreground"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
