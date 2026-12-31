import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"

export type NotificationItem = {
  id: string
  type: string
  title: string
  message: string
  link?: string
  isRead: boolean
  createdAt: string
}

export type NotificationsResult = {
  data: NotificationItem[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
  unreadCount: number
}

export async function getNotifications(page = 1): Promise<NotificationsResult> {
  const response = await authFetch(`${getApiUrl(apiPaths.notifications)}?page=${page}&limit=10`, { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok || typeof result !== "object" || result === null || !("data" in result) || !Array.isArray(result.data) || !("pagination" in result) || typeof result.pagination !== "object" || result.pagination === null || !("unreadCount" in result) || typeof result.unreadCount !== "number") throw new Error("Could not load notifications.")
  const pagination = result.pagination
  if (!("page" in pagination) || typeof pagination.page !== "number" || !("limit" in pagination) || typeof pagination.limit !== "number" || !("total" in pagination) || typeof pagination.total !== "number" || !("totalPages" in pagination) || typeof pagination.totalPages !== "number") throw new Error("Invalid notifications response.")
  const data = result.data.map((item: unknown): NotificationItem => {
    if (typeof item !== "object" || item === null || !("id" in item) || typeof item.id !== "string" || !("type" in item) || typeof item.type !== "string" || !("title" in item) || typeof item.title !== "string" || !("message" in item) || typeof item.message !== "string" || !("isRead" in item) || typeof item.isRead !== "boolean" || !("createdAt" in item) || typeof item.createdAt !== "string" || ("link" in item && typeof item.link !== "string")) throw new Error("Invalid notification.")
    const link = "link" in item && typeof item.link === "string" ? item.link : undefined
    return { id: item.id, type: item.type, title: item.title, message: item.message, ...(link ? { link } : {}), isRead: item.isRead, createdAt: item.createdAt }
  })
  return { data, pagination: { page: pagination.page, limit: pagination.limit, total: pagination.total, totalPages: pagination.totalPages }, unreadCount: result.unreadCount }
}

export async function markNotificationRead(id: string) {
  await protectedMutation(`${getApiUrl(apiPaths.notifications)}/${id}/read`, "PATCH")
}

export async function markAllNotificationsRead() {
  await protectedMutation(`${getApiUrl(apiPaths.notifications)}/read-all`, "PATCH")
}
