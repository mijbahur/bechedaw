"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { removeAdminCategory } from "@/lib/action/admin-categories"
import type { AdminCategory } from "@/lib/api/admin-categories"

export function AdminCategoriesTable({ categories }: { categories: AdminCategory[] }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const [pending, startTransition] = useTransition()
  const [categoryToDelete, setCategoryToDelete] = useState<AdminCategory | null>(null)
  const visible = useMemo(() => categories.filter((category) =>
    category.name.toLowerCase().includes(query.toLowerCase()) &&
    (status === "all" || (status === "active") === category.isActive)
  ), [categories, query, status])

  function remove() {
    if (!categoryToDelete) return
    startTransition(async () => {
      try {
        await removeAdminCategory(categoryToDelete.id)
        toast.success("Category deleted.")
        setCategoryToDelete(null)
        router.refresh()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not delete category.")
      }
    })
  }

  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <div className="border-b p-3">
        <h2 className="px-1 text-sm font-semibold">Categories</h2>
        <div className="mt-2 flex gap-2">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search categories" aria-label="Search categories" className="h-9" />
          <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="all">Status: All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Listings</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((category) => (
            <TableRow key={category.id}>
              <TableCell className="font-medium">{category.name}</TableCell>
              <TableCell className="max-w-sm text-muted-foreground">{category.description || "—"}</TableCell>
              <TableCell>{category.listingCount.toLocaleString()}</TableCell>
              <TableCell><Badge className={category.isActive ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}>{category.isActive ? "Active" : "Inactive"}</Badge></TableCell>
              <TableCell className="whitespace-nowrap">
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={pending} onClick={() => router.push(`/dashboard/admin/categories/${category.id}/edit`)}>Edit</Button>
                  {!category.isActive && <Button variant="destructive" size="sm" disabled={pending} onClick={() => setCategoryToDelete(category)}>Delete</Button>}
                </div>
              </TableCell>
            </TableRow>
          ))}
          {!visible.length && <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No categories found.</TableCell></TableRow>}
        </TableBody>
      </Table>
      <AlertDialog open={categoryToDelete !== null} onOpenChange={(open) => { if (!open && !pending) setCategoryToDelete(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
            <AlertDialogDescription>
              Delete {categoryToDelete?.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={pending} onClick={remove}>
              {pending ? "Deleting..." : "Delete category"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
