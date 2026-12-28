import Link from "next/link"
import { CheckCircle2, CircleAlert, Clock3 } from "lucide-react"
import Reveal from "@/components/ui/reveal"
import { Button } from "@/components/ui/button"
import type { BuyerOrderDetails } from "@/lib/api/orders"
import { dashboardPaths } from "@/lib/constants"

type PaymentResultVariant = "success" | "failed" | "pending"

const resultContent: Record<
  PaymentResultVariant,
  {
    title: string
    description: string
    Icon: typeof CheckCircle2
    iconStyle: string
  }
> = {
  success: {
    title: "Payment confirmed",
    description:
      "Your payment was verified and your order has been updated.",
    Icon: CheckCircle2,
    iconStyle: "bg-muted text-brand-forest",
  },
  failed: {
    title: "Payment was not completed",
    description:
      "The payment was not confirmed. Check your order details for the latest status.",
    Icon: CircleAlert,
    iconStyle: "bg-danger-bg text-destructive",
  },
  pending: {
    title: "Payment confirmation is pending",
    description:
      "The server has not recorded a final payment result yet. Check your order status before trying again.",
    Icon: Clock3,
    iconStyle: "bg-warning-bg text-warning-fg",
  },
}

export function PaymentResult({
  variant,
  order,
}: {
  variant: PaymentResultVariant
  order?: BuyerOrderDetails | null
}) {
  const content = resultContent[variant]
  const { Icon } = content
  const orderHref = order
    ? dashboardPaths.user.orderDetails(order.id)
    : "/dashboard/user/orders"

  return (
    <main className="flex min-h-[70svh] items-center justify-center px-4 py-12">
      <Reveal className="w-full max-w-xl">
        <section className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
          <div
            className={`mx-auto flex size-16 items-center justify-center rounded-full ${content.iconStyle}`}
          >
            <Icon aria-hidden="true" className="size-8" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Payment status
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {content.title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            {content.description}
          </p>
          {order && (
            <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm">
              Order {order.orderNumber}
            </p>
          )}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              nativeButton={false}
              render={<Link href={orderHref} />}
              className="h-10 px-5"
            >
              {order ? "View order" : "View my orders"}
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/listings" />}
              className="h-10 px-5"
            >
              Continue shopping
            </Button>
          </div>
        </section>
      </Reveal>
    </main>
  )
}
