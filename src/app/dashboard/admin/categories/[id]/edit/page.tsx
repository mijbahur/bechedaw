import { notFound } from "next/navigation"
import { AdminCategoryForm } from "@/components/dashboard/admin-category-form"
import Reveal from "@/components/ui/reveal"
import { getAdminCategories } from "@/lib/api/admin-categories"
import { requireRole } from "@/lib/core/server"

export default async function EditAdminCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin")
  const { id } = await params
  const categories = await getAdminCategories()
  const category = categories.find((item) => item.id === id)
  if (!category) notFound()

  return (
    <main className="mx-auto max-w-7xl space-y-6">
      <Reveal>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Admin dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">Edit category</h1>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <AdminCategoryForm category={category} />
      </Reveal>
    </main>
  )
}
