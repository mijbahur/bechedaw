import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import type { OrderStatus, PaymentStatus } from "@/lib/api/orders"
import type {
  AdminSellerStatus,
  AdminUserRole,
} from "@/lib/api/admin-users"
import { authFetch, protectedMutation, readApiJson } from "@/lib/core/server"

export type AdminSeller = {
  id: string
  name: string
  email: string
  businessName: string | null
  phone: string | null
  sellerStatus: AdminSellerStatus | null
  isBanned: boolean
  createdAt: string
}

export type AdminSellersPage = {
  data: AdminSeller[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type AdminApplicationStatus = "pending" | "approved" | "rejected"

export type AdminSellerApplication = {
  id: string
  userId: string
  applicantName: string
  applicantEmail: string
  businessName: string
  businessDescription: string
  status: AdminApplicationStatus
  rejectionReason: string | null
  createdAt: string
}

export type AdminApplicationsPage = {
  data: AdminSellerApplication[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type AdminApplicationDetails = AdminSellerApplication & {
  applicantRole: AdminUserRole
  applicantSellerStatus: AdminSellerStatus | null
  applicantIsBanned: boolean
  document: {
    url: string
    publicId: string
  }
}

export type AdminSellerListing = {
  id: string
  title: string
  image: string | null
  price: number
  status: string
  views: number
  createdAt: string
}

export type AdminSellerSale = {
  id: string
  orderNumber: string
  listingTitle: string
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

const sellerStatuses: AdminSellerStatus[] = [
  "pending",
  "approved",
  "rejected",
  "suspended",
]
const applicationStatuses: AdminApplicationStatus[] = [
  "pending",
  "approved",
  "rejected",
]
const roles: AdminUserRole[] = ["admin", "user", "seller"]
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

function readPagination(value: unknown): AdminSellersPage["pagination"] {
  if (
    !isRecord(value) ||
    typeof value.page !== "number" ||
    typeof value.limit !== "number" ||
    typeof value.total !== "number" ||
    typeof value.totalPages !== "number"
  ) {
    throw new Error("The admin sellers response was not valid.")
  }
  return {
    page: value.page,
    limit: value.limit,
    total: value.total,
    totalPages: value.totalPages,
  }
}

function readSeller(value: unknown): AdminSeller {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.email !== "string" ||
    !isNullableString(value.businessName) ||
    !isNullableString(value.phone) ||
    (value.sellerStatus !== null &&
      !sellerStatuses.some((status) => status === value.sellerStatus)) ||
    typeof value.isBanned !== "boolean" ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error("The admin sellers response was not valid.")
  }
  return {
    id: value.id,
    name: value.name,
    email: value.email,
    businessName: value.businessName,
    phone: value.phone,
    sellerStatus: value.sellerStatus as AdminSellerStatus | null,
    isBanned: value.isBanned,
    createdAt: value.createdAt,
  }
}

function readApplication(value: unknown): AdminSellerApplication {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.userId !== "string" ||
    typeof value.applicantName !== "string" ||
    typeof value.applicantEmail !== "string" ||
    typeof value.businessName !== "string" ||
    typeof value.businessDescription !== "string" ||
    !applicationStatuses.some((status) => status === value.status) ||
    !isNullableString(value.rejectionReason) ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error("The seller applications response was not valid.")
  }
  return {
    id: value.id,
    userId: value.userId,
    applicantName: value.applicantName,
    applicantEmail: value.applicantEmail,
    businessName: value.businessName,
    businessDescription: value.businessDescription,
    status: value.status as AdminApplicationStatus,
    rejectionReason: value.rejectionReason,
    createdAt: value.createdAt,
  }
}

function readSellerListing(value: unknown): AdminSellerListing {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    !isNullableString(value.image) ||
    typeof value.price !== "number" ||
    typeof value.status !== "string" ||
    typeof value.views !== "number" ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error("The seller listings response was not valid.")
  }
  return {
    id: value.id,
    title: value.title,
    image: value.image,
    price: value.price,
    status: value.status,
    views: value.views,
    createdAt: value.createdAt,
  }
}

function readSellerSale(value: unknown): AdminSellerSale {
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
    throw new Error("The seller sales response was not valid.")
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

export async function getAdminSellers(filters: {
  status?: string
  page?: string
}): Promise<AdminSellersPage> {
  const url = new URL(getApiUrl(apiPaths.adminSellers))
  url.searchParams.set("limit", "12")
  if (filters.status) url.searchParams.set("status", filters.status)
  if (filters.page) url.searchParams.set("page", filters.page)

  const response = await authFetch(url.toString(), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load sellers."))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The admin sellers response was not valid.")
  }
  return {
    data: result.data.map(readSeller),
    pagination: readPagination(result.pagination),
  }
}

export async function setAdminSellerSuspended(
  sellerId: string,
  suspended: boolean,
): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminSellers)}/${encodeURIComponent(sellerId)}/suspend`,
    "PATCH",
    { suspended },
  )
  if (!isRecord(result) || !isRecord(result.data) || !result.data.id) {
    throw new Error("The seller update response was not valid.")
  }
}

export async function getAdminSellerListings(
  sellerId: string,
): Promise<AdminSellerListing[]> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.adminSellers)}/${encodeURIComponent(sellerId)}/listings`,
    { cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load seller listings."))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The seller listings response was not valid.")
  }
  return result.data.map(readSellerListing)
}

