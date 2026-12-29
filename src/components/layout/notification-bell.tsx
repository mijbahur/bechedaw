"use client"

import Link from "next/link"
import { useCallback, useEffect, useState, useTransition } from "react"
import { Bell, CheckCheck } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { loadNotifications, readAllNotifications, readNotification } from "@/lib/action/notifications"
import type { NotificationItem } from "@/lib/api/notifications"

export function NotificationBell() {
  const [items, setItems] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [pending, startTransition] = useTransition()

  const refresh = useCallback(async () => {
    try {
      const result = await loadNotifications()
      setItems(result.data)
      setUnreadCount(result.unreadCount)
    } catch {
      toast.error("Could not load notifications.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  function markAllRead() {
    startTransition(async () => {
      try {
        await readAllNotifications()
        setItems((current) => current.map((item) => ({ ...item, isRead: true })))
        setUnreadCount(0)
      } catch {
        toast.error("Could not mark notifications as read.")
      }
    })
  }

  function markRead(item: NotificationItem) {
    if (item.isRead) return
    startTransition(async () => {
      try {
        await readNotification(item.id)
        setItems((current) => current.map((notification) => notification.id === item.id ? { ...notification, isRead: true } : notification))
        setUnreadCount((count) => Math.max(0, count - 1))
      } catch {
        toast.error("Could not mark notification as read.")
      }
    })
  }

  return <details className="group relative" onToggle={(event) => { if (event.currentTarget.open) void refresh() }}>
    <summary aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`} className="relative flex size-9 cursor-pointer list-none items-center justify-center rounded-lg hover:bg-muted [&::-webkit-details-marker]:hidden">
      <Bell aria-hidden="true" className="size-5" />
      {unreadCount > 0 && <span className="absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-4 text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
    </summary>
    <section className="absolute top-full right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-card shadow-lg">
      <header className="flex items-center justify-between border-b px-4 py-3"><h2 className="text-sm font-semibold">Notifications</h2><Button variant="ghost" size="sm" disabled={!unreadCount || pending} onClick={markAllRead}><CheckCheck className="size-4" />Mark all read</Button></header>
      <div className="max-h-96 overflow-y-auto">
        {loading ? <p className="p-4 text-sm text-muted-foreground">Loading notifications…</p> : !items.length ? <p className="p-4 text-sm text-muted-foreground">You’re all caught up.</p> : items.map((item) => {
          const content = <><span className="block text-sm font-medium">{item.title}</span><span className="mt-1 block text-xs text-muted-foreground">{item.message}</span><time className="mt-2 block text-[11px] text-muted-foreground">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.createdAt))}</time></>
          return item.link ? <Link key={item.id} href={item.link} onClick={() => markRead(item)} className={`block border-b px-4 py-3 last:border-b-0 hover:bg-muted ${item.isRead ? "" : "bg-primary/5"}`}>{content}</Link> : <button type="button" key={item.id} onClick={() => markRead(item)} className={`block w-full border-b px-4 py-3 text-left last:border-b-0 hover:bg-muted ${item.isRead ? "" : "bg-primary/5"}`}>{content}</button>
        })}
      </div>
      <Link href="/dashboard/notifications" className="block border-t px-4 py-3 text-center text-sm font-medium text-primary hover:bg-muted">View all notifications</Link>
    </section>
  </details>
}
