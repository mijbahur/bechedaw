"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition, type FormEvent } from "react"
import { Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AdminUserActions } from "@/components/dashboard/admin-user-actions"
import { formatOrderDate } from "@/components/dashboard/order-status-badge"
import type {
  AdminSellerStatus,
  AdminUser,
  AdminUsersPage,
  AdminUserRole,
} from "@/lib/api/admin-users"

const roleLabels: Record<AdminUserRole, string> = {
  admin: "Admin",
  user: "User",
  seller: "Seller",
}

const roleStyles: Record<AdminUserRole, string> = {
  admin: "bg-primary/10 text-primary",
  user: "bg-muted text-muted-foreground",
  seller: "bg-secondary text-secondary-foreground",
}

const sellerStatusLabels: Record<AdminSellerStatus, string> = {
  pending: "Pending approval",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
}

const sellerStatusStyles: Record<AdminSellerStatus, string> = {
  pending: "bg-warning-bg text-warning-fg",
  approved: "bg-muted text-brand-forest",
  rejected: "bg-danger-bg text-destructive",
  suspended: "bg-danger-bg text-destructive",
}

type Filters = {
  search?: string
  role?: string
  banned?: string
}

function pageHref(filters: Filters, page: number) {
  const query = new URLSearchParams({ page: String(page) })
  if (filters.search) query.set("search", filters.search)
  if (filters.role) query.set("role", filters.role)
  if (filters.banned) query.set("banned", filters.banned)
  return `/dashboard/admin/users?${query.toString()}`
}

function RoleBadge({ user }: { user: AdminUser }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="outline" className={roleStyles[user.role]}>
        {roleLabels[user.role]}
      </Badge>
      {user.sellerStatus && (
        <Badge
          variant="outline"
          className={sellerStatusStyles[user.sellerStatus]}
        >
          {sellerStatusLabels[user.sellerStatus]}
        </Badge>
      )}
    </div>
  )
}

export function AdminUsersTable({
  users,
  filters,
}: {
  users: AdminUsersPage
  filters: Filters
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const hasFilters = Boolean(filters.search || filters.role || filters.banned)

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const query = new URLSearchParams()
    for (const key of ["search", "role", "banned"]) {
      const value = String(formData.get(key) ?? "").trim()
      if (value) query.set(key, value)
    }
    startTransition(() => {
      router.push(
        query.size
          ? `/dashboard/admin/users?${query.toString()}`
          : "/dashboard/admin/users",
      )
    })
  }

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Admin workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Users</h1>
        <p className="text-sm text-muted-foreground">
          Search users, review accounts, ban or unban them, and promote users
          to sellers.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          {users.pagination.total} user{users.pagination.total === 1 ? "" : "s"}
        </p>
        <form
          action="/dashboard/admin/users"
          method="get"
          onSubmit={handleFilterSubmit}
          className="flex flex-wrap items-center gap-2"
        >
          <label htmlFor="adminUserSearch" className="sr-only">
            Search users by name or email
          </label>
          <Input
            id="adminUserSearch"
            name="search"
            type="search"
            placeholder="Search name or email"
            defaultValue={filters.search ?? ""}
            className="h-9 w-full sm:w-64"
          />
          <label htmlFor="adminUserRole" className="sr-only">
            Filter users by role
          </label>
          <select
            id="adminUserRole"
            name="role"
            defaultValue={filters.role ?? ""}
            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
          >
            <option value="">All roles</option>
            {Object.entries(roleLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <label htmlFor="adminUserBanned" className="sr-only">
            Filter users by account status
          </label>
          <select
            id="adminUserBanned"
            name="banned"
            defaultValue={filters.banned ?? ""}
            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
          >
            <option value="">Any status</option>
            <option value="false">Active</option>
            <option value="true">Banned</option>
          </select>
          <Button type="submit" variant="outline" className="h-9">
            Filter
          </Button>
          {hasFilters && (
            <Link
              href="/dashboard/admin/users"
              className="text-sm font-medium text-primary hover:underline"
            >
              Clear
            </Link>
          )}
        </form>
      </div>

      <div
        aria-busy={isPending}
        className="overflow-hidden rounded-xl border border-border bg-card"
      >
        {isPending && (
          <p role="status" className="sr-only">
            Loading users
          </p>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              Array.from({ length: 5 }, (_, index) => (
                <TableRow key={index} aria-hidden="true">
                  <TableCell>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Skeleton className="h-7 w-12" />
                      <Skeleton className="h-7 w-16" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : users.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <div className="px-4 py-8 text-center">
                    <Users
                      aria-hidden="true"
                      className="mx-auto size-8 text-muted-foreground"
                    />
                    <h2 className="mt-3 font-semibold">No users found</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {hasFilters
                        ? "Try a different search or clear the filters."
                        : "New accounts will appear here."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              users.data.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="min-w-48">
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <RoleBadge user={user} />
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        user.isBanned
                          ? "bg-danger-bg text-destructive"
                          : "bg-muted text-brand-forest"
                      }
                    >
                      {user.isBanned ? "Banned" : "Active"}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatOrderDate(user.createdAt)}</TableCell>
                  <TableCell>
                    <AdminUserActions user={user} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {users.pagination.totalPages > 1 && (
        <nav aria-label="Users pages" className="flex justify-end gap-2">
          {users.pagination.page > 1 && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link href={pageHref(filters, users.pagination.page - 1)} />
              }
            >
              Previous
            </Button>
          )}
          <span className="flex items-center px-2 text-sm text-muted-foreground">
            Page {users.pagination.page} of {users.pagination.totalPages}
          </span>
          {users.pagination.page < users.pagination.totalPages && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link href={pageHref(filters, users.pagination.page + 1)} />
              }
            >
              Next
            </Button>
          )}
        </nav>
      )}
    </div>
  )
}
