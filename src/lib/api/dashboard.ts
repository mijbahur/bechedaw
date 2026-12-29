import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import type {
  OrderListingSnapshot,
  OrderStatus,
  PaymentStatus,
} from "@/lib/api/orders"
import type { MyReview } from "@/lib/api/reviews"
import { authFetch, readApiJson } from "@/lib/core/server"

export type DashboardOrder = {
  id: string
  orderNumber: string
  listingSnapshot: OrderListingSnapshot
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export type UserDashboard = {
  totalOrders: number
  totalSpent: number
  wishlistCount: number
  recentOrders: DashboardOrder[]
  recentReviews: MyReview[]
}

export type SellerDashboard = {
  listings: {
    approved: number
    pending: number
    sold: number
    rejected: number
  }
  ordersReceived: number
  revenue: number
  pendingShipments: number
  recentOrders: DashboardOrder[]
  monthlyRevenue: { month: string; revenue: number }[]
  monthlyOrders: { month: string; count: number }[]
  statusDistribution: { status: string; count: number }[]
  topListingsByViews: { id: string; title: string; views: number }[]
}

export type AdminDashboard = {
  users: number
  sellers: number
  pendingSellerApplications: number
  listings: { active: number; pending: number; sold: number }
  orders: number
  revenue: number
  monthlyListings: { month: string; count: number }[]
  monthlyOrders: { month: string; count: number }[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isDateString(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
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

function readDashboardOrder(value: unknown): DashboardOrder {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.orderNumber !== "string" ||
    !isListingSnapshot(value.listingSnapshot) ||
    typeof value.amount !== "number" ||
    !isOrderStatus(value.status) ||
    !isPaymentStatus(value.paymentStatus) ||
    !isDateString(value.createdAt)
  ) {
    throw new Error("The dashboard orders response was not valid.")
  }

  return {
    id: value.id,
    orderNumber: value.orderNumber,
    listingSnapshot: value.listingSnapshot,
    amount: value.amount,
    status: value.status,
    paymentStatus: value.paymentStatus,
    createdAt: value.createdAt,
  }
}

function readDashboardReview(value: unknown): MyReview {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.orderId !== "string" ||
    typeof value.orderNumber !== "string" ||
    !isListingSnapshot(value.listingSnapshot) ||
    typeof value.rating !== "number" ||
    typeof value.comment !== "string" ||
    !isDateString(value.createdAt)
  ) {
    throw new Error("The dashboard reviews response was not valid.")
  }
  return {
    id: value.id,
    orderId: value.orderId,
    orderNumber: value.orderNumber,
    listingSnapshot: value.listingSnapshot,
    rating: value.rating,
    comment: value.comment,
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

async function getDashboard<T>(
  path: string,
  fallback: string,
  readData: (value: unknown) => T,
): Promise<T> {
  const response = await authFetch(getApiUrl(path), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, fallback))
  }
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The dashboard response was not valid.")
  }
  return readData(result.data)
}

function readUserDashboard(value: unknown): UserDashboard {
  if (
    !isRecord(value) ||
    typeof value.totalOrders !== "number" ||
    typeof value.totalSpent !== "number" ||
    typeof value.wishlistCount !== "number" ||
    !Array.isArray(value.recentOrders) ||
    !Array.isArray(value.recentReviews)
  ) {
    throw new Error("The buyer dashboard response was not valid.")
  }
  return {
    totalOrders: value.totalOrders,
    totalSpent: value.totalSpent,
    wishlistCount: value.wishlistCount,
    recentOrders: value.recentOrders.map(readDashboardOrder),
    recentReviews: value.recentReviews.map(readDashboardReview),
  }
}

function readSellerDashboard(value: unknown): SellerDashboard {
  if (
    !isRecord(value) ||
    !isRecord(value.listings) ||
    typeof value.listings.approved !== "number" ||
    typeof value.listings.pending !== "number" ||
    typeof value.listings.sold !== "number" ||
    typeof value.listings.rejected !== "number" ||
    typeof value.ordersReceived !== "number" ||
    typeof value.revenue !== "number" ||
    typeof value.pendingShipments !== "number" ||
    !Array.isArray(value.recentOrders) ||
    !Array.isArray(value.monthlyRevenue) ||
    !Array.isArray(value.monthlyOrders) ||
    !Array.isArray(value.statusDistribution) ||
    !Array.isArray(value.topListingsByViews)
  ) {
    throw new Error("The seller dashboard response was not valid.")
  }

  const monthlyRevenue = value.monthlyRevenue.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.month !== "string" ||
      typeof item.revenue !== "number"
    ) {
      throw new Error("The seller dashboard response was not valid.")
    }
    return { month: item.month, revenue: item.revenue }
  })
  const monthlyOrders = value.monthlyOrders.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.month !== "string" ||
      typeof item.count !== "number"
    ) {
      throw new Error("The seller dashboard response was not valid.")
    }
    return { month: item.month, count: item.count }
  })
  const statusDistribution = value.statusDistribution.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.status !== "string" ||
      typeof item.count !== "number"
    ) {
      throw new Error("The seller dashboard response was not valid.")
    }
    return { status: item.status, count: item.count }
  })
  const topListingsByViews = value.topListingsByViews.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      typeof item.title !== "string" ||
      typeof item.views !== "number"
    ) {
      throw new Error("The seller dashboard response was not valid.")
    }
    return { id: item.id, title: item.title, views: item.views }
  })

  return {
    listings: {
      approved: value.listings.approved,
      pending: value.listings.pending,
      sold: value.listings.sold,
      rejected: value.listings.rejected,
    },
    ordersReceived: value.ordersReceived,
    revenue: value.revenue,
    pendingShipments: value.pendingShipments,
    recentOrders: value.recentOrders.map(readDashboardOrder),
    monthlyRevenue,
    monthlyOrders,
    statusDistribution,
    topListingsByViews,
  }
}

