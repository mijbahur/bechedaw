import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, readApiJson } from "@/lib/core/server"
import type { OrderStatus, PaymentStatus } from "@/lib/api/orders"

export type AdminOrder = {
  id: string
  orderNumber: string
  buyerName: string
  listingTitle: string
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export type AdminOrdersPage = {
  data: AdminOrder[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

export async function getAdminOrders(filters: { q?: string; status?: string; paymentStatus?: string; from?: string; to?: string; page?: string }): Promise<AdminOrdersPage> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value)
  const response = await authFetch(`${getApiUrl(apiPaths.adminOrders)}?${query}`)
  const result: unknown = await readApiJson(response)
  if (!response.ok || typeof result !== "object" || result === null || !("data" in result) || !Array.isArray(result.data) || !("pagination" in result) || typeof result.pagination !== "object" || result.pagination === null) {
    throw new Error("Could not load admin orders.")
  }
  const data = result.data.map((item: unknown): AdminOrder => {
    if (typeof item !== "object" || item === null || !("id" in item) || typeof item.id !== "string" || !("orderNumber" in item) || typeof item.orderNumber !== "string" || !("buyerName" in item) || typeof item.buyerName !== "string" || !("listingTitle" in item) || typeof item.listingTitle !== "string" || !("amount" in item) || typeof item.amount !== "number" || !("status" in item) || typeof item.status !== "string" || !("paymentStatus" in item) || typeof item.paymentStatus !== "string" || !("createdAt" in item) || typeof item.createdAt !== "string") throw new Error("The admin order response was not valid.")
    return { id: item.id, orderNumber: item.orderNumber, buyerName: item.buyerName, listingTitle: item.listingTitle, amount: item.amount, status: item.status as OrderStatus, paymentStatus: item.paymentStatus as PaymentStatus, createdAt: item.createdAt }
  })
  const page = result.pagination
  if (!("page" in page) || typeof page.page !== "number" || !("limit" in page) || typeof page.limit !== "number" || !("total" in page) || typeof page.total !== "number" || !("totalPages" in page) || typeof page.totalPages !== "number") throw new Error("The admin order pagination response was not valid.")
  return { data, pagination: { page: page.page, limit: page.limit, total: page.total, totalPages: page.totalPages } }
}
