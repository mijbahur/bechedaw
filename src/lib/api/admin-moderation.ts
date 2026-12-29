import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"
import type { PaymentStatus } from "@/lib/api/orders"

export type AdminTransaction = { id: string; orderNumber: string; buyerName: string; sellerName: string; amount: number; method: string; status: PaymentStatus; createdAt: string }
export type AdminReview = { id: string; reviewerName: string; sellerName: string; comment: string; rating: number; createdAt: string }
export type AdminPage<T> = { data: T[]; pagination: { page: number; limit: number; total: number; totalPages: number } }

async function readPage<T>(url: string, readItem: (item: unknown) => T): Promise<AdminPage<T>> {
  const response = await authFetch(url)
  const result: unknown = await readApiJson(response)
  if (!response.ok || typeof result !== "object" || result === null || !("data" in result) || !Array.isArray(result.data) || !("pagination" in result) || typeof result.pagination !== "object" || result.pagination === null) throw new Error("Could not load admin records.")
  const p = result.pagination
  if (!("page" in p) || typeof p.page !== "number" || !("limit" in p) || typeof p.limit !== "number" || !("total" in p) || typeof p.total !== "number" || !("totalPages" in p) || typeof p.totalPages !== "number") throw new Error("The pagination response was not valid.")
  return { data: result.data.map(readItem), pagination: { page: p.page, limit: p.limit, total: p.total, totalPages: p.totalPages } }
}

function stringField(item: Record<string, unknown>, key: string) {
  if (typeof item[key] !== "string") throw new Error("The admin record response was not valid.")
  return item[key] as string
}

export async function getAdminTransactions(filters: { q?: string; status?: string; date?: string; page?: string }) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value)
  return readPage(`${getApiUrl(apiPaths.adminTransactions)}?${query}`, (value): AdminTransaction => {
    if (typeof value !== "object" || value === null) throw new Error("Invalid transaction.")
    const item = value as Record<string, unknown>
    const status = stringField(item, "status")
    if (!["pending", "paid", "failed", "refunded"].includes(status) || typeof item.amount !== "number") throw new Error("Invalid transaction.")
    return { id: stringField(item, "transactionId"), orderNumber: stringField(item, "orderNumber"), buyerName: stringField(item, "buyerName"), sellerName: stringField(item, "sellerName"), amount: item.amount, method: stringField(item, "method"), status: status as PaymentStatus, createdAt: stringField(item, "createdAt") }
  })
}

export async function getAdminReviews(filters: { q?: string; rating?: string; page?: string }) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value)
  return readPage(`${getApiUrl(apiPaths.adminReviews)}?${query}`, (value): AdminReview => {
    if (typeof value !== "object" || value === null) throw new Error("Invalid review.")
    const item = value as Record<string, unknown>
    if (typeof item.rating !== "number") throw new Error("Invalid review.")
    return { id: stringField(item, "id"), reviewerName: stringField(item, "reviewerName"), sellerName: stringField(item, "sellerName"), comment: stringField(item, "comment"), rating: item.rating, createdAt: stringField(item, "createdAt") }
  })
}

export function deleteAdminReview(id: string) {
  return protectedMutation(`${getApiUrl(apiPaths.adminReviews)}/${id}`, "DELETE")
}
