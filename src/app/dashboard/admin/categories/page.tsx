import { AdminCategoriesTable } from "@/components/dashboard/admin-categories-table"
import { AdminCategoryForm } from "@/components/dashboard/admin-category-form"
import Reveal from "@/components/ui/reveal"
import { getAdminCategories } from "@/lib/api/admin-categories"
import { requireRole } from "@/lib/core/server"

export default async function AdminCategoriesPage() {
  await requireRole("admin")
  const categories = await getAdminCategories()

  return (
    <main className="mx-auto max-w-7xl space-y-6">
      <Reveal>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Admin dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">
            Add category
          </h1>
        </div>
      </Reveal>

      <Reveal delay={0.08}>
        <AdminCategoryForm />
      </Reveal>

      <Reveal delay={0.16}>
        <AdminCategoriesTable categories={categories} />
      </Reveal>
    </main>
  )
}
