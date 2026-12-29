"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { editAdminCategory, saveAdminCategory } from "@/lib/action/admin-categories"
import type { AdminCategory } from "@/lib/api/admin-categories"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export function AdminCategoryForm({ category }: { category?: AdminCategory }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [name, setName] = useState(category?.name ?? "")
  const [description, setDescription] = useState(category?.description ?? "")
  const [image, setImage] = useState(category?.image ?? "")
  const [isActive, setIsActive] = useState(category?.isActive ?? true)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startTransition(async () => {
      try {
        const input = { name, description, image, isActive }
        if (category) {
          await editAdminCategory(category.id, input)
          toast.success("Category updated.")
        } else {
          await saveAdminCategory(input)
          toast.success("Category saved.")
          setName("")
          setDescription("")
          setImage("")
        }
        router.refresh()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not save category.")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4 rounded-xl border border-border bg-card p-5 sm:p-7">
      <h2 className="text-lg font-semibold">{category ? "Edit category" : "Add category"}</h2>
      <div className="space-y-2">
        <label htmlFor="categoryName" className="text-sm font-medium">Category name</label>
        <Input id="categoryName" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Sports and Outdoors" maxLength={80} required />
      </div>
      <div className="space-y-2">
        <label htmlFor="categoryDescription" className="text-sm font-medium">Description</label>
        <Textarea id="categoryDescription" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the listings that belong in this category." maxLength={500} rows={2} />
      </div>
      <div className="space-y-2">
        <label htmlFor="categoryImage" className="text-sm font-medium">Category image URL</label>
        <Input id="categoryImage" type="url" value={image} onChange={(event) => setImage(event.target.value)} placeholder="Paste image URL" />
      </div>
      <div className="space-y-2">
        <label htmlFor="categoryVisibility" className="text-sm font-medium">Visibility</label>
        <select id="categoryVisibility" value={isActive ? "active" : "inactive"} onChange={(event) => setIsActive(event.target.value === "active")} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : category ? "Save changes" : "Save category"}</Button>
    </form>
  )
}
