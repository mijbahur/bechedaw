import {
  BadgeDollarSign,
  ClipboardList,
  CreditCard,
  Heart,
  LayoutDashboard,
  Package,
  Plus,
  ShoppingBag,
  Star,
  Store,
  Tags,
  UserRound,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export type Role = "admin" | "seller" | "user"

export function isRole(value: unknown): value is Role {
  return value === "admin" || value === "seller" || value === "user"
}

export function getDashboardPath(role: Role) {
  return `/dashboard/${role}`
}

export function getDashboardHref(role: unknown) {
  return isRole(role) ? getDashboardPath(role) : "/dashboard"
}

export type MenuItem = {
  label: string
  href: string
  icon: LucideIcon
}

export const dashboardMenus: Record<Role, MenuItem[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Sellers", href: "/dashboard/admin/sellers", icon: Store },
    { label: "Listings", href: "/dashboard/admin/listings", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
    { label: "Profile", href: "/profile", icon: UserRound },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "Listings", href: "/dashboard/seller/listings", icon: Package },
    {
      label: "Create listing",
      href: "/dashboard/seller/listings/create",
      icon: Plus,
    },
    { label: "Sales", href: "/dashboard/seller/sales", icon: BadgeDollarSign },
    {
      label: "Purchases",
      href: "/dashboard/seller/purchases",
      icon: ShoppingBag,
    },
    {
      label: "Wishlist",
      href: "/dashboard/user/wishlist",
      icon: Heart,
    },
    { label: "Profile", href: "/profile", icon: UserRound },
  ],
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    {
      label: "Wishlist",
      href: "/dashboard/user/wishlist",
      icon: Heart,
    },
    { label: "Orders", href: "/dashboard/user/orders", icon: ClipboardList },
    { label: "Reviews", href: "/dashboard/user/reviews", icon: Star },
    {
      label: "Become a seller",
      href: "/dashboard/user/become-seller",
      icon: Store,
    },
    { label: "Profile", href: "/profile", icon: UserRound },
  ],
}

export const dashboardPaths = {
  user: {
    wishlist: "/dashboard/user/wishlist",
    orderDetails: (orderId: string) =>
      `/dashboard/user/orders/${encodeURIComponent(orderId)}`,
  },
  seller: {
    editListing: (listingId: string) =>
      `/dashboard/seller/listings/${encodeURIComponent(listingId)}/edit`,
  },
}