export async function getAdminSellerSales(
  sellerId: string,
): Promise<AdminSellerSale[]> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.adminSellers)}/${encodeURIComponent(sellerId)}/sales`,
    { cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load seller sales."))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The seller sales response was not valid.")
  }
  return result.data.map(readSellerSale)
}

export async function getAdminApplications(filters: {
  status?: string
  page?: string
}): Promise<AdminApplicationsPage> {
  const url = new URL(getApiUrl(apiPaths.adminSellerApplications))
  url.searchParams.set("limit", "12")
  if (filters.status) url.searchParams.set("status", filters.status)
  if (filters.page) url.searchParams.set("page", filters.page)

  const response = await authFetch(url.toString(), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(
      readErrorMessage(result, "Could not load seller applications."),
    )
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The seller applications response was not valid.")
  }
  return {
    data: result.data.map(readApplication),
    pagination: readPagination(result.pagination),
  }
}

export async function getAdminApplication(
  applicationId: string,
): Promise<AdminApplicationDetails | null> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.adminSellerApplications)}/${encodeURIComponent(applicationId)}`,
    { cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(
      readErrorMessage(result, "Could not load this seller application."),
    )
  }
  if (!isRecord(result) || !isRecord(result.data)) {
    throw new Error("The seller application response was not valid.")
  }
  const data = result.data
  if (
    !roles.some((role) => role === data.applicantRole) ||
    (data.applicantSellerStatus !== null &&
      !sellerStatuses.some(
        (status) => status === data.applicantSellerStatus,
      )) ||
    typeof data.applicantIsBanned !== "boolean" ||
    !isRecord(data.document) ||
    typeof data.document.url !== "string" ||
    typeof data.document.publicId !== "string"
  ) {
    throw new Error("The seller application response was not valid.")
  }
  return {
    ...readApplication(data),
    applicantRole: data.applicantRole as AdminUserRole,
    applicantSellerStatus:
      data.applicantSellerStatus as AdminSellerStatus | null,
    applicantIsBanned: data.applicantIsBanned,
    document: {
      url: data.document.url,
      publicId: data.document.publicId,
    },
  }
}

export async function approveAdminSellerApplication(
  applicationId: string,
): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminSellerApplications)}/${encodeURIComponent(applicationId)}/approve`,
    "PATCH",
  )
  if (!isRecord(result) || !isRecord(result.data) || !result.data.id) {
    throw new Error("The application update response was not valid.")
  }
}

export async function rejectAdminSellerApplication(
  applicationId: string,
  reason: string,
): Promise<void> {
  const result: unknown = await protectedMutation(
    `${getApiUrl(apiPaths.adminSellerApplications)}/${encodeURIComponent(applicationId)}/reject`,
    "PATCH",
    { reason },
  )
  if (!isRecord(result) || !isRecord(result.data) || !result.data.id) {
    throw new Error("The application update response was not valid.")
  }
}
