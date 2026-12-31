import Link from "next/link"
import {
  ArrowRight,
  CircleHelp,
  ClipboardList,
  Store,
  UserRound,
} from "lucide-react"
import Reveal from "@/components/ui/reveal"

const helpLinks = [
  {
    title: "Orders and purchases",
    description: "Check your order details and follow the latest order status.",
    href: "/login?returnTo=%2Fdashboard%2Fuser%2Forders",
    action: "Go to your orders",
    icon: ClipboardList,
  },
  {
    title: "Selling on Bechedaw",
    description: "Set up your seller account and manage your listings and sales.",
    href: "/register",
    action: "Get started as a seller",
    icon: Store,
  },
  {
    title: "Account details",
    description: "Update your name, contact details, profile picture, or shop info.",
    href: "/profile",
    action: "Open profile settings",
    icon: UserRound,
  },
]

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <Reveal>
        <section className="relative isolate overflow-hidden rounded-[20px] bg-brand-forest px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-32 size-80 rounded-full border border-white/10 sm:size-[26rem]"
          />
          <div className="relative max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-forest-muted">
              Contact and support
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              How can we help?
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
              Find the right place to manage your account, purchases, or seller
              activity. Choose a topic below to get started.
            </p>
          </div>
        </section>
      </Reveal>

      <section aria-labelledby="contact-help-title" className="space-y-5">
        <Reveal>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Quick help
            </p>
            <h2 id="contact-help-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              What do you need help with?
            </h2>
          </div>
        </Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {helpLinks.map(({ title, description, href, action, icon: Icon }, index) => (
            <Reveal key={title} delay={index * 0.07}>
              <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors duration-200 hover:border-primary/40">
                <span className="grid size-11 place-items-center rounded-xl bg-muted text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
                <Link
                  href={href}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  {action} <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="grid gap-6 rounded-2xl border border-border bg-muted p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-start">
          <span className="grid size-11 place-items-center rounded-xl bg-card text-primary">
            <CircleHelp aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold">Need help with something else?</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
              Direct message delivery is not connected yet. You can still manage
              orders, seller activity, and account details from the links above.
              Check back here as more support options become available.
            </p>
          </div>
        </section>
      </Reveal>
    </main>
  )
}
