"use server"

import { getNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/api/notifications"

export async function loadNotifications(page?: number) {
  return getNotifications(page)
}

export async function readNotification(id: string) {
  await markNotificationRead(id)
}

export async function readAllNotifications() {
  await markAllNotificationsRead()
}
