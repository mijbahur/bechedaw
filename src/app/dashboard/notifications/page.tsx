import Reveal from "@/components/ui/reveal"
import { NotificationInbox } from "@/components/dashboard/notification-inbox"
import { getNotifications } from "@/lib/api/notifications"

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const params = await searchParams
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page
  const page = rawPage && /^\d+$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1
  const result = await getNotifications(page)
  return <main className="mx-auto max-w-4xl space-y-6"><Reveal><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Dashboard</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Notifications</h1></div></Reveal><Reveal delay={0.08}><NotificationInbox result={result} /></Reveal></main>
}
