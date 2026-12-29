"use client"

import Link from "next/link"
import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { readAllNotifications, readNotification } from "@/lib/action/notifications"
import type { NotificationsResult } from "@/lib/api/notifications"

export function NotificationInbox({ result }: { result: NotificationsResult }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  function markAll() {
    startTransition(async () => {
      try { await readAllNotifications(); toast.success("Notifications marked as read."); router.refresh() }
      catch { toast.error("Could not mark notifications as read.") }
    })
  }
  function markOne(id: string, isRead: boolean) {
    if (isRead) return
    startTransition(async () => {
      try { await readNotification(id); router.refresh() }
      catch { toast.error("Could not mark notification as read.") }
    })
  }
  return <section className="overflow-hidden rounded-xl border bg-card">
    <header className="flex items-center justify-between border-b p-4"><div><h2 className="font-semibold">All notifications</h2><p className="text-sm text-muted-foreground">{result.unreadCount} unread</p></div><Button variant="outline" size="sm" disabled={!result.unreadCount || pending} onClick={markAll}>Mark all read</Button></header>
    {result.data.length ? <ul className="divide-y">{result.data.map((item) => <li key={item.id} className={item.isRead ? "" : "bg-primary/5"}>{item.link ? <Link href={item.link} onClick={() => markOne(item.id, item.isRead)} className="block p-4 hover:bg-muted"><p className="font-medium">{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.message}</p><time className="mt-2 block text-xs text-muted-foreground">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.createdAt))}</time></Link> : <div className="p-4"><p className="font-medium">{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.message}</p></div>}</li>)}</ul> : <p className="p-6 text-sm text-muted-foreground">You’re all caught up.</p>}
    <footer className="flex items-center justify-between border-t p-3 text-sm text-muted-foreground"><span>{result.pagination.total} notifications</span><div className="flex gap-2">{result.pagination.page > 1 && <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/dashboard/notifications?page=${result.pagination.page - 1}`} />}>Previous</Button>}<Button variant="outline" size="sm" disabled>{result.pagination.page}</Button>{result.pagination.page < result.pagination.totalPages && <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/dashboard/notifications?page=${result.pagination.page + 1}`} />}>Next</Button>}</div></footer>
  </section>
}
