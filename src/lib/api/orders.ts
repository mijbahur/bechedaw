import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, readApiJson } from "@/lib/core/server"

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded"

export type OrderListingSnapshot = {
  title: string
  image: string | null
  price: number
  condition: "new" | "like-new" | "used" | "refurbished"
}

export type BuyerOrder = {
  id: string
  orderNumber: string
  listingSnapshot: OrderListingSnapshot
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export type BuyerOrderDetails = BuyerOrder & {
  seller: {
    name: string
    businessName?: string
  } | null
  shippingAddress: {
    name: string
    phone: string
    address: string
    city: string
  }
  timeline: {
    status: OrderStatus
    at: string
  }[]
  refundRequest?: {
    reason: string
    status: "requested" | "approved" | "rejected"
    requestedAt: string
    resolvedAt?: string
  }
}

export type CreateBuyerOrderInput = {
  listingId: string
  shippingAddress: BuyerOrderDetails["shippingAddress"]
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

function isListingCondition(
  value: unknown,
): value is OrderListingSnapshot["condition"] {
  return (
    value === "new" ||
    value === "like-new" ||
    value === "used" ||
    value === "refurbished"
  )
}

function isDateString(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
}

function readOrderListingSnapshot(value: unknown): OrderListingSnapshot {
  if (
    !isRecord(value) ||
    typeof value.title !== "string" ||
    (value.image !== null && typeof value.image !== "string") ||
    typeof value.price !== "number" ||
    !isListingCondition(value.condition)
  ) {
    throw new Error("The order listing details were not valid.")
  }

  return {
    title: value.title,
    image: value.image,
    price: value.price,
    condition: value.condition,
  }
}

function readBuyerOrder(value: unknown): BuyerOrder {
  if (!isRecord(value)) {
    throw new Error("The orders response was not valid.")
  }

  const id = typeof value.id === "string" ? value.id : null
  const orderNumber =
    typeof value.orderNumber === "string" ? value.orderNumber : null
  const amount = typeof value.amount === "number" ? value.amount : null
  const status = isOrderStatus(value.status) ? value.status : null
  const paymentStatus = isPaymentStatus(value.paymentStatus)
    ? value.paymentStatus
    : null
  const createdAt = isDateString(value.createdAt) ? value.createdAt : null
  const invalidFields = [
    ...(id === null ? ["id"] : []),
    ...(orderNumber === null ? ["orderNumber"] : []),
    ...(amount === null ? ["amount"] : []),
    ...(status === null ? ["status"] : []),
    ...(paymentStatus === null ? ["paymentStatus"] : []),
    ...(createdAt === null ? ["createdAt"] : []),
  ]
  if (
    id === null ||
    orderNumber === null ||
    amount === null ||
    status === null ||
    paymentStatus === null ||
    createdAt === null
  ) {
    throw new Error(
      `The orders response was not valid (invalid fields: ${invalidFields.join(", ")}).`,
    )
  }

  return {
    id,
    orderNumber,
    listingSnapshot: readOrderListingSnapshot(value.listingSnapshot),
    amount,
    status,
    paymentStatus,
    createdAt,
  }
}

function readOrderDetails(value: unknown): BuyerOrderDetails {
  if (!isRecord(value)) {
    throw new Error("The order details response was not valid.")
  }
  const order = readBuyerOrder(value)
  const seller = value.seller
  const shippingAddress = value.shippingAddress
  const rawTimeline = value.timeline
  if (
    !isRecord(shippingAddress) ||
    typeof shippingAddress.name !== "string" ||
    typeof shippingAddress.phone !== "string" ||
    typeof shippingAddress.address !== "string" ||
    typeof shippingAddress.city !== "string" ||
    !Array.isArray(rawTimeline)
  ) {
    throw new Error("The order details response was not valid.")
  }

  let parsedSeller: BuyerOrderDetails["seller"]
  if (seller === null) {
    parsedSeller = null
  } else if (isRecord(seller) && typeof seller.name === "string") {
    parsedSeller = {
      name: seller.name,
      ...(typeof seller.businessName === "string"
        ? { businessName: seller.businessName }
        : {}),
    }
  } else {
    throw new Error("The seller details response was not valid.")
  }

  const timeline = rawTimeline.map((entry: unknown) => {
    if (
      !isRecord(entry) ||
      !isOrderStatus(entry.status) ||
      !isDateString(entry.at)
    ) {
      throw new Error("The order timeline response was not valid.")
    }
    return { status: entry.status, at: entry.at }
  })

  let refundRequest: BuyerOrderDetails["refundRequest"]
  if (value.refundRequest !== undefined) {
    const request = value.refundRequest
    if (
      !isRecord(request) ||
      typeof request.reason !== "string" ||
      (request.status !== "requested" &&
        request.status !== "approved" &&
        request.status !== "rejected") ||
      !isDateString(request.requestedAt) ||
      (request.resolvedAt !== undefined && !isDateString(request.resolvedAt))
    ) {
      throw new Error("The refund request response was not valid.")
    }
    refundRequest = {
      reason: request.reason,
      status: request.status,
      requestedAt: request.requestedAt,
      ...(request.resolvedAt ? { resolvedAt: request.resolvedAt } : {}),
    }
  }

  return {
    ...order,
    seller: parsedSeller,
    shippingAddress: {
      name: shippingAddress.name,
      phone: shippingAddress.phone,
      address: shippingAddress.address,
      city: shippingAddress.city,
    },
    timeline,
    ...(refundRequest ? { refundRequest } : {}),
  }
}

function readErrorMessage(value: unknown, fallback: string) {
  if (
    isRecord(value) &&
    isRecord(value.error) &&
    typeof value.error.message === "string"
  ) {
    return value.error.message
  }
  return fallback
}

export async function createBuyerOrder(input: CreateBuyerOrderInput) {
  const response = await authFetch(getApiUrl(apiPaths.orders), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
  })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    return {
      error: readErrorMessage(result, "Could not create your order."),
    } as const
  }
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    typeof result.data.id !== "string" ||
    typeof result.data.orderNumber !== "string"
  ) {
    throw new Error("The order creation response was not valid.")
  }
  return {
    id: result.data.id,
    orderNumber: result.data.orderNumber,
  } as const
}

export async function getBuyerOrders(
  status?: string,
): Promise<BuyerOrder[]> {
  const url = new URL(getApiUrl(apiPaths.orders + "/my"))
  if (status) {
    url.searchParams.set("status", status)
  }

  const response = await authFetch(url.toString(), { cache: "no-store" })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load your orders."))
  }
  if (!isRecord(result) || !Array.isArray(result.data)) {
    throw new Error("The orders response was not valid.")
  }
  return result.data.map(readBuyerOrder)
}

export async function getBuyerOrderById(
  id: string,
): Promise<BuyerOrderDetails | null> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.orders)}/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not load this order."))
  }
  if (!isRecord(result) || !("data" in result)) {
    throw new Error("The order details response was not valid.")
  }
  return readOrderDetails(result.data)
}

export async function markBuyerOrderDelivered(id: string): Promise<void> {
  const response = await authFetch(
    `${getApiUrl(apiPaths.orders)}/${encodeURIComponent(id)}/deliver`,
    { method: "PATCH", cache: "no-store" },
  )
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(
      readErrorMessage(result, "Could not confirm order delivery."),
    )
  }
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    result.data.id !== id ||
    result.data.status !== "delivered"
  ) {
    throw new Error("The delivery confirmation response was not valid.")
  }
}