export function getUserDashboard(): Promise<UserDashboard> {
  return getDashboard(
    apiPaths.userDashboard,
    "Could not load your dashboard.",
    readUserDashboard,
  )
}

export function getSellerDashboard(): Promise<SellerDashboard> {
  return getDashboard(
    apiPaths.sellerDashboard,
    "Could not load your seller dashboard.",
    readSellerDashboard,
  )
}

function readAdminDashboard(value: unknown): AdminDashboard {
  if (!isRecord(value) || typeof value.users !== "number" || typeof value.sellers !== "number" || typeof value.pendingSellerApplications !== "number" || typeof value.orders !== "number" || typeof value.revenue !== "number" || !isRecord(value.listings) || typeof value.listings.active !== "number" || typeof value.listings.pending !== "number" || typeof value.listings.sold !== "number" || !Array.isArray(value.monthlyListings) || !Array.isArray(value.monthlyOrders)) {
    throw new Error("The admin dashboard response was not valid.")
  }
  const readMonthly = (items: unknown[]) => items.map((item) => {
    if (!isRecord(item) || typeof item.month !== "string" || typeof item.count !== "number") throw new Error("The admin dashboard response was not valid.")
    return { month: item.month, count: item.count }
  })
  return {
    users: value.users,
    sellers: value.sellers,
    pendingSellerApplications: value.pendingSellerApplications,
    listings: { active: value.listings.active, pending: value.listings.pending, sold: value.listings.sold },
    orders: value.orders,
    revenue: value.revenue,
    monthlyListings: readMonthly(value.monthlyListings),
    monthlyOrders: readMonthly(value.monthlyOrders),
  }
}

export function getAdminDashboard(): Promise<AdminDashboard> {
  return getDashboard(apiPaths.adminDashboard, "Could not load the admin dashboard.", readAdminDashboard)
}
