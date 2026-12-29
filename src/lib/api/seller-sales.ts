import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import type {
  OrderListingSnapshot,
  OrderStatus,
  PaymentStatus,
} from "@/lib/api/orders"
import { authFetch, readApiJson } from "@/lib/core/server"

export type SellerSale = {
  id: string
  orderNumber: string
  listingSnapshot: OrderListingSnapshot
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: {
    name: string
    phone: string
    address: string
    city: string
  }
  createdAt: string
}

export type SellerSalesFilters = {
  status?: string
  paymentStatus?: string
  page?: string
}

export type SellerSalesPage = {
  data: SellerSale[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === "pending" ||
    value === "confirmed" ||
    value === "shipped" ||
    value === "delivered" ||
    value === "cancelled" ||
    value === "refunded"
  )
}

function isPaymentStatus(value: unknown): value is PaymentStatus {
  return (
    value === "unpaid" ||
    value === "paid" ||
    value === "failed" ||
    value === "refunded"
  )
}

function isListingSnapshot(value: unknown): value is OrderListingSnapshot {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    (value.image === null || typeof value.image === "string") &&
    typeof value.price === "number" &&
    (value.condition === "new" ||
      value.condition === "like-new" ||
      value.condition === "used" ||
      value.condition === "refurbished")
  )
}

function readSellerSale(value: unknown): SellerSale {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.orderNumber !== "string" ||
    !isListingSnapshot(value.listingSnapshot) ||
    typeof value.amount !== "number" ||
    !isOrderStatus(value.status) ||
    !isPaymentStatus(value.paymentStatus) ||
    typeof value.createdAt !== "string" ||
    !isRecord(value.shippingAddress) ||
    typeof value.shippingAddress.name !== "string" ||
    typeof value.shippingAddress.phone !== "string" ||
    typeof value.shippingAddress.address !== "string" ||
    typeof value.shippingAddress.city !== "string"
  ) {
    throw new Error("The seller sales response was not valid.")
  }

  return {
    id: value.id,
    orderNumber: value.orderNumber,
    listingSnapshot: value.listingSnapshot,
    amount: value.amount,
    status: value.status,
    paymentStatus: value.paymentStatus,
    shippingAddress: {
      name: value.shippingAddress.name,
      phone: value.shippingAddress.phone,
      address: value.shippingAddress.address,
      city: value.shippingAddress.city,
    },
    createdAt: value.createdAt,
  }
}

function readErrorMessage(value: unknown, fallback: string): string {
  if (
    isRecord(value) &&
    isRecord(value.error) &&
    typeof value.error.message === "string"
  ) {
    return value.error.message
  }
  return fallback
}

export async function getSellerSales(
  filters: SellerSalesFilters,
): Promise<SellerSalesPage> {
  const url = new URL(getApiUrl(apiPaths.sellerSales))
  url.searchParams.set("limit", "12")
  if (filters.status) {
    url.searchParams.set("status", filters.status)
  }
  if (filters.paymentStatus) {
    url.searchParams.set("paymentStatus", filters.paymentStatus)
  }
  if (filters.page) {
    url.searchParams.set("page", filters.page)
  }

  const response = await authFetch(url.toString(), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load your sales."))
  }
  if (
    !isRecord(result) ||
    !Array.isArray(result.data) ||
    !isRecord(result.pagination) ||
    typeof result.pagination.page !== "number" ||
    typeof result.pagination.limit !== "number" ||
    typeof result.pagination.total !== "number" ||
    typeof result.pagination.totalPages !== "number"
  ) {
    throw new Error("The seller sales response was not valid.")
  }
  return {
    data: result.data.map(readSellerSale),
    pagination: {
      page: result.pagination.page,
      limit: result.pagination.limit,
      total: result.pagination.total,
      totalPages: result.pagination.totalPages,
    },
  }
}

export async function markSellerOrderShipped(orderId: string): Promise<void> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.orders)}/${encodeURIComponent(orderId)}/ship`,
    { method: "PATCH", cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not update shipment status."))
  }
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    result.data.id !== orderId ||
    result.data.status !== "shipped"
  ) {
    throw new Error("The shipment update response was not valid.")
  }
}
