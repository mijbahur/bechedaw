import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { BrandLogo } from "@/components/shared/brand-logo"
import { dashboardMenus, type Role } from "@/lib/constants"

const workspaceLabels: Record<Role, string> = {
  admin: "ADMIN WORKSPACE",
  seller: "SELLER WORKSPACE",
  user: "BUYER WORKSPACE",
}

export function DashboardSidebar({
  role,
  onNavigate,
}: {
  role: Role
  onNavigate?: (href: string) => void
}) {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col px-5 py-6">
      <BrandLogo />
      <p className="mt-8 px-3 text-xs font-semibold tracking-[0.12em] text-muted-foreground">
        {workspaceLabels[role]}
      </p>

      <nav aria-label="Dashboard" className="mt-3 space-y-1">
        {dashboardMenus[role].map(({ label, href, icon: Icon }) => {
          const isOverview = href === `/dashboard/${role}`
          const isActive =
            pathname === href ||
            (isOverview && pathname === "/dashboard") ||
            (!isOverview && pathname.startsWith(`${href}/`))

          return (
            <Link
              key={href}
              href={href}
              onClick={() => onNavigate?.(href)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-muted font-semibold text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </Link>
          )
        })}
      </nav>

      <Link
        href="/"
        onClick={() => onNavigate?.("/")}
        className="mt-auto flex items-center gap-2 border-t border-border pt-5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Back to marketplace
      </Link>
    </div>
  )
}
