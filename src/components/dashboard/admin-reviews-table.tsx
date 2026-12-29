"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { removeAdminReview } from "@/lib/action/admin-reviews"
import type { AdminPage, AdminReview } from "@/lib/api/admin-moderation"

type Filters = { q?: string; rating?: string }
function pageHref(filters: Filters, page: number) { const query = new URLSearchParams({ page: String(page) }); for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value); return `/dashboard/admin/reviews?${query}` }

export function AdminReviewsTable({ reviews, filters }: { reviews: AdminPage<AdminReview>; filters: Filters }) {
  const [selected, setSelected] = useState<AdminReview | null>(null)
  const [pending, startTransition] = useTransition()
  function remove() {
    if (!selected) return
    startTransition(async () => {
      try {
        await removeAdminReview(selected.id)
        toast.success("Review removed.")
        setSelected(null)
      } catch (error) { toast.error(error instanceof Error ? error.message : "Could not remove review.") }
    })
  }
  return <section className="overflow-hidden rounded-xl border bg-card">
    <div className="border-b p-3"><h2 className="px-1 text-sm font-semibold">Review moderation</h2>
      <form action="/dashboard/admin/reviews" className="mt-2 flex gap-2"><Input name="q" defaultValue={filters.q} placeholder="Search reviewer or seller" className="h-9 min-w-48 flex-1" /><select name="rating" defaultValue={filters.rating ?? ""} aria-label="Rating" className="h-9 rounded-lg border border-input bg-background px-3 text-sm"><option value="">Rating</option>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}</select><Button type="submit" size="sm" variant="outline">Apply</Button></form>
    </div>
    <Table><TableHeader><TableRow><TableHead>Reviewer</TableHead><TableHead>Seller</TableHead><TableHead>Comment</TableHead><TableHead>Rating</TableHead><TableHead>Date</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
      <TableBody>{reviews.data.map((review) => <TableRow key={review.id}><TableCell className="font-semibold">{review.reviewerName}</TableCell><TableCell>{review.sellerName}</TableCell><TableCell className="max-w-xs">{review.comment}</TableCell><TableCell>{review.rating} / 5</TableCell><TableCell>{new Intl.DateTimeFormat("en-BD", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(review.createdAt))}</TableCell><TableCell className="whitespace-nowrap"><details className="inline-block"><summary className="cursor-pointer text-sm text-primary">View</summary><p className="absolute z-10 mt-1 max-w-xs rounded-md border bg-popover p-3 text-sm shadow-md">{review.comment}</p></details><Button variant="link" size="sm" className="text-destructive" onClick={() => setSelected(review)}>Remove</Button></TableCell></TableRow>)}
        {!reviews.data.length && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No reviews found.</TableCell></TableRow>}</TableBody>
    </Table>
    <div className="flex items-center justify-between border-t p-3 text-xs text-muted-foreground"><span>Showing {reviews.data.length} records</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled>{reviews.pagination.page}</Button>{reviews.pagination.page < reviews.pagination.totalPages && <Button size="sm" variant="outline" nativeButton={false} render={<Link href={pageHref(filters, reviews.pagination.page + 1)} />}>Next <ArrowRight /></Button>}</div></div>
    <AlertDialog open={selected !== null} onOpenChange={(open) => { if (!open && !pending) setSelected(null) }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Remove this review?</AlertDialogTitle><AlertDialogDescription>This review will be removed from the marketplace and the seller rating will be recalculated.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={pending} onClick={remove}>{pending ? "Removing..." : "Remove review"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section>
}
