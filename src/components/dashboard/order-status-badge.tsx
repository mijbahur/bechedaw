import { Badge } from "@/components/ui/badge"
import type { OrderStatus, PaymentStatus } from "@/lib/api/orders"

export const orderStatusOptions: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

const orderStatusStyles: Record<OrderStatus, string> = {
  pending: "bg-warning-bg text-warning-fg",
  confirmed: "bg-primary/10 text-primary",
  shipped: "bg-secondary text-secondary-foreground",
  delivered: "bg-muted text-brand-forest",
  cancelled: "bg-danger-bg text-destructive",
  refunded: "bg-muted text-muted-foreground",
}

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: "bg-warning-bg text-warning-fg",
  paid: "bg-muted text-brand-forest",
  failed: "bg-danger-bg text-destructive",
  refunded: "bg-secondary text-secondary-foreground",
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const label = orderStatusOptions.find((option) => option.value === status)
    ?.label

  return (
    <Badge variant="outline" className={orderStatusStyles[status]}>
      {label}
    </Badge>
  )
}

export function PaymentStatusBadge({
  status,
}: {
  status: PaymentStatus
}) {
  return (
    <Badge variant="outline" className={paymentStatusStyles[status]}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}

export function formatOrderAmount(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatOrderDate(date: string, includeTime = false) {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(new Date(date))
}
