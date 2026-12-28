"use client"

import Image from "next/image"
import Link from "next/link"
import { useActionState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useFormStatus } from "react-dom"
import { PackageOpen, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { createCheckoutOrder } from "@/app/(public)/checkout/actions"
import type { PublicListingDetails } from "@/lib/api/listings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const conditionLabels = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
} as const

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(price)
}

function ContinueButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="h-11 w-full">
      {pending ? "Creating your order..." : "Create order and continue"}
    </Button>
  )
}

export function CheckoutStart({ listing }: { listing: PublicListingDetails }) {
  const router = useRouter()
  const handledOrderId = useRef<string | null>(null)
  const [state, formAction] = useActionState(
    createCheckoutOrder.bind(null, listing.id),
    { error: null, orderId: null },
  )

  useEffect(() => {
    if (!state.orderId || handledOrderId.current === state.orderId) {
      return
    }
    handledOrderId.current = state.orderId
    toast.success("Order created successfully.")
    router.push(`/checkout/${encodeURIComponent(state.orderId)}`)
  }, [router, state.orderId])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <Link
          href={`/listings/${encodeURIComponent(listing.id)}`}
          className="text-sm font-medium text-primary hover:underline"
        >
          Back to listing
        </Link>
        <p className="pt-3 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Secure checkout
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Delivery details
        </h1>
        <p className="text-sm text-muted-foreground">
          Confirm the item and enter the address where it should be delivered.
        </p>
      </header>

      <form
        action={formAction}
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]"
      >
        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Your item</h2>
            <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row">
              <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg bg-muted sm:aspect-square sm:w-36">
                {listing.images[0] ? (
                  <Image
                    src={listing.images[0].url}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 144px"
                    className="object-cover"
                  />
                ) : (
                  <PackageOpen
                    aria-hidden="true"
                    className="absolute inset-0 m-auto size-8 text-muted-foreground"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{listing.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {conditionLabels[listing.condition]} · {listing.location}
                </p>
                <p className="mt-3 font-semibold">
                  BDT {formatPrice(listing.price)}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
            <div>
              <h2 className="font-semibold">Shipping address</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter the details the seller will use to deliver your order.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                Full name
                <Input
                  name="name"
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Phone number
                <Input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  required
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Street address
                <Input
                  name="address"
                  autoComplete="street-address"
                  maxLength={300}
                  required
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                City
                <Input
                  name="city"
                  autoComplete="address-level2"
                  maxLength={100}
                  required
                />
              </label>
            </div>
          </section>

          {state.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
        </div>

        <aside className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Item amount</span>
            <span>BDT {formatPrice(listing.price)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-border pt-4">
            <span className="font-semibold">Total</span>
            <span className="text-lg font-bold">
              BDT {formatPrice(listing.price)}
            </span>
          </div>
          <div className="flex gap-2 rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            The server will confirm the current listing price before creating
            your order. No payment is taken at this step.
          </div>
          <ContinueButton />
        </aside>
      </form>
    </div>
  )
}
