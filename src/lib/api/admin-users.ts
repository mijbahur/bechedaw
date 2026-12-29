import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import type { OrderStatus, PaymentStatus } from "@/lib/api/orders"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"

export type AdminUserRole = "admin" | "user" | "seller"
export type AdminSellerStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended"

export type AdminUser = {
  id: string
  name: string
  email: string
  profileImage: string | null
  role: AdminUserRole
  sellerStatus: AdminSellerStatus | null
  isBanned: boolean
  createdAt: string
}

export type AdminUserOrder = {
  id: string
  orderNumber: string
  listingTitle: string
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export type AdminUserDetails = AdminUser & {
  phone: string | null
  address: string | null
  businessName: string | null
  businessDescription: string | null
  orders: AdminUserOrder[]
}

export type AdminUsersPage = {
  data: AdminUser[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const roles: AdminUserRole[] = ["admin", "user", "seller"]
const sellerStatuses: AdminSellerStatus[] = [
  "pending",
  "approved",
  "rejected",
  "suspended",
]
const orderStatuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]
const paymentStatuses: PaymentStatus[] = ["unpaid", "paid", "failed", "refunded"]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string"
}

function readAdminUser(value: unknown): AdminUser {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.email !== "string" ||
    !isNullableString(value.profileImage) ||
    !roles.some((role) => role === value.role) ||
    (value.sellerStatus !== null &&
      !sellerStatuses.some((status) => status === value.sellerStatus)) ||
    typeof value.isBanned !== "boolean" ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error("The admin users response was not valid.")
  }
  return {
    id: value.id,
    name: value.name,
    email: value.email,
    profileImage: value.profileImage,
    role: value.role as AdminUserRole,
    sellerStatus: value.sellerStatus as AdminSellerStatus | null,
    isBanned: value.isBanned,
    createdAt: value.createdAt,
  }
}

function readAdminUserOrder(value: unknown): AdminUserOrder {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.orderNumber !== "string" ||
    typeof value.listingTitle !== "string" ||
    typeof value.amount !== "number" ||
    !orderStatuses.some((status) => status === value.status) ||
    !paymentStatuses.some((status) => status === value.paymentStatus) ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error("The admin users response was not valid.")
  }
  return {
    id: value.id,
    orderNumber: value.orderNumber,
    listingTitle: value.listingTitle,
    amount: value.amount,
    status: value.status as OrderStatus,
    paymentStatus: value.paymentStatus as PaymentStatus,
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

export async function getAdminUsers(filters: {
  search?: string
  role?: string
  banned?: string
  page?: string
}): Promise<AdminUsersPage> {
  const url = new URL(getApiUrl(apiPaths.adminUsers))
  url.searchParams.set("limit", "12")
  if (filters.search) url.searchParams.set("search", filters.search)
  if (filters.role) url.searchParams.set("role", filters.role)
  if (filters.banned) url.searchParams.set("banned", filters.banned)
  if (filters.page) url.searchParams.set("page", filters.page)

  const response = await authFetch(url.toString(), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load users."))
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
    throw new Error("The admin users response was not valid.")
  }

  return {
    data: result.data.map(readAdminUser),
    pagination: {
      page: result.pagination.page,
      limit: result.pagination.limit,
      total: result.pagination.total,
      totalPages: result.pagination.totalPages,
    },
  }
}

export async function getAdminUser(
  userId: string,
): Promise<AdminUserDetails | null> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.adminUsers)}/${encodeURIComponent(userId)}`,
    { cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load this user."))
  }
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    !isNullableString(result.data.phone) ||
    !isNullableString(result.data.address) ||
    !isNullableString(result.data.businessName) ||
    !isNullableString(result.data.businessDescription) ||
    !Array.isArray(result.data.orders)
  ) {
    throw new Error("The admin users response was not valid.")
  }

  return {
    ...readAdminUser(result.data),
    phone: result.data.phone,
    address: result.data.address,
    businessName: result.data.businessName,
    businessDescription: result.data.businessDescription,
    orders: result.data.orders.map(readAdminUserOrder),
  }
}

export async function setAdminUserBanned(
  userId: string,
  isBanned: boolean,
): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminUsers)}/${encodeURIComponent(userId)}/ban`,
    "PATCH",
    { isBanned },
  )
  if (!isRecord(result) || !isRecord(result.data) || !result.data.id) {
    throw new Error("The admin user update response was not valid.")
  }
}

export async function promoteAdminUser(userId: string): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminUsers)}/${encodeURIComponent(userId)}/promote`,
    "PATCH",
  )
  if (!isRecord(result) || !isRecord(result.data) || !result.data.id) {
    throw new Error("The admin user update response was not valid.")
  }
}
